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
  bundle = join(dir, 'project.json')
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
  const first = run(a, 'add', '--file', path, '--id', 'work')
  run(a, 'share', '--id', 'work', '--revision', first.revision)
  run(a, 'export', '--file', bundle, '--revision', run(a, 'preview').revision)
  await rm(a, { recursive: true })
  const imported = run(
    b,
    'import',
    '--file',
    bundle,
    '--apply',
    '--select',
    'work',
    '--revision',
    run(b, 'import', '--file', bundle).revision
  )
  assert.equal(run(b, 'resume').entries.length, 0)
  run(b, 'review', '--id', 'work', '--revision', imported.revision)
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
  assert.equal(memory.entries[0].checks[0].repeat, false)
  assert.equal(memory.executionAuthorized, false)
  console.log(JSON.stringify(memory, null, 2))
} finally {
  await client.close()
  await rm(dir, { recursive: true, force: true })
}
