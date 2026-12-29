/** Independent enumeration, including a candidate adding a knot the source never had. */
import assert from 'node:assert/strict'
import { linearPeak, thinLinear } from '../skills/realism-lab/scripts/linear.mjs'

const turn = {
  times: [0, 0.5, 1],
  values: [
    [0, 0],
    [1, 0],
    [1, 1],
  ],
}
const direct = {
  times: [0, 1],
  values: [
    [0, 0],
    [1, 1],
  ],
}
assert.equal(linearPeak(turn, direct).error, Math.SQRT1_2)
assert.equal(linearPeak(direct, turn).time, 0.5)
assert.deepEqual(thinLinear(turn, Math.SQRT1_2).keep, [0, 2])
assert.deepEqual(thinLinear(turn, Math.SQRT1_2 - 1e-10).keep, [0, 1, 2])
assert.deepEqual(thinLinear(turn, 1, [1, 0, 1]).keep, [0, 1, 2])
const still = { times: [7], values: [[2]] }
assert.equal(linearPeak(still, still).error, 0)
assert.deepEqual(thinLinear(still, 0).keep, [0])
const pause = { times: [0, 0.25, 1], values: [[0], [0], [1]] }
assert.equal(linearPeak(pause, thinLinear(pause, 1)).error, 0.25)
assert.equal(thinLinear(pause, 0.249).keep.length, 3)
for (const times of [[1, 1, 1], [0, 1, 0.9], [], [0, , 2], [-1e308, 0, 1e308]])
  assert.throws(() => thinLinear({ ...turn, times }, 2))
for (const values of [[], [[0], [1, 2], [1]], [[NaN], [1], [2]], [[], [], []], [[0], [,], [1]]])
  assert.throws(() => linearPeak({ ...turn, values }, turn))
for (const n of [-1, NaN, Infinity, '1']) assert.throws(() => thinLinear(turn, n))
for (const pin of [-1, 1.1, 3, Infinity, null]) assert.throws(() => thinLinear(turn, 1, [pin]))
assert.throws(() => linearPeak(turn, pause))
assert.throws(() => linearPeak(turn, { ...direct, times: [0, 1.5] }))
assert.equal(linearPeak({ times: [1], values: [[1e-200]] }, { times: [1], values: [[0]] }).error, 1e-200)
const saved = JSON.stringify(turn)
thinLinear(turn, 1).values[0][0] = 9
linearPeak(turn, turn).source[0] = 8
assert.equal(JSON.stringify(turn), saved)
function position(path, t) {
  const { times, values } = path
  const k = times.findIndex((x) => x >= t)
  if (times[k] === t) return values[k]
  const duration = times[k] - times[k - 1]
  return values[k].map((x, j) => (x * (t - times[k - 1]) + values[k - 1][j] * (times[k] - t)) / duration)
}
const dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]))
function peak(a, b, grid) {
  let r = 0
  for (const t of grid) r = Math.max(r, dist(position(a, t), position(b, t)))
  return r
}
let seed = 0x35bd,
  subsets = 0
function draw(n) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return Math.floor((n * seed) / 2 ** 32)
}
const rounds = 4096
for (let c = 0; c < rounds; c++) {
  const n = 3 + draw(8),
    d = 1 + draw(3)
  const times = [draw(10) - 5],
    values = [Array(d).fill(draw(9) - 4)],
    pins = []
  for (let j = 1; j < n; j++) {
    times.push(times.at(-1) + draw(5) + 1)
    values.push(values.at(-1).map((x) => x + draw(5) - 2))
    if (j < n - 1 && draw(6) === 0) pins.push(j)
  }
  const a = { times, values }
  const t = (draw(550) + 0.125) / 100
  const b = thinLinear(a, t, pins)
  let min = n
  for (let mask = 0; mask < 2 ** (n - 2); mask++) {
    const keep = [0]
    for (let i = 1; i < n - 1; i++) if ((mask >> (i - 1)) & 1) keep.push(i)
    keep.push(n - 1)
    if (!pins.every((j) => keep.includes(j))) continue
    const trial = { times: keep.map((i) => times[i]), values: keep.map((i) => values[i]) }
    subsets++
    if (peak(a, trial, times) <= t) min = Math.min(min, keep.length)
  }
  assert.equal(b.keep.length, min)
  assert(pins.every((k) => b.keep.includes(k)))
  const loss = linearPeak(a, b)
  assert(loss.error <= t)
  assert(Math.abs(loss.error - peak(a, b, times)) < 1e-12)
  const grid = Array.from({ length: 101 }, (_, j) => times[0] + ((times.at(-1) - times[0]) * j) / 100)
  assert(peak(a, b, grid) <= loss.error + 1e-12)
}
console.log(
  rounds,
  'linear paths,',
  subsets,
  'permitted subsets, pins, new knots and numerical checks passed',
)
