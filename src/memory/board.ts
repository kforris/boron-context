import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { z } from 'zod'
import { digest, label, note, parse } from './model.js'
import { home, load, locked, save } from './store.js'

const item = z.strictObject({
  id: label,
  goal: note,
  state: z.enum(['open', 'claimed', 'hold', 'review', 'done']),
  worker: label.optional(),
  reviewer: label.optional(),
  receipt: label.optional(),
  until: z.number().int().optional(),
  lease: z.string().uuid().optional()
})
const board = z.strictObject({ project: label, items: z.array(item).max(500) })
export type BoardEvent =
  | { op: 'list' }
  | { op: 'add'; id: string; goal: string }
  | { op: 'claim'; id: string; actor: string; seconds?: number }
  | { op: 'submit'; id: string; actor: string; lease: string; receipt: string }
  | { op: 'review'; id: string; actor: string; receipt: string }
  | { op: 'hold'; id: string; actor: string; lease: string }

// One machine and one trusted user. Agent names are labels, not credentials.
// Do not automatically reassign expired work; an external effect may have happened.
export async function teamBoard(project: string, ev: BoardEvent) {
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
    const rows = () =>
      data.items.map(({ lease, ...i }) => ({
        ...i,
        state: i.state === 'claimed' && i.until! <= now ? 'hold' : i.state
      }))
    if (ev.op === 'list') return { project, items: rows(), executionAuthorized: false }
    const id = parse(label, ev.id)
    const current = data.items.find((x) => x.id === id)
    let token: string | undefined
    if (ev.op === 'add') {
      if (current) throw Error('Duplicate task')
      data.items.push({ id, state: 'open', goal: parse(note, ev.goal) })
    } else {
      if (!current) throw Error('Missing task')
      const actor = parse(label, ev.actor)
      if (ev.op === 'claim') {
        if (current.state !== 'open') throw Error('Already assigned or held')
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
          current.receipt !== ev.receipt
        )
          throw Error('Independent review of the submitted receipt required')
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
        if (ev.op === 'submit') current.receipt = parse(label, ev.receipt)
      } else throw Error('Unsupported event')
    }
    await save(path, parse(board, data))
    return {
      project,
      task: rows().find((i) => i.id === id),
      ...(token ? { lease: token } : {}),
      executionAuthorized: false
    }
  })
}
