import { parseArgs } from 'node:util'
import { open, realpath } from 'node:fs/promises'
import { resolve } from 'node:path'
import { teamBoard } from './board.js'
import { scope, purpose } from './handoff.js'
import { receiptView, reconcileTask, resolution } from './reconcile.js'
import { renderReview } from './view.js'
import { sync } from './sync.js'
import { learn, route, localEncoder } from './intent.js'
import { createPool, loadDatabaseConfig } from '../db/pool.js'
import { capture } from './adapter.js'
import { install, serveMemory } from './agent.js'
import {
  accept,
  bundleSchema,
  contentSchema,
  context,
  digest,
  find,
  inspect,
  label,
  note,
  outbound,
  parse,
  plan,
  review,
  withdraw,
  write
} from './model.js'
import { load, mutate, read, save } from './store.js'

export async function memory(args: string[]) {
  const { values: v, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      project: { type: 'string' },
      query: { type: 'string' },
      remote: { type: 'string' },
      id: { type: 'string' },
      source: { type: 'string' },
      file: { type: 'string' },
      revision: { type: 'string' },
      select: { type: 'string' },
      winner: { type: 'string' },
      root: { type: 'string' },
      client: { type: 'string' },
      actor: { type: 'string' },
      goal: { type: 'string' },
      receipt: { type: 'string' },
      action: { type: 'string' },
      purpose: { type: 'string' },
      result: { type: 'string' },
      lease: { type: 'string' },
      apply: { type: 'boolean' },
      compact: { type: 'boolean' },
      legacy: { type: 'boolean' }
    }
  })
  const [op] = positionals
  if (!op || op === 'help')
    return 'memory <client|view|board|inspect|add|edit|capture|delete|review|withdraw|share|resume|reconcile|preview|export|import|opencode|mcp|intent|feedback|pull|push> --project KEY (see docs/memory-cli.md)'
  if (positionals.length !== 1 && !(op === 'board' && positionals.length === 2))
    throw new Error('Choose one operation')
  const project = parse(label, v.project)
  const id = () => parse(label, v.id)
  const ids = v.select?.split(',').map((k) => parse(label, k))
  function required(key: 'file' | 'root' | 'revision') {
    if (!v[key]) throw new Error('Missing --' + key)
    return v[key]
  }
  if (op === 'view') {
    const path = required('file')
    if (!path.endsWith('.html')) throw Error('Choose a new .html file')
    const html = renderReview(await read(project))
    const output = await open(path, 'wx', 0o600)
    try {
      await output.writeFile(html)
    } finally {
      await output.close()
    }
    return { path, private: true, executionAuthorized: false }
  }
  if (op === 'client') {
    const dir = await realpath(required('root'))
    const args = [resolve(process.argv[1]!), 'memory', 'mcp', '--project', project, '--root', dir]
    if (v.client === 'claude')
      return { mcpServers: { boron_memory: { type: 'stdio', command: process.execPath, args } } }
    if (v.client === 'codex')
      return { mcp_servers: { boron_memory: { command: process.execPath, args, cwd: dir } } }
    if (v.client === 'opencode') return install(project, dir, !v.legacy, false)
    throw Error('Choose claude, codex or opencode')
  }
  const attestation = () => ({
    id: id(),
    revision: required('revision'),
    receipt: parse(label, v.receipt),
    result: parse(resolution, v.result),
    apply: v.apply === true
  })
  if (op === 'reconcile')
    return reconcileTask(project, { ...attestation(), action: parse(label, v.action) })
  if (op === 'board') {
    const action = positionals[1] ?? 'list'
    if (action === 'list') return teamBoard(project, { op: 'list' })
    if (action === 'add')
      return teamBoard(project, {
        op: action,
        id: id(),
        goal: parse(note, v.goal),
        ...(v.file !== undefined ? { scope: parse(scope, await load(required('file'))) } : {})
      })
    if (action === 'handoff')
      return teamBoard(project, { op: action, id: id(), purpose: parse(purpose, v.purpose) })
    if (action === 'refresh')
      return teamBoard(project, {
        op: action,
        id: id(),
        scope: parse(scope, await load(required('file'))),
        revision: required('revision'),
        apply: v.apply === true
      })
    const actor = parse(label, v.actor)
    if (action === 'reconcile') return teamBoard(project, { op: action, actor, ...attestation() })
    if (action === 'claim') return teamBoard(project, { op: action, id: id(), actor })
    if (action === 'review')
      return teamBoard(project, { op: action, id: id(), actor, receipt: parse(label, v.receipt) })
    if (action === 'hold')
      return teamBoard(project, { op: action, id: id(), actor, lease: v.lease ?? '' })
    if (action === 'submit')
      return teamBoard(project, {
        op: action,
        id: id(),
        actor,
        lease: v.lease ?? '',
        receipt: parse(label, v.receipt)
      })
    throw Error('Choose add, list, claim, submit, hold, reconcile, handoff, refresh or review')
  }
  if (op === 'push' || op === 'pull') {
    if (!v.remote) throw new Error('Missing --remote')
    return sync(project, {
      mode: op,
      remote: v.remote,
      select: ids,
      revision: v.revision,
      winner: v.winner,
      apply: v.apply
    })
  }
  if (op === 'mcp') return serveMemory(project, required('root'))
  if (op === 'opencode') return install(project, required('root'), !v.legacy, !!v.apply)
  if (op === 'intent')
    return route(
      await read(project),
      v.query ?? '',
      process.env.BORON_MEMORY_ENCODER ? localEncoder(process.env.BORON_MEMORY_ENCODER) : undefined
    )
  if (op === 'feedback')
    return mutate(project, async (s) => {
      if (required('revision') !== digest(s)) throw new Error('Stale inspector')
      const id = learn(s, await load(required('file')))
      return { id, ...inspect(s) }
    })
  if (op === 'inspect') return inspect(await read(project))
  if (op === 'resume') {
    const mode = parse(purpose, v.purpose ?? 'continue')
    const state = await read(project)
    return mode === 'verify' ? receiptView(state, id()) : context(state, v.id, v.compact)
  }
  if (op === 'preview' || op === 'export') {
    const bundle = outbound(await read(project), ids)
    if (op === 'preview') return { revision: digest(bundle), bundle }
    if (required('revision') !== digest(bundle)) throw new Error('Stale preview')
    await save(required('file'), bundle, true)
    return { exported: bundle.entries.length }
  }
  if (op === 'import') {
    const bundle = parse(bundleSchema, await load(required('file')))
    if (!v.apply) return plan(await read(project), bundle)
    return mutate(project, (s) => {
      accept(s, bundle, required('revision'), ids ?? [], v.winner)
      return inspect(s)
    })
  }
  return mutate(project, async (s) => {
    if (op === 'add' || op === 'edit') {
      const content = parse(contentSchema, await load(required('file')))
      if (content.kind === 'deleted' || content.kind === 'lesson')
        throw new Error('Use delete or feedback')
      if (op === 'add' && s.data.entries.some((e) => e.id === id()))
        throw new Error('Already exists')
      if (op === 'edit') {
        find(s, id())
        if (required('revision') !== digest(s)) throw new Error('Stale inspector')
      }
      write(s, id(), content, v.source ?? 'owner', !v.source)
    } else if (op === 'capture') {
      const pool = createPool(loadDatabaseConfig())
      try {
        await capture(pool, s, id())
      } finally {
        await pool.end()
      }
    } else {
      if (required('revision') !== digest(s)) throw new Error('Stale inspector')
      if (op === 'delete') {
        find(s, id())
        write(s, id(), { kind: 'deleted' }, 'owner', true)
      } else if (op === 'withdraw') {
        for (const key of ids ?? [id()]) withdraw(s, key)
      } else if (op === 'review' || op === 'share') {
        for (const key of ids ?? [id()]) review(s, key, op === 'share')
      } else throw new Error('Unknown memory command')
    }
    return inspect(s)
  })
}
