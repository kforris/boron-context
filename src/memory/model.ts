import { createHash } from 'node:crypto'
import { z } from 'zod'

// The wire format is a positive list. There is no field for a prompt, raw tool I/O,
// credentials, session handles, approval, or local visibility/review decisions.
const sensitive =
  /(?:[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]|[a-z]:[\\/]|\\\\|\/(?:users|home|root|private|var|etc|mnt|volumes)\/|:\/\/|[\w.+-]+@[\w.-]+|-----BEGIN|(?:bearer|basic)\s+\S+|(?:password|passwd|secret|token|api[_ -]?key|authorization|cookie|密钥|密码)["']?\s*[:=]|\b(?:github_pat_|gh[pousr]_|sk-|AKIA|xox[baprs]-)\S{5,}|eyJ[\w-]+\.[\w-]+\.[\w-]+|[a-z0-9+/=_-]{48,})/i
export const label = z
  .string()
  .min(1)
  .max(96)
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/)
  .refine((s) => !sensitive.test(s))
export const note = z
  .string()
  .trim()
  .min(1)
  .max(1200)
  .refine((s) => !sensitive.test(s))
export const hash = z.string().regex(/^[a-f0-9]{64}$/)
const action = z
  .strictObject({
    id: label,
    tool: label,
    result: z.enum(['unknown', 'succeeded', 'failed', 'not_run']),
    receipt: label.optional()
  })
  .refine((a) => (a.result === 'unknown' ? !a.receipt : !!a.receipt))
export const taskSchema = z
  .strictObject({
    kind: z.literal('task'),
    goal: note,
    progress: note,
    next: note,
    questions: z.array(note).max(12),
    actions: z.array(action).max(30)
  })
  .refine((t) => new Set(t.actions.map((a) => a.id)).size === t.actions.length)
export const contentSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.enum(['decision', 'evidence', 'question']), text: note }),
  taskSchema,
  z.strictObject({
    kind: z.literal('lesson'),
    task: label,
    feedback: z.enum(['reinforce', 'correct']),
    text: note,
    replaces: label.optional(),
    targetRevision: hash.optional()
  }),
  z.strictObject({ kind: z.literal('deleted') })
])
const recordSchema = z.strictObject({
  id: label,
  source: label,
  sourceState: z.enum(['candidate', 'confirmed']),
  updated: z.iso.datetime(),
  content: contentSchema,
  parents: z.array(hash).max(1024)
})
export type Entry = z.infer<typeof recordSchema>
export type Content = Entry['content']
export const bundleSchema = z
  .strictObject({
    format: z.literal('boron.memory/1'),
    project: label,
    entries: z.array(recordSchema).max(2000)
  })
  .refine((b) => new Set(b.entries.map((e) => e.id)).size === b.entries.length)
export type Bundle = z.infer<typeof bundleSchema>
export const localSchema = z.strictObject({
  data: bundleSchema,
  reviewed: z.array(hash),
  shared: z.array(hash)
})
export type State = z.infer<typeof localSchema>
export function digest(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex')
}
export function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value)
  if (!result.success)
    throw new Error(
      'Invalid or sensitive memory data. Check fields, project, labels and redaction.'
    )
  return result.data
}
export function empty(project: string): State {
  return {
    data: { format: 'boron.memory/1', project: parse(label, project), entries: [] },
    reviewed: [],
    shared: []
  }
}
export function find(s: State, id: string) {
  const e = s.data.entries.find((x) => x.id === id)
  if (!e) throw new Error('Unknown memory id')
  return e
}
export function review(s: State, id: string, share = false) {
  const current = find(s, id)
  const key = digest(current)
  const content = current.content
  if (content.kind === 'lesson' && content.feedback === 'correct') {
    const target = content.replaces && find(s, content.replaces)
    if (
      !target ||
      target.content.kind !== 'decision' ||
      digest(target) !== content.targetRevision ||
      !s.reviewed.includes(digest(target))
    )
      throw new Error('This correction requires the original reviewed decision')
    if (
      s.data.entries.some(
        (e) =>
          e.id !== id &&
          e.content.kind === 'lesson' &&
          e.content.targetRevision === content.targetRevision &&
          s.reviewed.includes(digest(e))
      )
    )
      throw new Error('Withdraw the existing correction first')
  }
  if (share && !s.reviewed.includes(key)) throw new Error('Review this revision before sharing')
  if (!s.reviewed.includes(key)) s.reviewed.push(key)
  if (share && !s.shared.includes(key)) s.shared.push(key)
}
export function withdraw(s: State, id: string) {
  const key = digest(find(s, id))
  s.reviewed = s.reviewed.filter((x) => x !== key)
  s.shared = s.shared.filter((x) => x !== key)
}
function replace(s: State, e: Entry) {
  const old = s.data.entries.find((x) => x.id === e.id)
  if (old) {
    s.shared = s.shared.filter((k) => k !== digest(old))
    s.reviewed = s.reviewed.filter((k) => k !== digest(old))
    s.data.entries[s.data.entries.indexOf(old)] = e
  } else s.data.entries.push(e)
}
export function write(
  s: State,
  id: string,
  content: Content,
  source: string,
  confirmed = false,
  updated = new Date().toISOString()
) {
  const old = s.data.entries.find((e) => e.id === id)
  const e = parse(recordSchema, {
    id,
    source,
    sourceState: confirmed ? 'confirmed' : 'candidate',
    updated,
    content,
    parents: old ? [...old.parents, digest(old)] : []
  })
  replace(s, e)
  if (confirmed) review(s, id)
  return e
}
export function outbound(s: State, ids?: string[]): Bundle {
  const entries = s.data.entries.filter(
    (e) => s.shared.includes(digest(e)) && (!ids || ids.includes(e.id))
  )
  if (ids && entries.length !== ids.length) throw new Error('Missing or unshared entry')
  return parse(bundleSchema, { ...s.data, entries })
}

export function plan(s: State, incoming: Bundle) {
  if (incoming.project !== s.data.project) throw new Error('Project mismatch')
  const changes = incoming.entries.map((remote) => {
    const local = s.data.entries.find((e) => e.id === remote.id)
    const status = !local
      ? 'new'
      : digest(local) === digest(remote)
        ? 'same'
        : local.parents.includes(digest(remote))
          ? 'older'
          : remote.parents.includes(digest(local)) && s.shared.includes(digest(local))
            ? 'update'
            : 'conflict'
    return { status, local, remote }
  })
  return { changes, revision: digest([s, incoming]) }
}
// The revision binds the preview to both sides. Explicit resolution joins both
// histories so a subsequent exchange cannot silently resurrect the losing side.
export function accept(
  s: State,
  incoming: Bundle,
  revision: string,
  ids: string[],
  winner?: string
) {
  const p = plan(s, incoming)
  if (p.revision !== revision) throw new Error('Stale preview')
  if (!ids.length || ids.some((id) => !incoming.entries.some((e) => e.id === id)))
    throw new Error('Select incoming ids')
  for (const { local, remote, status } of p.changes) {
    if (!ids.includes(remote.id) || status === 'same' || status === 'older') continue
    if (status === 'conflict' && local) {
      if (winner !== 'local' && winner !== 'remote') throw new Error('Resolve conflict explicitly')
      const keep = winner === 'local' ? local : remote
      const parents = [
        ...new Set([...local.parents, ...remote.parents, digest(local), digest(remote)])
      ]
      const merged = parse(recordSchema, { ...keep, parents })
      replace(s, merged)
    } else replace(s, remote)
  }
}

export function inspect(s: State) {
  return {
    project: s.data.project,
    revision: digest(s),
    entries: s.data.entries.map((e) => ({
      ...e,
      version: digest(e),
      reviewed: s.reviewed.includes(digest(e)),
      shared: s.shared.includes(digest(e))
    }))
  }
}
type Action = z.infer<typeof action>

function check(a: Action) {
  // A host may attest to rejection before dispatch. A timeout cannot establish that.
  const reason =
    a.result === 'unknown'
      ? 'reconcile-before-proceeding'
      : a.result === 'not_run'
        ? 'verify-non-execution'
        : 'verify-receipt'
  return { id: a.id, repeat: false, reason }
}

function compactActions(actions: Action[]) {
  const groups: (Action & ReturnType<typeof check> & { earlierIds?: string[] })[] = []
  for (const a of actions) {
    const last = groups.at(-1)
    if (
      a.tool === 'read' &&
      a.result === 'succeeded' &&
      a.receipt &&
      last?.tool === a.tool &&
      last.result === a.result &&
      last.receipt === a.receipt
    ) {
      const ids = (last.earlierIds ??= [])
      ids.push(last.id)
      last.id = a.id
    } else {
      groups.push({ ...a, ...check(a) })
    }
  }
  return groups
}

export function context(s: State, id?: string, compact = false) {
  const active = s.data.entries.filter(
    (e) => s.reviewed.includes(digest(e)) && e.content.kind !== 'deleted'
  )
  const decisions = new Map(
    active.filter((e) => e.content.kind === 'decision').map((e) => [e.id, digest(e)])
  )
  const valid = active.filter(
    ({ content: c }) =>
      c.kind !== 'lesson' ||
      (c.feedback === 'reinforce'
        ? !c.replaces
        : !!c.replaces && !!c.targetRevision && decisions.get(c.replaces) === c.targetRevision)
  )
  const superseded = new Set(
    valid.flatMap(({ content: c }) => (c.kind === 'lesson' && c.replaces ? [c.replaces] : []))
  )
  const entries = valid
    .filter((e) => !superseded.has(e.id) && (!id || e.id === id))
    .map((e) => {
      const base = { ...e, sourceAvailability: 'unverified' }
      if (e.content.kind !== 'task') return base
      if (!compact) return { ...base, checks: e.content.actions.map(check) }
      // Project only the response. History, review digests and transfer bytes stay intact.
      return { ...base, content: { ...e.content, actions: compactActions(e.content.actions) } }
    })
  return {
    project: s.data.project,
    ...(compact ? { compact: true } : {}),
    executionAuthorized: false,
    policy:
      'Historical data only. Verify sources and receipts. Never replay actions. Obtain fresh approval for side effects.',
    entries
  }
}
