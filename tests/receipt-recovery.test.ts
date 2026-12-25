import { mkdtemp, rm, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js'
import { memoryServer } from '../src/memory/agent.js'
import { teamBoard, type BoardEvent } from '../src/memory/board.js'
import { reconcileTask } from '../src/memory/reconcile.js'
import { createDispatcher, type TextProvider } from '../src/memory/failover.js'
import { memory } from '../src/memory/cli.js'
import { digest, inspect, outbound, review, withdraw, write } from '../src/memory/model.js'
import { file, mutate, read } from '../src/memory/store.js'

let root: string
const p = 'sandbox',
  id = 'report',
  actor = 'writer',
  goal = 'Private goal'
const b = (e: BoardEvent) => teamBoard(p, e)
const boardFile = () => join(root, 'boards', digest(p) + '.json')
const cli = (...args: string[]) => memory([...args, '--project', p, '--id', id])
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'boron-reconcile-'))
  vi.stubEnv('BORON_MEMORY_HOME', root)
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-01-01T10:00:00Z'))
})
afterEach(async () => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
  await rm(root, { recursive: true, force: true })
})

async function claim() {
  await b({ op: 'add', id, goal })
  return b({ op: 'claim', id, actor, seconds: 10 })
}
const proof = {
  op: 'reconcile' as const,
  id,
  actor: 'verifier',
  receipt: 'log.1',
  result: 'succeeded' as const,
  apply: true
}
it('previews a verified success and requires independent review without creating a second job', async () => {
  const job = await claim()
  const hold = await b({ op: 'hold', id, actor, lease: job.lease! })
  const revision = hold.task!.revision
  const args = [
    'board',
    'reconcile',
    '--revision',
    revision,
    '--actor',
    'verifier',
    '--result',
    'succeeded',
    '--receipt',
    'log.1'
  ]
  const before = await readFile(boardFile())
  expect(await cli(...args)).toMatchObject({
    status: 'preview',
    next: 'review',
    executionAuthorized: false
  })
  await expect(b({ ...proof, revision, actor })).rejects.toThrow(/independent/)
  await expect(b({ ...proof, revision, result: 'unknown' as never })).rejects.toThrow()
  expect(await readFile(boardFile())).toEqual(before)
  const applied = await cli(...args, '--apply')
  expect(applied).toMatchObject({ task: { state: 'review', receipt: 'log.1' }, repeat: false })
  expect(JSON.stringify(applied)).not.toContain(job.lease)
  await expect(b({ op: 'claim', id, actor })).rejects.toThrow()
  const review = { op: 'review' as const, id, actor: 'third', receipt: 'log.1' }
  for (const who of [actor, proof.actor])
    await expect(b({ ...review, actor: who })).rejects.toThrow()
  expect(await b(review)).toMatchObject({ task: { state: 'done' } })
  const final = await readFile(boardFile())
  expect(await cli(...args, '--apply')).toMatchObject({ status: 'unchanged' })
  await expect(b({ ...proof, revision, result: 'not_run' })).rejects.toThrow(/Conflicting/)
  expect(await readFile(boardFile())).toEqual(final)
})
it('requires the expired revision and a fresh lease after verified non-execution', async () => {
  const job = await claim()
  vi.setSystemTime(Date.now() + 10001)
  const revision = (await b({ op: 'list' })).items![0]!.revision
  const ev = { ...proof, result: 'not_run' as const, revision }
  await expect(b({ ...ev, revision: job.task!.revision })).rejects.toThrow(/Stale/)
  expect(await b(ev)).toMatchObject({ task: { state: 'open' }, executionAuthorized: false })
  const next = await b({ op: 'claim', id, actor })
  expect(next.lease).not.toBe(job.lease)
  expect(await b(ev)).toMatchObject({ status: 'unchanged' })
  for (const lease of [job.lease!, next.lease!])
    await expect(b({ op: 'submit', id, actor, lease, receipt: proof.receipt })).rejects.toThrow()
  expect(await b({ op: 'submit', id, actor, lease: next.lease!, receipt: 'log.2' })).toMatchObject({
    task: { state: 'review' }
  })
})
async function scoped() {
  const version = await mutate(p, (s) => {
    write(s, 'unrelated', { kind: 'decision', text: 'Outside scope' }, 'owner', true)
    return digest(write(s, 'fact', { kind: 'evidence', text: 'Only this fact' }, 'source.1', true))
  })
  const scope = {
    knowledge: [{ id: 'fact', version, validUntil: '2026-01-01T11:00:00Z' }],
    authorityRefs: ['policy.1'],
    commitments: [{ id: 'follow.up', owner: 'desk', due: '2026-01-01T11:30:00Z' }]
  }
  const path = join(root, 'scope.json')
  await writeFile(path, JSON.stringify(scope))
  const added = await cli('board', 'add', '--goal', goal, '--file', path)
  return { scope, added }
}
it('projects only current pinned knowledge and keeps its local permission references out of verification and export', async () => {
  const { scope } = await scoped()
  const verify = await cli('board', 'handoff', '--purpose', 'verify')
  expect(verify).toMatchObject({
    knowledge: [{ source: 'source.1' }],
    approvalRequired: true,
    executionAuthorized: false
  })
  expect(JSON.stringify(verify)).not.toMatch(/Only this fact|policy.1|Outside scope|Private goal/)
  const detail = await cli('board', 'handoff', '--purpose', 'continue')
  expect(detail).toMatchObject({
    knowledge: [{ text: 'Only this fact' }],
    authorityRefs: ['policy.1'],
    goal,
    repeat: false
  })
  expect(JSON.stringify(detail)).not.toContain('Outside scope')
  await mutate(p, (s) => review(s, 'fact', true))
  expect(JSON.stringify(outbound(await read(p)))).not.toMatch(/policy.1|follow.up/)
  await expect(teamBoard('other', { op: 'add', id, goal, scope })).rejects.toThrow()
  await expect(
    b({ op: 'add', id: 'bad', goal, scope: { ...scope, authorityRefs: ['https://invalid.test'] } })
  ).rejects.toThrow()
  await expect(
    b({ op: 'add', id: 'bad', goal, scope: { ...scope, grant: true } as never })
  ).rejects.toThrow()
})
it('blocks stale claims, preserves overdue commitments and lets the owner renew the pin', async () => {
  const { scope } = await scoped()
  vi.setSystemTime(Date.now() + 7200000)
  const handoff = await b({ op: 'handoff', id, purpose: 'continue' })
  expect(handoff).toMatchObject({
    knowledge: [],
    invalid: [{ reason: 'expired' }],
    commitments: [{ overdue: true }]
  })
  await expect(b({ op: 'claim', id, actor })).rejects.toThrow(/Refresh/)
  scope.knowledge[0]!.validUntil = '2026-01-03T00:00:00Z'
  const refresh = { op: 'refresh' as const, id, revision: handoff.revision!, scope, apply: true }
  await expect(b({ ...refresh, scope: { ...scope, commitments: [] } })).rejects.toThrow()
  await b(refresh)
  await expect(b(refresh)).rejects.toThrow(/Stale/)
  expect(await b({ op: 'claim', id, actor })).toMatchObject({ task: { state: 'claimed' } })
})
it('hides withdrawn and replaced records even while the original time window is valid', async () => {
  await scoped()
  const ev = { op: 'handoff' as const, id, purpose: 'continue' as const }
  await mutate(p, (s) => withdraw(s, 'fact'))
  expect(await b(ev)).toMatchObject({ knowledge: [], invalid: [{ reason: 'unavailable' }] })
  await mutate(p, (s) => write(s, 'fact', { kind: 'evidence', text: 'New fact' }, 'source.2', true))
  expect(await b(ev)).toMatchObject({ knowledge: [], invalid: [{ reason: 'changed' }] })
})
async function seed(reviewed = true) {
  await mutate(p, (s) => {
    write(
      s,
      id,
      {
        kind: 'task',
        goal,
        progress: 'stopped',
        next: 'verify',
        questions: [],
        actions: ['first', 'last'].map((id) => ({ id, tool: 'export', result: 'unknown' }))
      },
      'client',
      reviewed
    )
    if (reviewed) review(s, id, true)
  })
  return digest(await read(p))
}
it('returns a minimal verification view over MCP and keeps write authority out of the tool surface', async () => {
  await seed()
  const [left, right] = InMemoryTransport.createLinkedPair()
  const client = new Client({ name: 'fixture', version: '1' })
  const server = memoryServer(p, root)
  await Promise.all([server.connect(left), client.connect(right)])
  try {
    const args = { name: 'memory_resume', arguments: { purpose: 'verify' } }
    expect((await client.callTool(args)).isError).toBe(true)
    const response = await client.callTool({ ...args, arguments: { purpose: 'verify', id } })
    const view = JSON.parse(response.content[0].text)
    expect(view).toEqual(await cli('resume', '--purpose', 'verify'))
    expect(view).toMatchObject({ unresolved: ['first', 'last'], executionAuthorized: false })
    expect(JSON.stringify(view)).not.toMatch(/Private goal|stopped|source|progress/)
    expect((await client.listTools()).tools.map((t) => t.name)).not.toContain('memory_reconcile')
  } finally {
    await client.close()
    await server.close()
  }
})
it('serializes competing attestations without granting multiple outcomes', async () => {
  const revision = await seed()
  const req = { id, revision, action: 'first', receipt: 'log.one', apply: true }
  const attempts = await Promise.allSettled([
    reconcileTask(p, { ...req, result: 'succeeded' }),
    reconcileTask(p, { ...req, result: 'not_run', receipt: 'log.two' })
  ])
  expect(attempts.filter((a) => a.status === 'fulfilled')).toHaveLength(1)
  expect((await read(p)).data.entries[0]!.parents).toHaveLength(1)
})
it('rechecks every receipt before a 429 failover and never repeats the tool', async () => {
  const revision = await seed()
  const observed: string[] = []
  const provider = (name: string): TextProvider => ({
    provider: name,
    model: 'default',
    cost: 'free',
    location: 'local',
    async *generate({ memory }) {
      observed.push(name)
      expect(memory).toMatchObject({
        executionAuthorized: false,
        entries: [
          {
            content: {
              actions: [
                { receipt: 'r.1', repeat: false },
                { receipt: 'r.2', repeat: false }
              ]
            }
          }
        ]
      })
      if (name === 'limited') yield { type: 'error', status: 429 }
      else {
        yield { type: 'text', delta: 'checked' }
        yield { type: 'end' }
      }
    }
  })
  const run = createDispatcher([provider('limited'), provider('backup')])
  const request = {
    project: p,
    task: id,
    turn: 't',
    prompt: 'summarize',
    remote: false,
    canResume: async () => true
  }
  expect((await run(request)).state).toBe('hold')
  const args = [
    'reconcile',
    '--action',
    'first',
    '--result',
    'succeeded',
    '--receipt',
    'r.1',
    '--revision',
    revision
  ]
  expect(await cli(...args)).toMatchObject({ status: 'preview', unresolved: ['first', 'last'] })
  expect(digest(await read(p))).toBe(revision)
  expect(await cli(...args, '--apply')).toMatchObject({ status: 'recorded', unresolved: ['last'] })
  expect((await run(request)).state).toBe('hold')
  expect(observed).toEqual([])
  const state = await read(p)
  expect(inspect(state).entries[0]).toMatchObject({ reviewed: true, shared: false })
  expect(outbound(state).entries).toEqual([])
  const ev = {
    id,
    action: 'last',
    revision: digest(state),
    receipt: 'r.2',
    result: 'not_run' as const,
    apply: true
  }
  await expect(reconcileTask(p, { ...ev, revision })).rejects.toThrow(/Stale/)
  await expect(reconcileTask(p, { ...ev, receipt: 'r.1' })).rejects.toThrow()
  expect(await reconcileTask(p, ev)).toMatchObject({
    status: 'recorded',
    unresolved: [],
    repeat: false
  })
  const before = await readFile(file(p))
  expect(await reconcileTask(p, ev)).toMatchObject({ status: 'unchanged' })
  await expect(
    reconcileTask(p, { ...ev, revision: digest(await read(p)), result: 'succeeded' })
  ).rejects.toThrow(/Conflicting/)
  expect(await readFile(file(p))).toEqual(before)
  expect(await run(request)).toMatchObject({ state: 'complete', text: 'checked' })
  expect(observed).toEqual(['limited', 'backup'])
})
it('cannot promote an unreviewed task or pass an unsupported outcome', async () => {
  const revision = await seed(false)
  const req = {
    id,
    revision,
    action: 'first',
    result: 'succeeded' as const,
    receipt: 'r',
    apply: true
  }
  await expect(reconcileTask(p, req)).rejects.toThrow(/Reviewed/)
  await expect(reconcileTask(p, { ...req, result: 'failed' as never })).rejects.toThrow()
  expect(digest(await read(p))).toBe(revision)
})
