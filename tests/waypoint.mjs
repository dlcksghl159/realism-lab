// Independent installable solver versus the actual Godot centres. Use each
// preceding engine result as history to avoid cascading a rounding tie.
import { readFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { slot } from '../skills/realism-lab/scripts/marker.mjs'

export function crosscheck(width, height, target, clipped, occupied, previous, chosen) {
  const ideal = [target[0], target[1] - (clipped ? 0 : 45)]
  const center = slot([0, 0, width, height], ideal, [42, 42], occupied, previous, 0.42)
  assert.equal(Boolean(center), chosen.length > 0)
  if (!center) return 0
  const actual = chosen.slice(0, 2)
  assert(actual.every(Number.isInteger))
  assert(actual[0] >= 42 && actual[0] + 42 <= width && actual[1] >= 42 && actual[1] + 42 <= height)
  for (const [x, y, r, b] of occupied)
    assert(actual[0] <= x - 42 || actual[0] >= r + 42 || actual[1] <= y - 42 || actual[1] >= b + 42)
  function cost(p) {
    const dest = ideal.map((v, k) => (previous ? (v + 0.42 * previous[k]) / 1.42 : v))
    return Math.hypot(p[0] - dest[0], p[1] - dest[1])
  }
  const increase = cost(actual) - cost(center)
  assert(Math.abs(increase) < 0.001, JSON.stringify({ ideal, actual, center, increase }))
  return Number(actual[0] !== center[0] || actual[1] !== center[1])
}

let total = 0,
  rounding = 0
for (const label of ['bearing-revisit', 'bearing-reverse']) {
  const data = gunzipSync(
    await readFile(new URL('../studies/docks/' + label + '.jsonl.gz', import.meta.url)),
  ).toString()
  for (const line of data.trim().split('\n')) {
    const [, , , , w, h, views] = JSON.parse(line)
    let last = null
    for (const sample of views) {
      rounding += crosscheck(w, h, sample.slice(8, 10), sample[10], sample[12], last, sample[11])
      last = sample[11].length ? sample[11].slice(0, 2) : null
      total++
    }
  }
}
assert.equal(total, 129600)
console.log(
  'Independent waypoint comparison',
  total,
  'locations,',
  rounding,
  'other rounded centres within 0.001 units of the optimum',
)
