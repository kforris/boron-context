// Exercise two stores and simulated text transports in isolated, short-lived directories.
import assert from 'node:assert/strict'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { memory } from '../dist/memory/cli.js'
import { createDispatcher } from '../dist/memory/failover.js'

const root = await mkdtemp(join(tmpdir(), 'boron-check-'))
const old = process.env.BORON_MEMORY_HOME
const project = 'trial',
  id = 'compare'
const shared = join(root, 'private-replica')
const cli = (...args) => memory([...args, '--project', project])
const rows = []
try {
  process.env.BORON_MEMORY_HOME = join(root, 'writer')
  const file = join(root, 'task.json')
  await writeFile(
    file,
    JSON.stringify({
      kind: 'task',
      goal: 'Choose format',
      progress: 'JSON first',
      next: 'Read test report',
      actions: [{ id: 'r1', tool: 'read', result: 'succeeded', receipt: 'report.1' }],
      questions: []
    })
  )
  const added = await cli('add', '--id', id, '--file', file)
  await cli('share', '--id', id, '--revision', added.revision)
  async function apply(mode) {
    const args = [mode, '--remote', shared, '--select', id]
    const preview = await cli(...args)
    return cli(...args, '--apply', '--revision', preview.revision)
  }
  await apply('push')
  process.env.BORON_MEMORY_HOME = join(root, 'reader')
  const imported = await apply('pull')
  assert.equal((await cli('resume', '--id', id)).entries.length, 0)
  await cli('review', '--id', id, '--revision', imported.revision)
  const recovered = await cli('resume', '--id', id)
  assert.equal(recovered.entries[0].content.progress, 'JSON first')
  assert.equal(recovered.entries[0].checks[0].repeat, false)
  assert.equal(recovered.executionAuthorized, false)
  rows.push({ scenario: 'private replica + owner review', outcome: 'verified' })
  const req = {
    project,
    task: id,
    turn: '1',
    prompt: 'Format?',
    remote: false,
    canResume: async () => true
  }
  for (const status of [429, 500, 503, 'eof', 'refusal', 'tool', 401]) {
    const providers = [
      {
        provider: 'a',
        model: 'demo',
        location: 'local',
        cost: 'free',
        async *generate() {
          yield { type: 'text', delta: 'Use ' }
          if (status === 'eof') return
          if (typeof status === 'string') yield { type: status }
          else yield { type: 'error', status }
        }
      },
      {
        provider: 'b',
        model: 'demo',
        location: 'local',
        cost: 'free',
        async *generate({ prefix, memory }) {
          assert.equal(prefix, 'Use ')
          assert.equal(memory.entries[0].content.actions[0].repeat, false)
          yield { type: 'text', delta: memory.entries[0].content.progress }
          yield { type: 'end' }
        }
      }
    ]
    const hold = [401, 'refusal', 'tool'].includes(status)
    const out = await createDispatcher(providers)(req)
    assert.equal(out.state, hold ? 'hold' : 'complete')
    assert.equal(out.attempts.length, hold ? 1 : 2)
    assert.equal(out.text, hold ? '' : 'Use JSON first')
    rows.push({ scenario: String(status), outcome: out.state, attempts: out.attempts.length })
  }
  console.log(JSON.stringify({ synthetic: true, modelCalls: 0, rows }, null, 2))
} finally {
  if (old === undefined) delete process.env.BORON_MEMORY_HOME
  else process.env.BORON_MEMORY_HOME = old
  await rm(root, { recursive: true, force: true })
}
