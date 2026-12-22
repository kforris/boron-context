import { mkdir, open, readFile, rename, unlink, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { homedir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { digest, empty, localSchema, parse, type State } from './model.js'

export const maxBytes = 8 * 1024 * 1024
export function home() {
  return process.env.BORON_MEMORY_HOME || join(homedir(), '.boron', 'memory')
}
export function file(project: string, root = home()) {
  return join(root, digest(project) + '.json')
}
export function decode(data: string): unknown {
  if (Buffer.byteLength(data) > maxBytes) throw new Error('Memory size limit exceeded')
  try {
    return JSON.parse(data)
  } catch {
    throw new Error('Invalid memory JSON')
  }
}
export async function load(path: string) {
  if ((await stat(path)).size > maxBytes) throw new Error('Memory size limit exceeded')
  return decode(await readFile(path, 'utf8'))
}
export function encode(value: unknown) {
  const data = JSON.stringify(value, null, 2) + '\n'
  if (Buffer.byteLength(data) > maxBytes) throw new Error('Memory size limit exceeded')
  return data
}
export async function save(path: string, value: unknown, exclusive = false) {
  const data = encode(value)
  const tmp = exclusive ? path : path + '.' + randomUUID() + '.tmp'
  const fd = await open(tmp, 'wx', 0o600)
  try {
    try {
      await fd.writeFile(data)
      await fd.sync()
    } finally {
      await fd.close()
    }
    if (!exclusive) await rename(tmp, path)
  } catch (err) {
    await unlink(tmp).catch(() => {})
    throw err
  }
}
export async function locked<T>(path: string, fn: () => Promise<T>) {
  const lock = path + '.lock'
  await mkdir(dirname(path), { recursive: true, mode: 0o700 })
  const handle = await open(lock, 'wx', 0o600)
  try {
    return await fn()
  } finally {
    await handle.close()
    await unlink(lock)
  }
}
export async function read(project: string, root = home()) {
  const initial = empty(project)
  try {
    const s = parse(localSchema, await load(file(project, root)))
    if (s.data.project !== project) throw new Error('Project mismatch')
    return s
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return initial
    throw error
  }
}
export async function mutate<T>(project: string, fn: (s: State) => Promise<T> | T, root = home()) {
  const path = file(project, root)
  return locked(path, async () => {
    const s = await read(project, root)
    const before = digest(s)
    const result = await fn(s)
    if (digest(s) !== before) await save(path, parse(localSchema, s))
    return result
  })
}
