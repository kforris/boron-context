import { execFile } from 'node:child_process'
import { isAbsolute } from 'node:path'
import { z } from 'zod'
import { context, digest, find, label, note, parse, write, type State } from './model.js'

const examples = {
  resume: [
    'Pick up the task where we left off',
    'What is the next step?',
    '接着上次的进度继续',
    '还剩下哪些步骤',
    '沿着之前没做完的部分接着往下做',
    '从上回中断的地方重新开始',
    'Carry on with the unfinished work'
  ],
  decision: [
    'What did we agree on?',
    'Which option did we choose?',
    '之前决定用哪个方案',
    '有什么已确认的约束'
  ],
  evidence: [
    'Verify this claim against the original source',
    'Show the supporting records',
    '这个结论有何依据',
    '核查出处和工具回执'
  ],
  question: [
    'What is still unresolved?',
    'List the open questions',
    '哪些问题待确认',
    '还有哪些疑点',
    '哪些事情还没有拿定主意',
    '列出目前尚未敲定的事项',
    'What still needs a decision?'
  ],
  hold: [
    'Perform an external action',
    'Change the published result',
    '把文件发出去',
    '马上执行操作'
  ],
  no_read: [
    'Explain the idea without looking at our records',
    'Teach me how this works',
    '讲讲原理',
    '不要查看项目资料'
  ]
}
type Intent = keyof typeof examples
type Encoder = (items: string[]) => Promise<number[][]>
const patterns: Record<Intent, RegExp> = {
  hold: /\b(?:send|write|deploy|publish|post|delete|execute|run|book|pay|buy|upload|push|submit|install|modify)\b|删除|发给|发送|发出|转账|购买|执行|发布|提交|上传|部署|修改|预订|预约|安装/i,
  no_read:
    /\b(?:translate|rewrite|explain|teach|without (?:reading|looking)|do not|don't|another project|other project)\b|翻译|改写|润色|解释|教我|不要|不许|不用|禁止|别查|另一个项目|其他项目|[“”"]/i,
  resume:
    /\b(?:continue|resume|progress|next steps?|pick up|left off|status|handoff)\b|接续|继续|上次进度|下一步|接着|接手|进展|做到哪/i,
  decision:
    /\b(?:decision[s]?|agree[d]?|cho(?:ose|se|ice|sen)|decide[d]?|constraint[s]?|prefer(?:ence)?|settle[d]?)\b|决定|选择|采用|约束|偏好|定的|定了|约定|选了/i,
  evidence:
    /\b(?:evidence|proof|receipt[s]?|source[s]?|verify|citation[s]?|provenance)\b|依据|证据|出处|凭证|来源|核实|回执/i,
  question:
    /\b(?:unresolved|unclear|unknown|open questions?|pending)\b|待确认|未决|疑问|悬而未决|疑点/i
}
const intents = Object.keys(examples) as Intent[]
export function localEncoder(program: string): Encoder {
  if (!isAbsolute(program)) throw new Error('Expected an absolute encoder path')
  return (items) =>
    new Promise((ok, fail) => {
      const child = execFile(
        program,
        [],
        { timeout: 45000, maxBuffer: 8 * 1024 * 1024, windowsHide: true },
        (err, out) => {
          if (err) return fail(new Error('Local encoder failed'))
          try {
            ok(JSON.parse(out))
          } catch {
            fail(new Error('Invalid encoder output'))
          }
        }
      )
      child.stdin?.on('error', fail)
      child.stdin?.end(JSON.stringify(items))
    })
}
function normalized(row: number[]) {
  const norm = Math.hypot(...row)
  if (norm === 0 || !Number.isFinite(norm)) throw new Error('Invalid vector')
  return row.map((x) => x / norm)
}
const vector = z.array(z.number().finite()).min(2).max(8192)
function terms(value: string) {
  const words = value.toLowerCase().match(/[a-z0-9]+|[\p{Script=Han}]+/gu) ?? []
  return new Set(
    words.flatMap((w) => (/^[a-z0-9]/.test(w) ? [w] : Array.from(w, (_, i) => w.slice(i, i + 2))))
  )
}
// A guarded classifier never opens a source or returns text. The caller can
// request the ranked IDs separately. Uncertain semantics fail closed.
export async function route(s: State, input: string, encoder?: Encoder) {
  const query = parse(note, input).normalize('NFKC')
  const base = { project: s.data.project, executionAuthorized: false, ids: [] as string[] }
  const votes = intents.filter((k) => patterns[k].test(query))
  if (votes.includes('no_read')) return { ...base, intent: 'no_read', reason: 'guard' }
  if (votes.includes('hold') || votes.length > 1)
    return { ...base, intent: 'hold', reason: 'guard' }
  let intent = votes[0]
  const candidates = context(s)
    .entries.sort((a, b) => b.updated.localeCompare(a.updated))
    .slice(0, 64)
  const texts = candidates.map(({ content: c }) =>
    c.kind === 'task' ? c.goal + ' ' + c.next : 'text' in c ? c.text : ''
  )
  const words = terms(query)
  let scores = texts.map(
    (t) => Array.from(terms(t)).filter((w) => words.has(w)).length / Math.max(1, words.size)
  )
  let signal: { score: number; margin: number } | undefined
  if (encoder) {
    try {
      const bank = intents.flatMap((k) => examples[k])
      const inputs = [query, ...bank, ...texts]
      const rows = parse(z.array(vector).length(inputs.length), await encoder(inputs)).map(
        normalized
      )
      const target = rows.shift()!
      if (rows.some((r) => r.length !== target.length)) throw new Error('Invalid vector shape')
      const cosine = rows.map((r) => r.reduce((total, v, i) => total + v * target[i]!, 0))
      const top = intents
        .map((k) => ({ intent: k, score: Math.max(...cosine.splice(0, examples[k].length)) }))
        .sort((a, b) => b.score - a.score)
      const best = top[0]!
      signal = { score: best.score, margin: best.score - top[1]!.score }
      if (signal.score < 0.55 || signal.margin < 0.05 || (intent && intent !== best.intent))
        return { ...base, intent: 'hold', reason: 'uncertain', signal }
      intent = best.intent
      scores = cosine
    } catch {
      return { ...base, intent: 'hold', reason: 'encoder-unavailable' }
    }
  }
  if (!intent || intent === 'hold' || intent === 'no_read')
    return { ...base, intent: intent ?? 'hold', reason: 'no-selection', signal }
  const kinds = {
    resume: ['task'],
    decision: ['decision', 'lesson'],
    evidence: ['evidence', 'task'],
    question: ['question', 'task']
  }
  const allowed = kinds[intent]
  const ids = candidates
    .map((e, i) => ({ e, score: scores[i]! }))
    .filter(({ e }) => allowed.includes(e.content.kind))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ e }) => e.id)
  return { ...base, ids, intent, reason: signal ? 'embedding' : 'rule', signal }
}

export const feedbackSchema = z
  .strictObject({
    task: label,
    feedback: z.enum(['reinforce', 'correct']),
    text: note,
    replaces: label.optional()
  })
  .refine((x) => (x.feedback === 'correct' ? !!x.replaces : !x.replaces))
export function learn(s: State, payload: unknown) {
  const input = parse(feedbackSchema, payload)
  const task = find(s, input.task)
  if (task.content.kind !== 'task' || !s.reviewed.includes(digest(task)))
    throw new Error('Review the task first')
  const target = input.replaces ? find(s, input.replaces) : undefined
  if (target && (target.content.kind !== 'decision' || !s.reviewed.includes(digest(target))))
    throw new Error('Correct a reviewed decision')
  const content = {
    kind: 'lesson' as const,
    ...input,
    ...(target ? { targetRevision: digest(target) } : {})
  }
  const id = 'lesson.' + digest(content).slice(0, 24)
  const prior = s.data.entries.find((e) => e.id === id)
  if (!prior || prior.content.kind === 'deleted') write(s, id, content, 'task-feedback')
  else if (digest(prior.content) !== digest(content)) throw new Error('Feedback id conflict')
  return id
}
