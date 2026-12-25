import { lstat, realpath, open } from 'node:fs/promises'
import { resolve, relative, isAbsolute, sep } from 'node:path'
import { createHash } from 'node:crypto'

// For a small, explicit list of files chosen by the host. Only the digest is returned.
// This detects changes, but does not grant authorization or lock the files.
export async function fileProof(root: string, selected: readonly string[]) {
  if (!selected.length || selected.length > 32) throw Error('Select 1 to 32 files')
  const base = await realpath(root)
  const hash = createHash('sha256')
  let left = 8 * 1024 * 1024
  for (const name of [...new Set(selected)].sort()) {
    if (
      !name ||
      isAbsolute(name) ||
      name.includes(':') ||
      name.split(/[\\/]/).some((p) => !p || p.startsWith('.'))
    )
      throw Error('Use visible relative paths')
    const path = resolve(base, name)
    const rel = relative(base, path)
    if (
      !rel ||
      isAbsolute(rel) ||
      rel === '..' ||
      rel.startsWith('..' + sep) ||
      (await realpath(path)) !== path
    )
      throw Error('Path outside scope or alias')
    const stat = await lstat(path, { bigint: true })
    if (!stat.isFile() || stat.nlink !== 1n || stat.size > left) throw Error('Unsafe file or size')
    left -= Number(stat.size)
    const handle = await open(path, 'r')
    try {
      const current = await handle.stat({ bigint: true })
      if (
        // On Windows lstat can report device zero while the file handle reports the volume serial.
        (current.dev !== stat.dev && !(process.platform === 'win32' && stat.dev === 0n)) ||
        current.ino !== stat.ino ||
        current.size !== stat.size ||
        current.nlink !== 1n
      )
        throw Error('Changed file')
      const data = Buffer.alloc(Number(stat.size))
      let pos = 0
      while (pos < data.length) {
        const { bytesRead } = await handle.read(data, pos, data.length - pos, pos)
        if (!bytesRead) throw Error('Truncated file')
        pos += bytesRead
      }
      const after = await handle.stat({ bigint: true })
      const linked = await lstat(path, { bigint: true })
      if (
        after.size !== stat.size ||
        linked.ino !== current.ino ||
        linked.nlink !== 1n ||
        !linked.isFile() ||
        after.ctimeNs !== stat.ctimeNs ||
        after.mtimeNs !== stat.mtimeNs ||
        (await realpath(path)) !== path
      )
        throw Error('Changed file')
      hash.update(JSON.stringify([rel.split(sep).join('/'), data.length])).update(data)
    } finally {
      await handle.close()
    }
  }
  return hash.digest('hex')
}
