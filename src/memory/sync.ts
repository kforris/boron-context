import { resolve, join } from 'node:path'
import { mkdir } from 'node:fs/promises'
import {
  accept,
  bundleSchema,
  digest,
  empty,
  inspect,
  outbound,
  parse,
  plan,
  type Bundle,
  type State
} from './model.js'
import { decode, encode, file, home, load, locked, maxBytes, mutate, read, save } from './store.js'

interface Snapshot {
  data: Bundle
  etag?: string
}
export interface Replica {
  get(): Promise<Snapshot>
  put(before: Snapshot, after: Bundle): Promise<void>
}
export function directory(project: string, root: string): Replica {
  const path = file(project, resolve(root))
  if (path === file(project, resolve(home())))
    throw new Error('Choose a separate replica directory')
  async function get() {
    try {
      return { data: parse(bundleSchema, await load(path)) }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { data: empty(project).data }
      throw error
    }
  }
  return {
    get,
    put: (before, after) =>
      locked(path, async () => {
        if (digest((await get()).data) !== digest(before.data)) throw new Error('Replica changed')
        await save(path, after)
      })
  }
}

// Require a conventional WebDAV-style object with strong ETags and conditional PUT.
// Never follow redirects with credentials. No automatic retries after a failed PUT.
export function cloud(project: string, remote: string): Replica {
  const url = new URL(remote)
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
    throw new Error('Use a credential-free HTTPS directory URL')
  url.pathname = url.pathname.replace(/\/?$/, '/') + digest(project) + '.json'
  async function request(init: RequestInit) {
    const headers = new Headers(init.headers)
    if (process.env.BORON_SYNC_TOKEN) {
      if (process.env.BORON_SYNC_ORIGIN !== url.origin)
        throw new Error('Configure a matching BORON_SYNC_ORIGIN')
      headers.set('Authorization', 'Bearer ' + process.env.BORON_SYNC_TOKEN)
    }
    return fetch(url, { ...init, headers, redirect: 'error', signal: AbortSignal.timeout(15000) })
  }
  async function get() {
    const response = await request({ method: 'GET' })
    if (response.status === 404) return { data: empty(project).data }
    const etag = response.headers.get('etag')
    if (response.status !== 200 || !etag || !/^"[^"]+"$/.test(etag) || !response.body)
      throw new Error('Replica requires a readable strong ETag')
    const reader = response.body.getReader()
    const chunks: Uint8Array[] = []
    let size = 0
    try {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        size += value.byteLength
        if (size > maxBytes) throw new Error('Replica size limit exceeded')
        chunks.push(value)
      }
    } finally {
      await reader.cancel()
    }
    return { data: parse(bundleSchema, decode(Buffer.concat(chunks).toString('utf8'))), etag }
  }
  return {
    get,
    async put(before, after) {
      const headers = new Headers({ 'content-type': 'application/json' })
      if (before.etag) headers.set('If-Match', before.etag)
      else headers.set('If-None-Match', '*')
      const result = await request({ method: 'PUT', headers, body: encode(after) })
      if (![200, 201, 204].includes(result.status))
        throw new Error('Replica write failed. Reconcile before retry.')
    }
  }
}
interface SyncOptions {
  mode: string
  remote: string
  select?: string[] | undefined
  revision?: string | undefined
  winner?: string | undefined
  apply?: boolean | undefined
}
async function backup(data: Bundle) {
  const dir = join(home(), 'recovery')
  await mkdir(dir, { recursive: true, mode: 0o700 })
  const path = join(dir, digest(data) + '.json')
  try {
    await save(path, data, true)
  } catch (error) {
    if (
      (error as NodeJS.ErrnoException).code !== 'EEXIST' ||
      digest(parse(bundleSchema, await load(path))) !== digest(data)
    )
      throw error
  }
  return path
}
export async function sync(project: string, options: SyncOptions, replica?: Replica) {
  const { mode, remote, select, apply } = options
  if (mode !== 'pull' && mode !== 'push') throw new Error('Choose push or pull')
  const target =
    replica ?? (remote.includes('://') ? cloud(project, remote) : directory(project, remote))
  const snapshot = await target.get()
  const data = snapshot.data
  async function transfer(s: State) {
    const incoming = plan(s, data)
    const sending = mode === 'push' ? outbound(s, select) : undefined
    const revision = digest([mode, remote, incoming.revision, snapshot.etag, sending])
    if (!apply) return { revision, sending, changes: incoming.changes }
    if (revision !== options.revision) throw new Error('Stale sync preview')
    if (!sending) {
      accept(s, data, incoming.revision, select ?? [], options.winner)
      return inspect(s)
    }
    const next = new Map(data.entries.map((e) => [e.id, e]))
    for (const entry of sending.entries) {
      const existing = next.get(entry.id)
      if (
        existing &&
        digest(existing) !== digest(entry) &&
        !entry.parents.includes(digest(existing))
      )
        throw new Error('Pull and resolve divergent revisions before pushing')
      next.set(entry.id, entry)
    }
    const after = parse(bundleSchema, { ...data, entries: [...next.values()] })
    if (digest(data) === digest(after)) return { changed: false }
    const recovery = await backup(data)
    await target.put(snapshot, after)
    if (digest((await target.get()).data) !== digest(after))
      throw new Error('Unverified write. Inspect replica before retry.')
    return { changed: true, recovery }
  }
  return apply ? mutate(project, transfer) : transfer(await read(project))
}
