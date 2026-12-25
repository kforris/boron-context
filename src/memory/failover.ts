import { digest, label, parse } from './model.js'
import { read } from './store.js'
import { context } from './model.js'

export type ProviderEvent =
  | { type: 'text'; delta: string }
  | { type: 'end' }
  | { type: 'error'; status: number; retryAfterMs?: number; scope?: 'provider' | 'model' }
  | { type: 'tool' | 'refusal' }

export interface TextProvider {
  provider: string
  model: string
  cost: 'free' | 'paid'
  location: 'local' | 'remote'
  // Text generation only. Never attach an executor or model-managed session.
  generate(input: {
    signal: AbortSignal
    prefix: string
    memory: ReturnType<typeof context>
    prompt: string
  }): AsyncIterable<ProviderEvent>
}
export interface Handoff {
  project: string
  task: string
  turn: string
  prompt: string
  remote: boolean
  canResume: () => Promise<boolean>
  signal?: AbortSignal
  timeoutMs?: number
}
type Outcome = { state: 'complete' | 'hold' | 'unavailable'; text: string; attempts: string[] }
const retry = new Set([408, 429, 500, 502, 503, 504, 529])

function append(prefix: string, next: string) {
  if (!prefix || next.startsWith(prefix)) return next
  // Limit short overlaps to list separators so repeated words survive.
  for (let i = Math.min(512, prefix.length, next.length); i >= 2; i--) {
    if (prefix.endsWith(next.slice(0, i)) && (i >= 5 || /[、，,;；]$/.test(next.slice(0, i))))
      return prefix + next.slice(i)
  }
  return prefix + next
}
async function bounded<T>(work: Promise<T>, signal: AbortSignal) {
  signal.throwIfAborted()
  let cancel!: () => void
  try {
    return await Promise.race([
      work,
      new Promise<never>((_, reject) => {
        cancel = () => reject(signal.reason)
        signal.addEventListener('abort', cancel, { once: true })
      })
    ])
  } finally {
    signal.removeEventListener('abort', cancel)
  }
}

// Create one instance per trusted caller/account. The host owns authentication,
// provider costs, prompt policy, file checks and persistence of completed results.
export function createDispatcher(providers: readonly TextProvider[]) {
  const pool = providers.map((p) => ({
    ...p,
    provider: parse(label, p.provider),
    model: parse(label, p.model),
    generate: p.generate.bind(p)
  }))
  const cooldown = new Map<string, number>()
  const active = new Map<string, Promise<Outcome>>()
  async function run(h: Handoff): Promise<Outcome> {
    const attempts: string[] = []
    const result = (state: Outcome['state'], text = ''): Outcome => ({ state, text, attempts })
    const snapshot = async () => context(await read(h.project), h.task, true)
    const initial = await snapshot()
    const task = initial.entries[0]?.content
    if (!task || task.kind !== 'task' || task.actions.some((a) => a.result === 'unknown'))
      return result('hold')
    const valid = async () =>
      !h.signal?.aborted &&
      (await h.canResume()) &&
      digest(await snapshot()) === digest(initial) &&
      !h.signal?.aborted
    let prefix = ''
    for (const p of pool) {
      const key = p.provider + '/' + p.model
      if (
        p.cost !== 'free' ||
        !(p.location === 'local' || (p.location === 'remote' && h.remote === true)) ||
        attempts.includes(key)
      )
        continue
      if (Math.max(cooldown.get(p.provider) ?? 0, cooldown.get(key) ?? 0) > Date.now()) continue
      if (!(await valid())) return result('hold')
      const limit = AbortSignal.timeout(h.timeoutMs ?? 15000)
      const stop = new AbortController()
      const signal = AbortSignal.any([limit, stop.signal, ...(h.signal ? [h.signal] : [])])
      attempts.push(key)
      let text = ''
      try {
        const stream = p
          .generate({ signal, prefix, prompt: h.prompt, memory: structuredClone(initial) })
          [Symbol.asyncIterator]()
        for (let i = 0; i < 16384; i++) {
          const event = await bounded(stream.next(), signal)
          if (event.done) break
          const row = event.value
          if (row.type === 'text') {
            if (typeof row.delta !== 'string' || text.length + row.delta.length > 64000)
              return result('hold')
            text += row.delta
          } else if (row.type === 'end') {
            if (!text.trim()) break
            return (await valid()) ? result('complete', append(prefix, text)) : result('hold')
          } else if (row.type === 'error' && retry.has(row.status)) {
            const ms = Number.isFinite(row.retryAfterMs)
              ? Math.max(1000, Math.min(row.retryAfterMs!, 604800000))
              : 30000
            cooldown.set(
              row.status === 429 && row.scope === 'provider' ? p.provider : key,
              Date.now() + ms
            )
            break
          } else return result('hold')
        }
      } catch (e) {
        if (
          h.signal?.aborted ||
          (!limit.aborted &&
            !['ECONNRESET', 'ETIMEDOUT', 'EAI_AGAIN'].includes(
              (e as NodeJS.ErrnoException)?.code || ''
            ))
        )
          return result('hold')
      } finally {
        stop.abort()
      }
      prefix = append(prefix, text)
      if (prefix.length > 12000) return result('hold')
    }
    return result('unavailable')
  }
  return (h: Handoff): Promise<Outcome> => {
    const key = digest([
      parse(label, h.project),
      parse(label, h.task),
      parse(label, h.turn),
      h.prompt,
      h.remote
    ])
    const other = active.get(key)
    if (other) return other
    const pending = run({ ...h })
      .catch(() => ({ state: 'hold' as const, attempts: [], text: '' }))
      .finally(() => active.delete(key))
    active.set(key, pending)
    return pending
  }
}
