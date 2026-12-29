/** Verify the archived first-use comparison without depending on machine speed. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const file = (name) => readFile(new URL('../studies/tea/' + name, import.meta.url), 'utf8')
const batch = JSON.parse(await file('stalls.json'))
const article = await file('stalls.md')
const schedule = [0, 1, 3, 2, 1, 2, 0, 3, 2, 3, 1, 0, 3, 0, 2, 1]
const condition = ({ layer, prime }) => 2 * layer + prime
assert.deepEqual(batch.runs.map(condition), schedule.concat(schedule))
for (const hash of [batch.rendererHash, batch.sourceHash]) assert.match(hash, /^[a-f0-9]{64}$/)
assert.deepEqual([batch.width, batch.height], [1440, 810])
for (const r of batch.runs) {
  assert.equal(r.phase, 'thanks')
  for (const k of ['layer', 'prime']) assert([0, 1].includes(r[k]))
  for (const k of ['p95', 'stream', 'reply']) assert(0 < r[k] && r[k] <= r.max)
  assert(r.live > 0 && Number.isInteger(r.over50) && r.over50 >= 0)
  assert.equal(r.shaders, r.prime ? 0 : 6)
  assert.equal(r.over50 > 0, r.max > 50)
}
const stats = ['Baseline', 'Draw first', 'Isolate queue', 'Both'].map((name, id) => {
  const group = batch.runs.filter((r) => condition(r) === id)
  const median = (k) => {
    const a = group.map((r) => r[k]).sort((x, y) => x - y)
    return Math.round(50 * (a[3] + a[4])) / 100
  }
  const row = [
    name,
    ...['live', 'stream', 'reply', 'p95', 'max'].map(median),
    Math.max(...group.map((r) => r.max)),
    group.reduce((s, r) => s + r.over50, 0),
    median('shaders'),
  ]
  const line = '| ' + row.join(' | ') + ' |'
  assert(article.includes(line), line)
  return row
})
console.log(
  batch.runs.length,
  'live runs, four orders per block, eight per treatment. Report matches all medians.',
)
