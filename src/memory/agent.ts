import { realpath, lstat } from 'node:fs/promises'
import { relative, isAbsolute, join, sep, resolve } from 'node:path'
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'
import { receiptView } from './reconcile.js'
import { purpose } from './handoff.js'
import { route, localEncoder } from './intent.js'
import { context, label, note, taskSchema, write } from './model.js'
import { mutate, read, save, home } from './store.js'

function result(value: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(value) }] }
}
export function memoryServer(project: string, root = home()) {
  const server = new McpServer({ name: 'boron-project-memory', version: '0.10.0-beta.1' })
  server.registerTool(
    'memory_resume',
    {
      description:
        'Read owner-reviewed historical project records. No execution authority. Never retry a side effect without reconciliation and new approval.',
      inputSchema: {
        id: label.optional(),
        purpose: purpose.optional().describe('Use verify with one task id for receipts only.'),
        offset: z.number().int().nonnegative().optional(),
        compact: z
          .boolean()
          .optional()
          .describe(
            'Group consecutive successful reads of the same receipt and include checks inline.'
          )
      },
      annotations: { readOnlyHint: true, openWorldHint: false }
    },
    async ({ id, purpose, offset = 0, compact = false }) => {
      const state = await read(project, root)
      if (purpose === 'verify') {
        if (!id) throw Error('Choose one task to verify')
        return result(receiptView(state, id))
      }
      const c = context(state, id, compact)
      return result({
        ...c,
        total: c.entries.length,
        entries: c.entries.slice(offset, offset + 10)
      })
    }
  )
  server.registerTool(
    'memory_checkpoint',
    {
      description:
        'Stage a new private task checkpoint for owner review. Use unique checkpoint IDs. Supply only redacted summaries and opaque receipt references.',
      inputSchema: { id: label, task: taskSchema },
      annotations: { destructiveHint: false, openWorldHint: false }
    },
    async ({ id, task }) =>
      mutate(
        project,
        (s) => {
          if (s.data.entries.some((e) => e.id === id)) throw new Error('Choose a new checkpoint id')
          write(s, id, task, 'agent')
          return result({ id, reviewRequired: true, executionAuthorized: false })
        },
        root
      )
  )
  server.registerTool(
    'memory_intent',
    {
      description:
        'Suggest relevant reviewed IDs within this project. Holds on uncertainty. No permission to take action.',
      inputSchema: { query: note },
      annotations: { readOnlyHint: true, openWorldHint: false }
    },
    async ({ query }) =>
      result(
        await route(
          await read(project, root),
          query,
          process.env.BORON_MEMORY_ENCODER
            ? localEncoder(process.env.BORON_MEMORY_ENCODER)
            : undefined
        )
      )
  )
  return server
}
export async function serveMemory(project: string, workspace: string) {
  const rel = relative(await realpath(workspace), await realpath(process.cwd()))
  if (isAbsolute(rel) || rel === '..' || rel.startsWith('..' + sep))
    throw new Error('Outside configured workspace')
  await memoryServer(project).connect(new StdioServerTransport())
}
export async function install(project: string, workspace: string, v2: boolean, apply: boolean) {
  const dir = await realpath(workspace)
  const command = [
    process.execPath,
    resolve(process.argv[1]!),
    'memory',
    'mcp',
    '--project',
    project,
    '--root',
    dir
  ]
  const servers = { boron_memory: { type: 'local', command } }
  const config = { mcp: v2 ? { servers } : servers }
  if (!apply) return config
  for (const path of [join(dir, 'opencode.jsonc'), join(dir, 'opencode.json')]) {
    try {
      await lstat(path)
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') continue
      throw err
    }
    throw new Error('Existing OpenCode config. Merge the preview manually.')
  }
  const path = join(dir, 'opencode.json')
  await save(path, config, true)
  return { installed: path }
}
