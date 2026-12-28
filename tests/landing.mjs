/** Compare the one-tick recurrence with Bézier control points and their derivative. */
import assert from 'node:assert/strict'
import { landingStep } from '../skills/realism-lab/scripts/stride.mjs'

function bezier(a, b, velocity, n, k) {
  const u = k / n
  const v = 1 - u
  const c = a + (velocity * n) / 3
  const p = a * v ** 3 + 3 * c * v * v * u + 3 * b * u * u * v + b * u ** 3
  const slope = (3 * v * v * (c - a) + 6 * u * v * (b - c)) / n
  return [p, slope]
}
let samples = 0,
  worst = 0,
  over = 0
for (let n = 1; n <= 48; n++)
  for (const initial of [-0.42, 0, 0.079])
    for (let change = 0; change < n; change++) {
      let a = -0.25,
        b = 0.962,
        x = a,
        slope = initial,
        begin = 0,
        v = initial
      for (let k = 0; k < n; k++) {
        if (change === k) {
          a = x
          v = slope
          b = -0.124
          begin = k
        }
        const expected = bezier(a, b, v, n - begin, k + 1 - begin)
        ;[x, slope] = landingStep(x, b, slope, n - k)
        worst = Math.max(worst, Math.abs(x - expected[0]), Math.abs(slope - expected[1]))
        over += Number((x - a) * (x - b) > 1e-9)
        samples++
      }
      assert.equal(x, b)
      assert.equal(slope, 0)
    }
for (const params of [
  [0, 1, 0.2, 0],
  [1, 2, 3, 1.2],
  [NaN, 1, 0, 1],
  [0, Infinity, 0, 12],
  [0, 1, -Infinity, 3],
])
  assert.throws(() => landingStep(...params), RangeError)
assert(worst < 1e-12)
assert(over > 0)
console.log('Hermite vs Bézier', samples, 'samples,', over, 'outside segment, maximum residual', worst)
