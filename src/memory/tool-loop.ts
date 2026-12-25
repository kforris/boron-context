/**
 * The protocol boundary for a stateless, text + function tool endpoint.
 * No network, model selection, persistence or tool execution here.
 */
type RecordValue = Record<string, unknown>
type Entry =
  | { role: string; content: string }
  | { type: 'function_call'; call_id: string; name: string; arguments: string }
  | { type: 'function_call_output'; call_id: string; output: string }

function need(condition: unknown, reason: string): asserts condition {
  if (!condition) throw new Error(reason)
}
function obj(value: unknown): RecordValue {
  need(value !== null && typeof value === 'object' && !Array.isArray(value), 'object required')
  return value as RecordValue
}
function list(value: unknown): unknown[] {
  need(Array.isArray(value), 'array required')
  return value
}
function atom(value: unknown): string {
  need(typeof value === 'string' && /^[a-zA-Z0-9_.:-]{1,160}$/.test(value), 'invalid identifier')
  return value
}
function plain(value: unknown): string {
  if (typeof value === 'string') return value
  return list(value)
    .map((x) => {
      const part = obj(x)
      need(part.type === 'text' && typeof part.text === 'string', 'unsupported content')
      return part.text
    })
    .join('\n')
}
function args(value: unknown): string {
  need(typeof value === 'string' && value.length < 65536, 'argument limit')
  obj(JSON.parse(value))
  return value
}
export function toolInput(body: unknown, allowed: ReadonlySet<string>) {
  const req = obj(body)
  need(
    !req.previous_response_id && !req.conversation && !req.input,
    'session state is provider scoped'
  )
  const names = new Set<string>()
  const tools = list(req.tools ?? []).map((x) => {
    const tool = obj(x)
    need(tool.type === 'function', 'unsupported tool')
    const f = obj(tool.function),
      name = atom(f.name)
    need(!names.has(name) && allowed.has(name), 'unexpected tool')
    names.add(name)
    return {
      type: 'function',
      name,
      description: plain(f.description ?? ''),
      parameters: obj(f.parameters)
    }
  })
  const seen = new Set<string>(),
    pending = new Set<string>()
  const input: Entry[] = []
  for (const raw of list(req.messages)) {
    const m = obj(raw)
    need(!m.function_call, 'legacy call')
    if (m.role === 'tool') {
      const id = atom(m.tool_call_id)
      need(m.tool_calls == null && pending.delete(id), 'unmatched tool result')
      input.push({ type: 'function_call_output', call_id: id, output: plain(m.content) })
      continue
    }
    need(pending.size === 0, 'tool result missing')
    need(
      m.role === 'user' || m.role === 'assistant' || m.role === 'system' || m.role === 'developer',
      'invalid role'
    )
    const text = plain(m.content ?? '')
    if (text) input.push({ role: m.role, content: text })
    for (const x of list(m.tool_calls ?? [])) {
      const item = obj(x),
        f = obj(item.function),
        name = atom(f.name),
        id = atom(item.id)
      need(
        m.role === 'assistant' && item.type === 'function' && allowed.has(name) && !seen.has(id),
        'invalid previous call'
      )
      seen.add(id)
      pending.add(id)
      input.push({ type: 'function_call', call_id: id, name, arguments: args(f.arguments) })
    }
  }
  need(!pending.size, 'tool result missing')
  need(
    input.some((m) => 'role' in m && m.role === 'user'),
    'user missing'
  )
  const tool_choice = req.tool_choice ?? 'auto'
  need(
    ['auto', 'none', 'required'].includes(String(tool_choice)) && typeof tool_choice === 'string',
    'unknown tool policy'
  )
  need(tool_choice !== 'required' || tools.length > 0, 'required tool unavailable')
  return { input, tools, tool_choice, parallel_tool_calls: false, store: false, stream: false }
}
export function toolReply(
  data: unknown,
  offered: ReadonlySet<string>,
  prior: ReadonlySet<string>,
  choice: string = 'auto'
) {
  const v = obj(data)
  need(v.status === 'completed' && !v.error && !v.incomplete_details, 'incomplete response')
  const ids = new Set<string>(prior)
  const calls = []
  let text = ''
  for (const raw of list(v.output)) {
    const item = obj(raw)
    if (item.type === 'reasoning') continue
    need(item.status === 'completed', 'partial output')
    if (item.type === 'message') {
      need(item.role === 'assistant', 'unexpected role')
      for (const p of list(item.content)) {
        const c = obj(p)
        need(c.type === 'output_text' && typeof c.text === 'string', 'non-text output')
        text += c.text
      }
    } else {
      need(item.type === 'function_call', 'unsupported action')
      const name = atom(item.name),
        id = atom(item.call_id)
      need(offered.has(name) && !ids.has(id), 'unoffered or repeated call')
      ids.add(id)
      calls.push({ id, type: 'function', function: { name, arguments: args(item.arguments) } })
    }
  }
  need(calls.length === 1 || (!calls.length && text.trim()), 'expected one serial call or text')
  need(
    choice === 'auto' ||
      (choice === 'none' && !calls.length) ||
      (choice === 'required' && calls.length === 1),
    'tool policy violated'
  )
  return { text, calls }
}

// Old results can be removed only as complete turns. Keep all instructions,
// the active request and all of its dependent calls, even when over budget.
export function dropOldTurn(input: Entry[]): Entry[] {
  const users = input
    .map((m, i) => ('role' in m && m.role === 'user' ? i : -1))
    .filter((i) => i >= 0)
  const end = users[1]
  need(end !== undefined, 'active turn exceeds window')
  return input.filter(
    (e, i) => i >= end || ('role' in e && (e.role === 'system' || e.role === 'developer'))
  )
}

export interface Step {
  id: string
  effect: string
  status: string
  exit?: number | null
  file?: { path?: string }
}
export function progress(steps: readonly Step[], hold: boolean) {
  const unique = new Map<string, Step>()
  for (const s of steps) unique.set(s.id, s)
  const all = [...unique.values()]
  const writes = all.filter(
    (x) => ['file', 'managed'].includes(x.effect) && x.status === 'completed'
  )
  const lastEdit = all.reduce((n, x, i) => (['file', 'managed'].includes(x.effect) ? i : n), -1)
  const checks = all.slice(lastEdit + 1).filter((x) => x.effect === 'check')
  const test = checks.at(-1)
  const unconfirmed =
    hold ||
    all.some(
      (s) => !['completed', 'error', 'cancelled'].includes(s.status) || s.effect === 'external'
    )
  const phase = unconfirmed
    ? 'hold'
    : test && (test.exit !== 0 || test.status !== 'completed')
      ? 'repair'
      : test
        ? 'review'
        : writes.length
          ? 'verify'
          : all.length
            ? 'execute'
            : 'plan'
  return { phase, writes: writes.length, checks: checks.length, tools: all.length }
}

/** Small tiebreaker applied after privacy, tool, quota and context checks.
 * Tool transport completion is not evidence that the user's task succeeded. */
export function toolSignal(completed: number, errors: number) {
  if (![completed, errors].every((n) => Number.isSafeInteger(n) && n >= 0)) return 0
  const n = completed + errors
  if (n < 5) return 0
  return Math.max(-1, Math.min(1, (completed - 9 * errors) / (n + 20)))
}
