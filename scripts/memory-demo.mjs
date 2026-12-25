// Run two independent installations, disconnect the first, then read via MCP stdio.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'

const dir = await mkdtemp(join(tmpdir(), 'boron-trial-'))
const a = join(dir, 'a'),
  b = join(dir, 'b'),
  path = join(dir, 'task.json'),
  blockedPath = join(dir, 'task-not-run.json'),
  bundle = join(dir, 'project.json')
const compare = process.argv.includes('--compare')
const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url))
const args = [cli, 'memory', '--project', 'demo']
function run(home, ...other) {
  return JSON.parse(
    execFileSync(process.execPath, [...args, ...other], {
      encoding: 'utf8',
      env: { ...process.env, BORON_MEMORY_HOME: home }
    })
  )
}
const client = new Client({ name: 'independent-fixture', version: '1' })
try {
  await writeFile(
    path,
    JSON.stringify({
      kind: 'task',
      goal: 'Compare CSV',
      progress: 'JSON ships first',
      next: 'Check the export log',
      questions: ['What happened to the last export?'],
      actions: [{ id: 'export1', tool: 'export', result: 'unknown' }]
    })
  )
  await writeFile(
    blockedPath,
    JSON.stringify({
      kind: 'task',
      goal: 'Compare CSV',
      progress: 'Export blocked before dispatch',
      next: 'Verify the pre-execution receipt before proceeding',
      questions: ['Why was the export stopped before running?'],
      actions: [{ id: 'export2', tool: 'export', result: 'not_run', receipt: 'policy-blocked-1' }]
    })
  )
  const first = run(a, 'add', '--file', path, '--id', 'work')
  run(a, 'share', '--id', 'work', '--revision', first.revision)
  const second = run(a, 'add', '--file', blockedPath, '--id', 'blocked')
  run(a, 'share', '--id', 'blocked', '--revision', second.revision)
  run(a, 'export', '--file', bundle, '--revision', run(a, 'preview').revision)
  await rm(a, { recursive: true })
  const imported = run(
    b,
    'import',
    '--file',
    bundle,
    '--apply',
    '--select',
    'work,blocked',
    '--revision',
    run(b, 'import', '--file', bundle).revision
  )
  assert.equal(run(b, 'resume').entries.length, 0)
  const reviewedWork = run(b, 'review', '--id', 'work', '--revision', imported.revision)
  run(b, 'review', '--id', 'blocked', '--revision', reviewedWork.revision)
  assert.equal(run(b, 'import', '--file', bundle).changes[0].status, 'same')
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      cwd: dir,
      args: [...args, 'mcp', '--root', dir],
      env: { BORON_MEMORY_HOME: b }
    })
  )
  const response = await client.callTool({ name: 'memory_resume', arguments: { id: 'work' } })
  const memory = JSON.parse(response.content[0].text)
  assert.equal(memory.entries[0].content.progress, 'JSON ships first')
  assert.equal(memory.entries[0].checks[0].reason, 'reconcile-before-proceeding')
  assert.equal(memory.entries[0].checks[0].repeat, false)
  assert.equal(memory.executionAuthorized, false)

  const blockedResponse = await client.callTool({
    name: 'memory_resume',
    arguments: { id: 'blocked' }
  })
  const blockedMemory = JSON.parse(blockedResponse.content[0].text)
  assert.equal(blockedMemory.entries[0].content.actions[0].result, 'not_run')
  assert.equal(blockedMemory.entries[0].checks[0].reason, 'verify-non-execution')
  assert.equal(blockedMemory.entries[0].checks[0].repeat, false)
  assert.equal(blockedMemory.executionAuthorized, false)

  if (compare) {
    console.log(
      JSON.stringify(
        {
          unknown: {
            id: memory.entries[0].id,
            action: memory.entries[0].content.actions[0],
            check: memory.entries[0].checks[0],
            next: memory.entries[0].content.next,
            executionAuthorized: memory.executionAuthorized
          },
          not_run: {
            id: blockedMemory.entries[0].id,
            action: blockedMemory.entries[0].content.actions[0],
            check: blockedMemory.entries[0].checks[0],
            next: blockedMemory.entries[0].content.next,
            executionAuthorized: blockedMemory.executionAuthorized
          }
        },
        null,
        2
      )
    )
  } else {
    console.log(JSON.stringify(memory, null, 2))
  }
} finally {
  await client.close()
  await rm(dir, { recursive: true, force: true })
}
