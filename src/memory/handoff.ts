import { z } from 'zod'
import { context, digest, find, hash, label, parse, type State } from './model.js'

const pin = z.strictObject({ id: label, version: hash, validUntil: z.iso.datetime() })
const commitment = z.strictObject({ id: label, owner: label, due: z.iso.datetime() })
export const scope = z
  .strictObject({
    knowledge: z.array(pin).max(12),
    authorityRefs: z.array(label).max(12),
    commitments: z.array(commitment).max(24)
  })
  .refine((s) =>
    [s.knowledge.map((k) => k.id), s.authorityRefs, s.commitments.map((c) => c.id)].every(
      (a) => new Set(a).size === a.length
    )
  )

export type BoardScope = z.infer<typeof scope>
export const purpose = z.enum(['continue', 'verify'])
export type BoardPurpose = z.infer<typeof purpose>

// These are local references to reviewed records. Never copy an entire project or
// imply that holding a reference grants authority. Conflicts require a new pin.
export function projectScope(s: State, spec: BoardScope, purposeInput: BoardPurpose, now: number) {
  const view = parse(purpose, purposeInput)
  const active = new Map(context(s).entries.map((e) => [e.id, e]))
  const invalid: { id: string; reason: string }[] = []
  const knowledge = spec.knowledge.flatMap((k) => {
    const entry = active.get(k.id)
    const content = entry?.content
    if (Date.parse(k.validUntil) <= now) {
      invalid.push({ id: k.id, reason: 'expired' })
    } else if (!entry || !content || !('text' in content) || content.kind === 'question') {
      invalid.push({ id: k.id, reason: 'unavailable' })
    } else if (digest(find(s, k.id)) !== k.version) {
      invalid.push({ id: k.id, reason: 'changed' })
    } else {
      const provenance = { ...k, source: entry.source, updated: entry.updated, kind: content.kind }
      return [view === 'verify' ? provenance : { ...provenance, text: content.text }]
    }
    return []
  })
  return {
    knowledge,
    invalid,
    requiresUpdate: invalid.length > 0,
    commitments: spec.commitments.map((c) => ({ ...c, overdue: Date.parse(c.due) <= now })),
    ...(view === 'continue' ? { authorityRefs: spec.authorityRefs } : {}),
    approvalRequired: true,
    executionAuthorized: false,
    repeat: false
  }
}
