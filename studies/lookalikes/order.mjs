/** Each condition occupies each position once per family.
 * Each build type sees all six orders. Version order and item labels are shuffled.
 */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'

export const families = 'ABCDEF'
export const treatments = ['Project', 'Note', 'Skill']
export const versions = ['clean', 'fault1', 'fault2']
const seed = 458623
function schedule() {
  let x = seed
  function shuffle(a) {
    const out = [...a]
    for (let n = out.length; n > 1; n--) {
      x = (Math.imul(1664525, x) + 1013904223) >>> 0
      const j = Math.floor((n * x) / 2 ** 32)
      ;[out[n - 1], out[j]] = [out[j], out[n - 1]]
    }
    return out
  }
  const names = shuffle(Array.from({ length: 54 }, (_, i) => 'V' + String(i + 1).padStart(2, '0')))
  const blocks = []
  for (const [i, family] of shuffle(families).entries()) {
    const turn = i % 3,
      dir = i < 3 ? 1 : -1
    for (const version of shuffle(versions)) {
      const offset = turn + versions.indexOf(version)
      const order = treatments.map((_, j) => treatments[(offset + j * dir + 3) % 3])
      blocks.push({ family, version, order })
    }
  }
  const rows = []
  for (const { family, version, order } of shuffle(blocks)) {
    for (const condition of order)
      rows.push({ order: rows.length + 1, item: names.shift(), family, version, condition })
  }
  for (const f of families) {
    const block = rows.filter((r) => r.family === f)
    assert.equal(block.length, 9)
    for (let j = 0; j < 3; j++)
      assert.equal(new Set(block.filter((_, i) => i % 3 === j).map((r) => r.condition)).size, 3)
  }
  for (const v of versions) {
    const checks = rows.filter((r) => r.version === v)
    const orders = new Set()
    for (let i = 0; i < checks.length; i += 3) {
      const triple = checks.slice(i, i + 3)
      assert.equal(new Set(triple.map((r) => r.family)).size, 1)
      assert.equal(new Set(triple.map((r) => r.condition)).size, 3)
      orders.add(triple.map((r) => r.condition).join(' '))
    }
    assert.equal(orders.size, 6)
  }
  return rows
}
export const dispatch = schedule()
const text =
  [Object.keys(dispatch[0]), ...dispatch.map((r) => Object.values(r))]
    .map((r) => r.join('\t'))
    .join('\n') + '\n'
const path = new URL('dispatch.tsv', import.meta.url)
if (process.argv.includes('--dispatch')) writeFileSync(path, text, { flag: 'wx' })
else assert.equal(readFileSync(path, 'utf8').replace(/\r\n/g, '\n'), text, 'Order differs')
