import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { memoryServer } from '../src/memory/agent.js'
import { memory } from '../src/memory/cli.js'
import { capture, MemoryAdapter } from '../src/memory/adapter.js'
import { ContextResolver } from '../src/core/resolver.js'
import {
  accept,
  bundleSchema,
  context,
  digest,
  empty,
  inspect,
  outbound,
  plan,
  review,
  write
} from '../src/memory/model.js'
import { file, mutate, read, save } from '../src/memory/store.js'

let root: string
const project = 'trial'
const task = {
  kind: 'task' as const,
  goal: 'Compare CSV',
  progress: 'JSON first',
  next: 'Verify status',
  questions: ['Is the report ready?'],
  actions: [
    { id: 'a', tool: 'export', result: 'unknown' as const },
    { id: 'b', tool: 'compare', result: 'succeeded' as const, receipt: 'ref.42' }
  ]
}
const decision = { kind: 'decision' as const, text: 'JSON first' }
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'boron-memory-'))
  vi.stubEnv('BORON_MEMORY_HOME', root)
})
afterEach(async () => {
  vi.unstubAllEnvs()
  await rm(root, { recursive: true, force: true })
})
function run(...args: string[]) {
  return memory([...args, '--project', project])
}
describe('offline project memory', () => {
  it('binds Inspector edits and per-entry transfer to the reviewed bytes', async () => {
    const path = join(root, 'decision.json'),
      bundle = join(root, 'bundle.json')
    await save(path, decision)
    const first = await run('add', '--id', 'one', '--file', path)
    expect((await run('preview')).bundle.entries).toHaveLength(0)
    await run('share', '--id', 'one', '--revision', first.revision)
    const preview = await run('preview')
    await run('export', '--file', bundle, '--revision', preview.revision)
    const rev = (await run('inspect')).revision
    await run('edit', '--file', path, '--source', 'user', '--id', 'one', '--revision', rev)
    await expect(run('delete', '--id', 'one', '--revision', rev)).rejects.toThrow(/Stale/)
    await expect(run('export', '--file', bundle, '--revision', preview.revision)).rejects.toThrow(
      /Stale/
    )
    const deleted = await run(
      'delete',
      '--id',
      'one',
      '--revision',
      (await run('inspect')).revision
    )
    expect(JSON.stringify(deleted)).not.toContain(decision.text)
    vi.stubEnv('BORON_MEMORY_HOME', join(root, 'other'))
    const incoming = await run('import', '--file', bundle)
    await run(
      'import',
      '--apply',
      '--select',
      'one',
      '--revision',
      incoming.revision,
      '--file',
      bundle
    )
    expect((await run('resume')).entries).toHaveLength(0)
    const inspect = await run('inspect')
    await expect(run('share', '--id', 'one', '--revision', inspect.revision)).rejects.toThrow(
      /Review/
    )
    expect(inspect.entries[0]).toMatchObject({
      source: 'owner',
      sourceState: 'confirmed',
      shared: false
    })
    await run('review', '--id', 'one', '--revision', inspect.revision)
    expect((await run('resume')).entries[0].content).toEqual(decision)
    expect((await run('import', '--file', bundle)).changes[0].status).toBe('same')
  })
  it('refuses cross-project input, stale approvals and unauthorized fields', () => {
    const a = empty('a'),
      b = empty('b')
    write(a, 'id', decision, 'operator', true)
    review(a, 'id', true)
    const bundle = outbound(a)
    expect(() => plan(b, bundle)).toThrow(/mismatch/)
    expect(bundleSchema.safeParse({ ...bundle, authorization: true }).success).toBe(false)
    expect(
      bundleSchema.safeParse({ ...bundle, entries: [...bundle.entries, ...bundle.entries] }).success
    ).toBe(false)
    for (const text of [
      'Bearer fake',
      '/home/guest',
      'C:\\private',
      'api_key=abc',
      'test@example.test',
      'sk-fake12345',
      'token: secret'
    ]) {
      expect(() => write(a, 'bad', { ...decision, text }, 'x')).toThrow(/sensitive/)
    }
    expect(() =>
      write(a, 'bad', { ...task, actions: [{ ...task.actions[0], result: 'succeeded' }] }, 'x')
    ).toThrow()
    expect(() => accept(a, bundle, 'bad', ['id'])).toThrow(/Stale/)
  })
  it('resolves concurrent edits and rejects a stale replay after deletion', () => {
    const a = empty(project),
      b = empty(project)
    write(a, 'one', decision, 'operator', true)
    review(a, 'one', true)
    const base = outbound(a)
    accept(b, base, plan(b, base).revision, ['one'])
    write(a, 'one', { ...decision, text: 'CSV first' }, 'operator', true)
    review(a, 'one', true)
    write(b, 'one', { kind: 'deleted' }, 'operator', true)
    const branch = outbound(a),
      p = plan(b, branch)
    expect(() => accept(b, branch, p.revision, ['one'])).toThrow(/conflict/)
    accept(b, branch, p.revision, ['one'], 'local')
    expect(plan(b, branch).changes[0].status).toBe('older')
    expect(plan(b, base).changes[0].status).toBe('older')
    expect(inspect(b).entries[0].content.kind).toBe('deleted')
  })
  it('does not replace corrupt data or break active writer locks', async () => {
    await mutate(project, (s) => write(s, 'one', decision, 'operator'))
    const target = file(project)
    await writeFile(target + '.lock', '')
    await expect(mutate(project, () => {})).rejects.toThrow(/EEXIST/)
    await rm(target + '.lock')
    await writeFile(target, '{')
    await expect(mutate(project, () => {})).rejects.toThrow(/Invalid/)
  })
  it('only captures scoped evidence and carries reviewed memory alongside ontology', async () => {
    const id = 'a663fb50-3ae8-4827-a7c9-9e40f58e60cf'
    const query = vi.fn(async () => ({
      rows: [{ excerpt: 'Compare CSV', updated_at: new Date() }]
    }))
    await mutate(id, (s) => capture({ query } as never, s, id))
    expect(query).toHaveBeenCalledWith(
      expect.stringContaining('WHERE project_id=$1::uuid AND id=$2::uuid'),
      [id, id]
    )
    const adapter = new MemoryAdapter(root)
    const resolver = new ContextResolver({
      projects: { resolve: async () => ({ id, name: 'Data', confidence: 1 }) },
      adapters: [
        {
          layer: 'ontology',
          name: 'primary',
          sourceType: 'ontology',
          health: async () => ({ ok: true }),
          search: async () => []
        },
        adapter
      ]
    })
    const request = { objective: 'Compare CSV', projectHint: 'Data', layers: ['ontology'] }
    expect((await resolver.resolve(request)).evidence).toHaveLength(0)
    await mutate(id, (s) => review(s, id))
    expect((await resolver.resolve(request)).evidence[0]).toMatchObject({
      projectId: id,
      metadata: { executionAuthorized: false }
    })
  })
  it('uses real SDK tool calls, stages checkpoints and never grants replay', async () => {
    const [left, right] = InMemoryTransport.createLinkedPair()
    const client = new Client({ name: 'fixture', version: '1' })
    const server = memoryServer(project)
    await Promise.all([server.connect(left), client.connect(right)])
    try {
      const input = { name: 'memory_checkpoint', arguments: { task, id: 'csv' } }
      expect((await client.callTool(input)).isError).toBeFalsy()
      expect((await client.callTool(input)).isError).toBe(true)
      const resume = async () =>
        JSON.parse(
          (await client.callTool({ name: 'memory_resume', arguments: {} })).content[0].text
        )
      expect((await resume()).entries).toHaveLength(0)
      await mutate(project, (s) => review(s, 'csv'))
      expect(await resume()).toMatchObject({
        executionAuthorized: false,
        entries: [
          {
            checks: [
              { id: 'a', repeat: false, reason: 'reconcile-before-proceeding' },
              { id: 'b', repeat: false, reason: 'verify-receipt' }
            ]
          }
        ]
      })
      expect(context(await read('other')).entries).toHaveLength(0)
    } finally {
      await client.close()
      await server.close()
    }
  })
})
