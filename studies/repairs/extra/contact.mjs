/** An exploratory contact probe. The primary table is never read or changed. */
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const sources = ['reference', 'R07', 'R13', 'R21', 'R30']
const lines = [['program', 'halfSpan', 'sign', 'exponent', 'y', 'classification', 'x', 'ms']]
const after = [['program', 'height', 'ids']]
const close = (value, expected) =>
  Number.isFinite(value) && Math.abs(value - expected) <= 2e-7 * Math.max(1, Math.abs(expected))
function sweep(Brush, H, y, many = false) {
  const flowers = (many ? [0, 100, 200] : [0]).map((x, i) => ({
    id: i + 1,
    x,
    y: i === 0 ? 0 : 5,
    r: 3,
  }))
  const b = new Brush()
  assert.deepEqual(b.sample(1, { x: -H, y }, flowers), [])
  return b.sample(32, { x: H, y }, flowers)
}
for (const name of sources) {
  const file = name === 'reference' ? '../cases/A3/reference.mjs' : '../answers/' + name + '.mjs'
  const { Brush } = await import(file)
  const counts = new Map()
  for (const H of [8, 128, 2048]) {
    for (const sign of [-1, 0, 1]) {
      for (let k = sign ? 8 : 0; k <= (sign ? 50 : 0); k++) {
        const dy = sign * 2 ** -k
        const y = 5 + dy
        assert.equal(y - 5, dy)
        const events = sweep(Brush, H, y)
        const [e] = events
        assert(events.length <= 1)
        if (e) assert.equal(e.id, 1)
        let label = 'ok'
        if (dy > 0) {
          if (e) label = 'extra'
        } else if (!e) label = 'missing'
        else {
          // No cancellation between two nearly equal squared lengths.
          const x = -Math.sqrt(-dy * (5 + y))
          const ms = 1 + 16 * (1 + x / H)
          if (!close(e.x, x) || !close(e.y, y) || !close(e.ms, ms)) label = 'report'
        }
        lines.push([name, H, sign, k, y, label, e?.x ?? '-', e?.ms ?? '-'])
        counts.set(label, 1 + (counts.get(label) || 0))
      }
    }
  }
  for (const y of [5, 5 + 2 ** -50]) {
    const ids = sweep(Brush, 2048, y, true)
      .map((e) => e.id)
      .join(',')
    after.push([name, y, ids])
  }
  console.log(
    name,
    Object.fromEntries(counts),
    after.slice(-2).map((r) => r.at(-1)),
  )
}
function record(n, rows) {
  const path = new URL(n + '.tsv', import.meta.url)
  const s = rows.map((r) => r.join('\t')).join('\n') + '\n'
  if (process.argv.includes('--write')) writeFileSync(path, s, { flag: 'wx' })
  assert.equal(readFileSync(path, 'utf8').replace(/\r\n/g, '\n'), s)
}
assert.equal(lines.length - 1, 1305)
record('contact', lines)
record('charges', after)
