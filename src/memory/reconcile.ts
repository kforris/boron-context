import { z } from 'zod'
import { digest, find, hash, label, parse, write, type State } from './model.js'
import { mutate } from './store.js'

export const resolution = z.enum(['succeeded', 'not_run'])
const input = z.strictObject({
  id: label,
  action: label,
  revision: hash,
  receipt: label,
  result: resolution,
  apply: z.boolean().default(false)
})
export type TaskResolution = z.input<typeof input>

function reviewedTask(s: State, id: string) {
  const entry = find(s, id)
  if (entry.content.kind !== 'task' || !s.reviewed.includes(digest(entry)))
    throw Error('Reviewed task required')
  return entry.content
}

// A verifier needs action identifiers and outcomes, never the task's narrative.
export function receiptView(s: State, id: string) {
  const task = reviewedTask(s, id)
  return {
    project: s.data.project,
    id,
    actions: task.actions.map((a) => ({ ...a, repeat: false })),
    unresolved: task.actions.filter((a) => a.result === 'unknown').map((a) => a.id),
    executionAuthorized: false,
    repeat: false
  }
}

// Only the trusted host can check an external log. There is deliberately no MCP write tool
// for attesting a receipt, and no pending operation is executed here.
export async function reconcileTask(project: string, request: TaskResolution) {
  const req = parse(input, request)
  return mutate(project, (s) => {
    const task = reviewedTask(s, req.id)
    const action = task.actions.find((a) => a.id === req.action)
    if (!action) throw Error('Unknown action')
    const same = action.result === req.result && action.receipt === req.receipt
    if (!same) {
      if (req.revision !== digest(s)) throw Error('Stale inspector')
      if (action.result !== 'unknown') throw Error('Conflicting action outcome')
      if (task.actions.some((a) => a.receipt === req.receipt))
        throw Error('Use a distinct action receipt')
      if (req.apply) {
        const actions = task.actions.map((a) =>
          a === action ? { ...a, result: req.result, receipt: req.receipt } : a
        )
        // Owner attestation creates a new reviewed, unshared revision with a lineage link.
        write(s, req.id, { ...task, actions }, 'owner', true)
      }
    }
    return {
      project,
      id: req.id,
      revision: digest(s),
      action: req.action,
      receipt: req.receipt,
      result: req.result,
      status: same ? 'unchanged' : req.apply ? 'recorded' : 'preview',
      unresolved: receiptView(s, req.id).unresolved,
      executionAuthorized: false,
      repeat: false
    }
  })
}
