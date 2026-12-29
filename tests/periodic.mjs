/** Independent complex-phase checks around cut points and at off-grid times. */
import assert from 'node:assert/strict'
import { periodic } from '../skills/realism-lab/scripts/periodic.mjs'
const turn = 2 * Math.PI
const chord = (x, y, p) =>
  Math.hypot(
    Math.cos((x * turn) / p) - Math.cos((y * turn) / p),
    Math.sin((x * turn) / p) - Math.sin((y * turn) / p),
  )
let boundaries = 0,
  trials = 0,
  maxGap = 0
const channels = [
  [2.13, turn],
  [0.39 * 2.13 + 0.36, turn],
  [1.68 * 2.13 + 1.67, turn],
  [10.472, turn],
  [1.52, turn],
  [2.89 * 0.0051, 1],
  [16.35 * 0.0173, 1],
  [5.05 * 0.0146, 1],
  [18.32 * 0.0364, 1],
  ...[1, 6, 2.34, 14.04, 4.499, 26.994].map((n) => [n / 24, 1]),
]
for (const [magnitude, period] of channels) {
  for (const sign of [-1, 1]) {
    const rate = magnitude * sign
    const phase = periodic(rate, 24, period, { slow: 'swing' })
    const cycles = Math.abs(phase.count)
    assert.ok(Math.abs(phase.average - rate) <= period / 48)
    const epsilon = 1e-7
    for (let i = 0; i < cycles; i++) {
      const x = ((i + 0.5) * 24) / cycles
      const l = phase.wrapped(x - epsilon),
        r = phase.wrapped(x + epsilon)
      assert.ok(Math.abs(l - r) > 0.999 * period)
      assert.ok(chord(l, r, period) < 0.00001)
      boundaries++
    }
    if (!cycles) {
      const speed = (phase.wrapped(epsilon) - phase.wrapped(-epsilon)) / (2 * epsilon)
      assert.ok(Math.abs(speed - rate) < 1e-9)
      assert.ok(phase.swing)
    }
    for (let i = 0; i < 2048; i++) {
      const x = i * 0.05711829 - 57.713
      const angle = phase.wrapped(x)
      assert.ok(Math.abs(angle) <= period / 2 + 1e-11)
      const expected = cycles
        ? phase.count * (x / 24) * period
        : (Math.sin((x * Math.PI) / 12) * rate * 12) / Math.PI
      assert.ok(chord(angle, expected, period) < 1e-10)
      assert.ok(Math.abs(expected - rate * x - phase.adjust(x)) < 1e-10)
      for (const laps of [-256, -1, 1, 256])
        maxGap = Math.max(maxGap, chord(angle, phase.wrapped(x + laps * 24), period))
      trials++
    }
  }
}
assert.ok(maxGap < 1e-9)
assert.equal(periodic(0.5, 1).count, 1)
assert.equal(periodic(-0.5, 1).count, -1)
assert.equal(periodic(-0.49, 1).count, 0)
assert.equal(periodic(0.49, 1).at(1000), 0)
assert.equal(periodic(0, 1).wrapped(0.6), 0)
assert.throws(() => periodic(0, 1).at(NaN), RangeError)
for (const inputs of [
  [Infinity, 1],
  [1, NaN],
  [1, 1, Infinity],
  [1, 1, -1],
  [1, 0],
  [1, -1],
  [0, 2, 1, { slow: 'wrong' }],
  [1e18, 4],
])
  assert.throws(() => periodic(...inputs), RangeError)
console.log(boundaries, 'half-period boundaries', trials, 'off-grid times, maximum circle gap', maxGap)
// This pair previously rounded to opposite sides of π and reached different shader inputs.
const eight = periodic(2.13, 24, turn)
for (const at of [-1.5, 1.5, 4.5, 16.5]) {
  for (const laps of [-256, 0, 1, 256]) assert.equal(eight.wrapped(at + laps * 24), -Math.PI)
}
assert.throws(() => eight.wrapped(Infinity), RangeError)
assert.throws(() => eight.wrapped(1e18), RangeError)
