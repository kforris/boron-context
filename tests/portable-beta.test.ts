import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { fileProof } from '../src/memory/file-proof.js'
import { mkdir, mkdtemp, rm, readFile, writeFile, stat, utimes } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { createDispatcher, type TextProvider, type ProviderEvent } from '../src/memory/failover.js'
import { write } from '../src/memory/model.js'
import { mutate } from '../src/memory/store.js'
import { memory } from '../src/memory/cli.js'
import { teamBoard } from '../src/memory/board.js'

let root: string
const task = {
  kind: 'task' as const,
  goal: 'Build',
  progress: 'JSON first',
  next: 'Check',
  questions: [],
  actions: []
}
const h = {
  project: 'trial',
  task: 'task',
  turn: 't',
  prompt: 'compare',
  remote: true,
  canResume: async () => true
}
const end: ProviderEvent = { type: 'end' }
const text = (delta: string): ProviderEvent => ({ type: 'text', delta })
function provider(name: string, ...events: ProviderEvent[]): TextProvider {
  return {
    provider: name,
    model: 'm',
    cost: 'free',
    location: 'remote',
    async *generate() {
      yield* events
    }
  }
}
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'boron-beta-'))
  vi.stubEnv('BORON_MEMORY_HOME', root)
  await mutate('trial', (s) => write(s, 'task', task, 'owner', true))
})
afterEach(async () => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  await rm(root, { recursive: true, force: true })
})
it.each([408, 429, 500, 502, 503, 504, 529])(
  'resumes plain text after %i with verified context',
  async (status) => {
    const b = provider('b')
    b.generate = async function* (input) {
      expect(input.prefix).toBe('One. Two. ')
      expect(input.memory.entries[0]?.content).toMatchObject({ progress: 'JSON first' })
      yield text('Two. Three.')
      yield end
    }
    const dispatch = createDispatcher([
      provider('a', text('One. Two. '), { type: 'error', status }),
      b
    ])
    expect(await dispatch(h)).toEqual({
      state: 'complete',
      text: 'One. Two. Three.',
      attempts: ['a/m', 'b/m']
    })
  }
)
it('respects shared cooldown, permits local and avoids paid', async () => {
  const a = provider('a', { type: 'error', status: 429, scope: 'provider', retryAfterMs: 2000 })
  const dispatch = createDispatcher([
    a,
    { ...provider('a', text('same pool'), end), model: 'n' },
    { ...provider('c'), cost: 'paid' },
    { ...provider('d', text('ok'), end), location: 'local' }
  ])
  expect((await dispatch(h)).attempts).toEqual(['a/m', 'd/m'])
  expect((await dispatch({ ...h, turn: 'other' })).attempts).toEqual(['d/m'])
})
it('excludes remote when local only, holds on wrong project', async () => {
  const dispatch = createDispatcher([provider('a', text('bad'), end)])
  expect((await dispatch({ ...h, remote: false })).attempts).toEqual([])
  expect((await dispatch({ ...h, project: 'other' })).state).toBe('hold')
})
it.each([
  { type: 'tool' },
  { type: 'refusal' },
  { type: 'error', status: 401 },
  { type: 'error', status: 403 }
])('never switches after unsafe event %o', async (event) => {
  const dispatch = createDispatcher([
    provider('a', event as ProviderEvent),
    provider('b', text('bad'), end)
  ])
  expect(await dispatch(h)).toEqual({ state: 'hold', attempts: ['a/m'], text: '' })
})
it('no retry for uncertain operations or changed files', async () => {
  const dispatch = createDispatcher([provider('a', text('bad'), end)])
  expect((await dispatch({ ...h, canResume: async () => false })).attempts).toEqual([])
  await mutate('trial', (s) =>
    write(
      s,
      'task',
      { ...task, actions: [{ id: 'g', tool: 'send', result: 'unknown' }] },
      'owner',
      true
    )
  )
  expect((await dispatch(h)).attempts).toEqual([])
})
it('rejects stale results and merges concurrent calls', async () => {
  let runs = 0
  const p = provider('stale')
  p.generate = async function* () {
    runs++
    yield text('outdated')
    await mutate('trial', (s) => write(s, 'task', { ...task, progress: 'changed' }, 'owner', true))
    yield end
  }
  const dispatch = createDispatcher([p])
  const values = await Promise.all([dispatch(h), dispatch(h)])
  expect(runs).toBe(1)
  expect(values.map((v) => v.state)).toEqual(['hold', 'hold'])
})
it('continues after stalled text, ignores a late return', async () => {
  const a = provider('a')
  a.generate = async function* () {
    await new Promise((r) => setTimeout(r, 75))
    yield text('late')
    yield end
  }
  const dispatch = createDispatcher([a, provider('b', text('ok'), end)])
  expect((await dispatch({ ...h, timeoutMs: 15 })).text).toBe('ok')
})
it('isolates project boards and binds review to receipt and a second actor', async () => {
  const b = (ev: Parameters<typeof teamBoard>[1]) => teamBoard('trial', ev)
  await b({ op: 'add', id: 'one', goal: 'Update docs' })
  const claim = { op: 'claim' as const, id: 'one', actor: 'worker' }
  const attempts = await Promise.allSettled([b(claim), b(claim)])
  expect(attempts.filter((a) => a.status === 'fulfilled')).toHaveLength(1)
  const worker = attempts.find((a) => a.status === 'fulfilled')!
  if (worker.status !== 'fulfilled' || !('lease' in worker.value)) throw Error()
  const lease = worker.value.lease!
  expect(JSON.stringify(await b({ op: 'list' }))).not.toContain(lease)
  expect(await teamBoard('other', { op: 'list' })).toMatchObject({ items: [] })
  await expect(b({ ...claim, op: 'submit', lease: 'bad', receipt: 'r' })).rejects.toThrow()
  await b({ ...claim, op: 'submit', lease, receipt: 'r' })
  await expect(b({ ...claim, op: 'review', receipt: 'r' })).rejects.toThrow()
  await expect(b({ ...claim, op: 'review', actor: 'review', receipt: 'other' })).rejects.toThrow()
  expect(await b({ ...claim, op: 'review', actor: 'review', receipt: 'r' })).toMatchObject({
    task: { state: 'done' },
    executionAuthorized: false
  })
})
it('holds expired leases and disallows automatic re-execution', async () => {
  const params = { id: 'x', actor: 'writer' }
  await teamBoard('test', { op: 'add', id: 'x', goal: 'Export' })
  await teamBoard('test', { op: 'claim', ...params, seconds: 15 })
  vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 30000)
  expect(await teamBoard('test', { op: 'list' })).toMatchObject({ items: [{ state: 'hold' }] })
  await expect(teamBoard('test', { op: 'claim', ...params })).rejects.toThrow()
})
it('escapes reviewed notes, hides pending items and cannot overwrite', async () => {
  await mutate('trial', (s) => {
    write(s, 'x', { kind: 'decision', text: '<script>hello</script>' }, 'owner', true)
    write(s, 'y', { kind: 'question', text: 'invisible' }, 'agent')
  })
  const f = join(root, 'snapshot.html')
  const view = () => memory(['view', '--file', f, '--project', 'trial'])
  await view()
  const body = await readFile(f, 'utf8')
  expect(body).not.toContain('<script>')
  expect(body).toContain('&lt;script&gt;')
  expect(body).not.toContain('invisible')
  await expect(view()).rejects.toThrow()
})
it.each(['opencode', 'claude', 'codex'])('produces a non-writing %s config', async (client) => {
  const options = await memory(['client', '--root', root, '--project', 'trial', '--client', client])
  expect(JSON.stringify(options)).toContain('boron_memory')
  expect(JSON.stringify(options)).toContain('"mcp"')
})

it('detects a same-length rewrite despite a restored modification time', async () => {
  const f = join(root, 'sample.txt')
  await writeFile(f, 'blue')
  const s = await stat(f)
  const proof = await fileProof(root, ['sample.txt'])
  await writeFile(f, 'pink')
  await utimes(f, s.atime, s.mtime)
  expect(await fileProof(root, ['sample.txt'])).not.toBe(proof)
  await expect(fileProof(root, ['../sample.txt'])).rejects.toThrow()
  await expect(fileProof(root, [f])).rejects.toThrow()
})

it('rejects a sibling workspace with a similar name and allows the intended root', async () => {
  const example = join(root, 'example')
  const sibling = join(root, 'example-next')
  await mkdir(example)
  await mkdir(sibling)
  const cli = fileURLToPath(new URL('../src/cli.ts', import.meta.url))
  const tsx = fileURLToPath(import.meta.resolve('tsx'))
  const env = { ...process.env, BORON_MEMORY_HOME: root }
  const args = ['--import', tsx, cli, 'memory', '--project', 'trial', 'mcp', '--root', example]

  const rejected = new Client({ name: 'sibling-test', version: '1' })
  try {
    await expect(
      rejected.connect(
        new StdioClientTransport({
          command: process.execPath,
          cwd: sibling,
          args,
          env,
          stderr: 'pipe'
        })
      )
    ).rejects.toThrow()
  } finally {
    await rejected.close().catch(() => {})
  }

  const allowed = new Client({ name: 'workspace-test', version: '1' })
  try {
    await allowed.connect(
      new StdioClientTransport({
        command: process.execPath,
        cwd: example,
        args,
        env,
        stderr: 'pipe'
      })
    )
    const response = await allowed.callTool({ name: 'memory_resume', arguments: { id: 'task' } })
    const content = response.content as Array<{ text: string }>
    const memoryResult = JSON.parse(content[0]!.text)
    expect(memoryResult.entries[0]?.content).toMatchObject({ progress: 'JSON first' })
    expect(memoryResult.executionAuthorized).toBe(false)
  } finally {
    await allowed.close().catch(() => {})
  }
})
