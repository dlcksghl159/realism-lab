/** Local helpers shared by preflight, packing and replay. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

export const here = (path) => new URL(path, import.meta.url)
export const lf = (s) => s.replace(/\r\n/g, '\n')
export const read = (path) => lf(readFileSync(here(path), 'utf8'))
export const sha = (s) => createHash('sha256').update(s).digest('hex')
export const controls = ['clean', 'fault1', 'fault2', 'alternative', 'muted', 'paint']
export const groups = ['symptom', 'transfer', 'preserve']

export async function gameFor(family) {
  assert(/^[A-F]$/.test(family))
  const path = family + '/'
  const { variant } = await import(here(path + 'variants.mjs'))
  const original = read(path + 'game.js')
  const html = read(path + 'index.html')
  const scripts = { clean: original }
  for (const key of controls.slice(1)) {
    const s = variant(original, key)
    assert.equal(typeof s, 'string')
    assert.equal(s, variant(original, key), 'non-deterministic ' + key)
    scripts[key] = lf(s)
  }
  assert.equal(new Set(Object.values(scripts)).size, controls.length)
  return { html, scripts }
}

export function table(path, rows, write) {
  const text =
    rows
      .map((row) => {
        assert.equal(row.length, rows[0].length)
        assert(row.every((x) => !/[\r\n\t]/.test(String(x))))
        return row.join('\t')
      })
      .join('\n') + '\n'
  if (write) writeFileSync(here(path), text, { flag: 'wx' })
  else assert.equal(read(path), text, path + ' differs')
}

export function manifest(paths, write) {
  table('files.tsv', [['path', 'sha256_lf'], ...paths.map((p) => [p, sha(read(p))])], write)
}

export function outcomes(result) {
  assert.deepEqual(Object.keys(result).sort(), [...groups].sort())
  const tests = []
  for (const group of groups) {
    const entries = Object.entries(result[group])
    assert(entries.length)
    for (const [label, pass] of entries) {
      assert(label.trim() === label && label.length > 0 && !/[\t\r\n]/.test(label))
      assert.equal(typeof pass, 'boolean', group + ': ' + label)
      tests.push([group, label, Number(pass)])
    }
  }
  return tests
}
