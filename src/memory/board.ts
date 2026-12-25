import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { z } from 'zod'
import { digest, hash, label, note, parse } from './model.js'
import { home, load, locked, read, save } from './store.js'
import { scope, projectScope, type BoardPurpose, type BoardScope } from './handoff.js'
import { resolution } from './reconcile.js'

const decision = z.strictObject({
  actor: label,
  revision: hash,
  result: resolution,
  receipt: label
})
const audit = decision.extend({ worker: label, at: z.iso.datetime() })

const item = z.strictObject({
  id: label,
  goal: note,
  state: z.enum(['open', 'claimed', 'hold', 'review', 'done']),
  worker: label.optional(),
  reviewer: label.optional(),
  receipt: label.optional(),
  history: z.array(audit).max(64).optional(),
  scope: scope.optional(),
  until: z.number().int().optional(),
  lease: z.string().uuid().optional()
})
const board = z.strictObject({ project: label, items: z.array(item).max(500) })
export type BoardEvent =
  | { op: 'list' }
  | { op: 'add'; id: string; goal: string; scope?: BoardScope }
  | { op: 'handoff'; id: string; purpose: BoardPurpose }
  | { op: 'refresh'; id: string; revision: string; scope: BoardScope; apply: boolean }
  | ({ op: 'reconcile'; id: string; apply: boolean } & z.infer<typeof decision>)
  | { op: 'claim'; id: string; actor: string; seconds?: number }
  | { op: 'submit'; id: string; actor: string; lease: string; receipt: string }
  | { op: 'review'; id: string; actor: string; receipt: string }
  | { op: 'hold'; id: string; actor: string; lease: string }

// One machine and one trusted user. Agent names are labels, not credentials.
// Do not automatically reassign expired work; an external effect may have happened.
export async function teamBoard(project: string, event: BoardEvent) {
  const ev = structuredClone(event)
  parse(label, project)
  const path = join(home(), 'boards', digest(project) + '.json')
  return locked(path, async () => {
    let data: z.infer<typeof board>
    try {
      data = parse(board, await load(path))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      data = { project, items: [] }
    }
    if (data.project !== project) throw Error('Wrong board')
    const now = Date.now()
    const held = (i: z.infer<typeof item>) =>
      i.state === 'hold' || (i.state === 'claimed' && i.until! <= now)
    // Canonical field order must match the next read after an in-place transition.
    const revision = (i: z.infer<typeof item>) => digest([project, parse(item, i), held(i)])
    const row = (record: z.infer<typeof item>) => {
      const { lease, scope, ...i } = record
      return {
        ...i,
        revision: revision(record),
        state: held(record) ? 'hold' : i.state,
        ...(scope ? { scoped: true } : {})
      }
    }
    if (ev.op === 'list') return { project, items: data.items.map(row), executionAuthorized: false }
    const id = parse(label, ev.id)
    const current = data.items.find((x) => x.id === id)
    let token: string | undefined
    if (ev.op === 'add') {
      if (current) throw Error('Duplicate task')
      const record = parse(item, {
        id,
        state: 'open',
        goal: ev.goal,
        ...(ev.scope !== undefined ? { scope: ev.scope } : {})
      })
      if (
        record.scope &&
        projectScope(await read(project), record.scope, 'verify', now).requiresUpdate
      )
        throw Error('Pin current, reviewed, unexpired knowledge')
      data.items.push(record)
    } else if (ev.op === 'refresh') {
      if (!current?.scope || !['open', 'review'].includes(current.state))
        throw Error('Refresh only open or review work with a scope')
      if (revision(current) !== ev.revision) throw Error('Stale board revision')
      const next = parse(scope, ev.scope)
      if (
        digest(next.authorityRefs) !== digest(current.scope.authorityRefs) ||
        digest(next.commitments) !== digest(current.scope.commitments)
      )
        throw Error('Keep authority references and commitments intact')
      if (projectScope(await read(project), next, 'verify', now).requiresUpdate)
        throw Error('Pin current, reviewed, unexpired knowledge')
      if (ev.apply !== true)
        return {
          project,
          id,
          status: 'preview',
          knowledge: next.knowledge,
          executionAuthorized: false
        }
      current.scope = next
    } else {
      if (!current) throw Error('Missing task')
      if (ev.op === 'handoff') {
        const spec = current.scope ?? { knowledge: [], authorityRefs: [], commitments: [] }
        const view = projectScope(await read(project), spec, ev.purpose, now)
        return {
          project,
          id,
          revision: revision(current),
          purpose: ev.purpose,
          state: held(current) ? 'hold' : current.state,
          ...(ev.purpose === 'continue' ? { goal: current.goal } : {}),
          ...(current.receipt ? { receipt: current.receipt } : {}),
          ...view
        }
      }
      const actor = parse(label, ev.actor)
      if (ev.op === 'reconcile') {
        const check = parse(decision, {
          actor,
          revision: ev.revision,
          result: ev.result,
          receipt: ev.receipt
        })
        const previous = current.history?.find((h) => h.receipt === check.receipt)
        if (previous) {
          if (
            previous.actor !== actor ||
            previous.revision !== check.revision ||
            previous.result !== check.result
          )
            throw Error('Conflicting receipt')
          return { project, id, status: 'unchanged', executionAuthorized: false, repeat: false }
        }
        if (!held(current) || !current.worker || current.worker === actor)
          throw Error('Held work and independent verification required')
        if (revision(current) !== check.revision) throw Error('Stale board revision')
        const next = check.result === 'succeeded' ? 'review' : 'open'
        if (ev.apply !== true)
          return { project, id, status: 'preview', next, executionAuthorized: false, repeat: false }
        current.history ??= []
        current.history.push({
          ...check,
          worker: current.worker,
          at: new Date(now).toISOString()
        })
        delete current.lease
        delete current.until
        current.state = next
        if (next === 'review') current.receipt = check.receipt
        else delete current.worker
      } else if (ev.op === 'claim') {
        if (current.state !== 'open') throw Error('Already assigned or held')
        if (
          current.scope &&
          projectScope(await read(project), current.scope, 'verify', now).requiresUpdate
        )
          throw Error('Refresh knowledge before claiming')
        const seconds = parse(z.number().int().min(10).max(3600), ev.seconds ?? 300)
        token = randomUUID()
        Object.assign(current, {
          state: 'claimed',
          worker: actor,
          lease: token,
          until: now + seconds * 1000
        })
      } else if (ev.op === 'review') {
        if (
          current.state !== 'review' ||
          current.worker === actor ||
          current.history?.some((h) => h.receipt === current.receipt && h.actor === actor) ||
          current.receipt !== ev.receipt
        )
          throw Error('Independent review of the submitted receipt required')
        if (
          current.scope &&
          projectScope(await read(project), current.scope, 'verify', now).requiresUpdate
        )
          throw Error('Refresh knowledge before review')
        current.reviewer = actor
        current.state = 'done'
      } else if (ev.op === 'submit' || ev.op === 'hold') {
        if (
          current.state !== 'claimed' ||
          current.worker !== actor ||
          current.lease !== ev.lease ||
          !current.until ||
          current.until <= now
        )
          throw Error('Stale or invalid lease')
        delete current.lease
        delete current.until
        current.state = ev.op === 'hold' ? 'hold' : 'review'
        if (ev.op === 'submit') {
          if (current.history?.some((h) => h.receipt === ev.receipt)) throw Error('Reused receipt')
          current.receipt = parse(label, ev.receipt)
        }
      } else throw Error('Unsupported event')
    }
    await save(path, parse(board, data))
    return {
      project,
      task: row(data.items.find((i) => i.id === id)!),
      ...(ev.op === 'reconcile' ? { status: 'recorded', repeat: false } : {}),
      ...(token ? { lease: token } : {}),
      executionAuthorized: false
    }
  })
}
