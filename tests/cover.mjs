/** Check the static query against exhaustive tests and the cover against closed boxes.
 * This oracle slices on every returned face, independently of the voxel grid.
 */
import assert from 'node:assert/strict'
import { coverBounds, staticQuery } from '../skills/realism-lab/scripts/cover.mjs'
let seed = 80151
const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32
const box = (a, b) => ({ min: a, max: b })
const axes = [0, 1, 2]
const intersects = (p, q) => axes.every((i) => p.min[i] <= q.max[i] && q.min[i] <= p.max[i])
function cells(b, query) {
  const hit = query(b)
  const samples = axes.map((i) => {
    const cut = [b.min[i], b.max[i]]
    for (const q of hit)
      for (const v of [q.min[i], q.max[i]]) {
        if (b.min[i] < v && v < b.max[i]) cut.push(v)
      }
    const p = [...new Set(cut)].sort((x, y) => x - y)
    return p.concat(p.slice(1).map((v, j) => (p[j] + v) * 0.5))
  })
  let n = 0
  for (const x of samples[0])
    for (const y of samples[1])
      for (const z of samples[2]) {
        const point = [x, y, z]
        n++
        assert(
          hit.some((q) => axes.every((i) => q.min[i] <= point[i] && q.max[i] >= point[i])),
          JSON.stringify([point, b, hit]),
        )
      }
  return n
}
const fixtures = [
  box([-0.32, 0, 0], [0, 0.16, 0.32]),
  box([0.16, -0.16, -0.32], [0.16, -0.16, -0.32]),
  box([-0.16, -0.16, -0.16], [0.16, 0.16, 0.16]),
  box([0.16, 0.16, 0.16], [0.32, 0.32, 0.32]),
  box([-0.5, 0, -1.7], [1.7, 0, 0.5]),
  box([-0.00000001, -0.3, -0.1], [0, 0.66, -0.1]),
]
const proxy = [box([-0.3, -0.16, -0.16], [0.16, 0.16, 0.16])]
const old = JSON.stringify(fixtures)
for (const cell of [0.1, 0.16, 0.64]) {
  const out = coverBounds(fixtures, proxy, { cell })
  const f = staticQuery(proxy.concat(out.boxes))
  for (const b of fixtures) cells(b, f)
  assert.equal(JSON.stringify(fixtures), old)
}
const same = coverBounds(fixtures, fixtures)
assert.equal(same.boxes.length, 0)
assert.equal(same.missing, 0)
assert.deepEqual(staticQuery([])(fixtures[0]), [])
const result = coverBounds([], [])
assert.deepEqual(result.boxes, [])
for (const options of [
  { cell: NaN },
  { cell: -1 },
  { maxVisits: 0 },
  { maxCells: 1 },
  { maxVisits: 2 },
  { cell: 1e-24 },
])
  assert.throws(() => coverBounds(fixtures, [], options), RangeError)
for (const b of [box([0, 1, 2], [0, 1, 0]), box([0, 0, 0], [9, 9, NaN]), box([1, 2], [1, 2, 3])]) {
  assert.throws(() => coverBounds([b], []), RangeError)
  assert.throws(() => staticQuery([b]), RangeError)
  assert.throws(() => staticQuery([])(b), RangeError)
}
let points = 0,
  queries = 0,
  boxes = 0
function random(cell) {
  const min = axes.map(() => cell * (Math.floor(rand() * 16) - 8 + (rand() < 0.4 ? 0 : rand())))
  const max = min.map((x) => x + (rand() < 0.22 ? 0 : rand() * cell * 2.3))
  return box(min, max)
}
for (let i = 0; i < 80; i++) {
  const cell = [0.16, 0.041, 0.5, 1.1][i % 4]
  const input = Array.from({ length: 60 }, () => random(cell))
  const fixed = input.slice(0, 6)
  const out = coverBounds(input, fixed, { cell })
  const broad = fixed.concat(out.boxes)
  const query = staticQuery(broad)
  boxes += broad.length
  for (const b of input) points += cells(b, query)
  for (let j = 0; j < 100; j++) {
    const b = random(cell)
    const list = query(b)
    const expected = broad.filter((k) => intersects(k, b))
    assert.equal(list.length, expected.length)
    for (const p of expected) assert(list.includes(p))
    queries++
  }
}
console.log(
  '4,800 bounds,',
  points,
  'coverage probes,',
  boxes,
  'static boxes,',
  queries,
  'exhaustive query comparisons.',
)
