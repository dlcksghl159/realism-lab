import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
export const path = (name) => new URL(name, import.meta.url)
const sources = JSON.parse(await readFile(path('sources.json'), 'utf8'))
export async function loadFaces(extra = false) {
  const list = extra
    ? sources.concat(JSON.parse(await readFile(path('extra.json'), 'utf8')).fonts)
    : sources
  return Promise.all(
    list.map(async ({ name, file, size, sha256, commit }) => {
      const url =
        'https://raw.githubusercontent.com/google/fonts/' +
        commit +
        '/ofl/' +
        file.split('/').map(encodeURIComponent).join('/')
      const r = await fetch(url, { signal: AbortSignal.timeout(30000) })
      assert.equal(r.status, 200)
      const raw = Buffer.from(await r.arrayBuffer())
      assert.equal(raw.length, size)
      assert.equal(createHash('sha256').update(raw).digest('hex'), sha256)
      return { name, encoded: raw.toString('base64') }
    }),
  )
}
