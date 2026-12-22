import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { beforeEach, afterEach, expect, it, vi } from 'vitest'
import {
  context,
  digest,
  empty,
  inspect,
  review,
  withdraw,
  write,
  find,
  outbound
} from '../src/memory/model.js'
import { learn, route } from '../src/memory/intent.js'
import { cloud, sync } from '../src/memory/sync.js'
import { file, read, mutate, load } from '../src/memory/store.js'
import { memory } from '../src/memory/cli.js'

let root: string, remote: string
const project = 'demo'
const decision = { kind: 'decision' as const, text: 'Prefer the text format' }
const task = {
  kind: 'task' as const,
  goal: 'Compare export formats',
  progress: 'Reviewed JSON',
  next: 'Check CSV',
  questions: [],
  actions: []
}
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'boron-exchange-'))
  remote = join(root, 'nas')
  vi.stubEnv('BORON_MEMORY_HOME', join(root, 'a'))
  vi.stubEnv('BORON_SYNC_TOKEN', '')
  vi.stubEnv('BORON_MEMORY_ENCODER', '')
})
afterEach(async () => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  await rm(root, { recursive: true, force: true })
})
async function transfer(mode: string, select?: string[], winner?: string) {
  const opts = { mode, remote, select, winner }
  const { revision } = await sync(project, opts)
  return sync(project, { ...opts, revision, apply: true })
}
it('learns an explicit correction, requires review and restores the previous choice on withdrawal', async () => {
  const s = empty(project)
  write(s, 'task', task, 'owner', true)
  write(s, 'choice', decision, 'owner', true)
  const payload = { task: 'task', feedback: 'correct', replaces: 'choice', text: 'Prefer JSON' }
  const select = async () => (await route(s, 'What did we choose?')).ids
  expect(await select()).toEqual(['choice'])
  const id = learn(s, payload)
  expect(learn(s, payload)).toBe(id)
  expect(await select()).toEqual(['choice'])
  review(s, id)
  expect(await select()).toEqual([id])
  expect(context(s, id).entries[0].content.text).toBe('Prefer JSON')
  const conflict = learn(s, { ...payload, text: 'Prefer XML' })
  expect(() => review(s, conflict)).toThrow(/Withdraw/)
  review(s, id, true)
  withdraw(s, id)
  expect(await select()).toEqual(['choice'])
  expect(outbound(s).entries).toHaveLength(0)
  review(s, id)
  write(s, id, { kind: 'deleted' }, 'owner', true)
  expect(await select()).toEqual(['choice'])
  const another = learn(s, { ...payload, text: 'Prefer CSV' })
  review(s, another)
  write(s, 'choice', { ...decision, text: 'Third version' }, 'owner', true)
  expect(await select()).toEqual(['choice'])
})
it('uses embeddings for paraphrases but vetoes low margins, contradictions, writes and denied reads', async () => {
  const s = empty(project)
  write(s, 'task', task, 'owner', true)
  const encoder = vi.fn(async (items: string[]) =>
    items.map((item, i) =>
      i === 0 || item === 'Pick up the task where we left off' ? [1, 0] : [0, 1]
    )
  )
  const input = 'Can we pick up the thread from yesterday?'
  const paraphrase = 'Where were we yesterday?'
  expect((await route(s, paraphrase)).ids).toEqual([])
  expect(await route(s, paraphrase, encoder)).toMatchObject({
    intent: 'resume',
    ids: ['task'],
    reason: 'embedding'
  })
  expect((await route(s, 'What did we choose?', encoder)).intent).toBe('hold')
  expect((await route(s, input, async (items) => items.map(() => [1, 1]))).intent).toBe('hold')
  expect((await route(s, input, async () => [])).reason).toBe('encoder-unavailable')
  encoder.mockClear()
  expect((await route(s, '不要查上次进度', encoder)).intent).toBe('no_read')
  expect((await route(s, '部署下一步', encoder)).intent).toBe('hold')
  expect(encoder).not.toHaveBeenCalled()
})
it('exercises offline CLI feedback and supervised transfer across two isolated homes', async () => {
  const run = (...args: string[]) => memory([...args, '--project', project])
  const file = join(root, 'input.json')
  await writeFile(file, JSON.stringify(task))
  const first = await run('add', '--file', file, '--id', 'task')
  await writeFile(
    file,
    JSON.stringify({ task: 'task', feedback: 'reinforce', text: 'Use a short format' })
  )
  const pending = await run('feedback', '--file', file, '--revision', first.revision)
  expect((await run('intent', '--query', '上次怎么决定的')).ids).toEqual([])
  await run('review', '--id', pending.id, '--revision', pending.revision)
  expect((await run('intent', '--query', '上次怎么决定的')).ids).toEqual([pending.id])
  expect((await run('push', '--remote', remote)).sending.entries).toHaveLength(0)
})
it('requires a second review after conflict resolution and never overwrites an offline edit', async () => {
  await mutate(project, (s) => {
    write(s, 'one', decision, 'owner', true)
    write(s, 'private', task, 'owner', true)
    review(s, 'one', true)
  })
  await transfer('push')
  expect((await transfer('push')).changed).toBe(false)
  vi.stubEnv('BORON_MEMORY_HOME', join(root, 'b'))
  await transfer('pull', ['one'])
  expect(context(await read(project)).entries).toHaveLength(0)
  expect((await read(project)).data.entries).toHaveLength(1)
  await mutate(project, (s) => {
    write(s, 'one', { ...decision, text: 'Independent B' }, 'owner', true)
    review(s, 'one', true)
  })
  await mutate(
    project,
    (s) => {
      write(s, 'one', { ...decision, text: 'Independent A' }, 'owner', true)
      review(s, 'one', true)
    },
    join(root, 'a')
  )
  const stale = await sync(project, { mode: 'pull', remote })
  vi.stubEnv('BORON_MEMORY_HOME', join(root, 'a'))
  const pushed = await transfer('push')
  expect((await load(pushed.recovery)).entries[0].content).toEqual(decision)
  vi.stubEnv('BORON_MEMORY_HOME', join(root, 'b'))
  await expect(
    sync(project, { mode: 'pull', remote, apply: true, select: ['one'], revision: stale.revision })
  ).rejects.toThrow(/Stale/)
  await expect(transfer('push')).rejects.toThrow(/divergent/)
  await expect(transfer('pull', ['one'])).rejects.toThrow(/conflict/)
  await transfer('pull', ['one'], 'local')
  const merged = await read(project)
  expect(find(merged, 'one').content.text).toBe('Independent B')
  expect(context(merged).entries).toHaveLength(0)
  expect(outbound(merged).entries).toHaveLength(0)
  expect(() => review(merged, 'one', true)).toThrow(/Review/)
  await mutate(project, (s) => {
    review(s, 'one')
    review(s, 'one', true)
  })
  await transfer('push')
  const before = digest(await read(project))
  await writeFile(file(project, remote), '{')
  await expect(transfer('pull', ['one'])).rejects.toThrow(/Invalid/)
  expect(digest(await read(project))).toBe(before)
})
it('does not upload under invalid transport, stale ETag, stale preview or ambiguous completion', async () => {
  expect(() => cloud(project, 'http://example.test')).toThrow(/HTTPS/)
  const remote = 'https://example.test/archives'
  await mutate(project, (s) => {
    write(s, 'one', decision, 'owner', true)
    review(s, 'one', true)
  })
  let etag = '"one"'
  const fetch = vi.fn(async (url: URL, init: RequestInit) => {
    expect(init.redirect).toBe('error')
    if (init.method === 'PUT') {
      expect(new Headers(init.headers).get('if-match')).toBe(etag)
      return new Response(null, { status: etag === '"two"' ? 412 : 204 })
    }
    return new Response(JSON.stringify(empty(project).data), { headers: { etag } })
  })
  vi.stubGlobal('fetch', fetch)
  const opts = { mode: 'push', remote }
  const first = await sync(project, opts)
  etag = '"two"'
  await expect(sync(project, { ...opts, revision: first.revision, apply: true })).rejects.toThrow(
    /Stale/
  )
  const second = await sync(project, opts)
  await expect(sync(project, { ...opts, revision: second.revision, apply: true })).rejects.toThrow(
    /write failed/
  )
  etag = '"three"'
  const third = await sync(project, opts)
  await expect(sync(project, { ...opts, revision: third.revision, apply: true })).rejects.toThrow(
    /Unverified/
  )
  expect(fetch.mock.calls.filter(([, i]) => i.method === 'PUT')).toHaveLength(2)
  expect(inspect(await read(project)).entries[0].shared).toBe(true)
})
it('binds the bearer token to its origin and verifies a simulated cloud creation', async () => {
  vi.stubEnv('BORON_SYNC_TOKEN', 'fixture')
  vi.stubEnv('BORON_SYNC_ORIGIN', 'https://example.test')
  await mutate(project, (s) => {
    write(s, 'one', decision, 'owner', true)
    write(s, 'private', task, 'owner', true)
    review(s, 'one', true)
  })
  let object: string | undefined
  const fetch = vi.fn(async (url: URL, init: RequestInit) => {
    expect(url.origin).toBe('https://example.test')
    const headers = new Headers(init.headers)
    expect(headers.get('authorization')).toBe('Bearer fixture')
    if (init.method === 'PUT') {
      expect(headers.get('if-none-match')).toBe('*')
      object = String(init.body)
      return new Response(null, { status: 201 })
    }
    return object
      ? new Response(object, { headers: { etag: '"uploaded"' } })
      : new Response(null, { status: 404 })
  })
  vi.stubGlobal('fetch', fetch)
  await expect(cloud(project, 'https://unrelated.test').get()).rejects.toThrow(/ORIGIN/)
  expect(fetch).not.toHaveBeenCalled()
  const opts = { mode: 'push', remote: 'https://example.test/memory/' }
  const { revision } = await sync(project, opts)
  expect(await sync(project, { ...opts, revision, apply: true })).toMatchObject({ changed: true })
  expect(JSON.parse(object!).entries.map((e) => e.id)).toEqual(['one'])
  expect(object).not.toContain('fixture')
})
