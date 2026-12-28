import assert from 'node:assert/strict'
import { radialBounds as bounds, radialGap as gap } from '../skills/realism-lab/scripts/shells.mjs'

const pivot = [1, -3, 5],
  f = [0, 1, 2],
  margin = 1e-5
const tri = [1, 1, 0, -2, 1, 0, 1, -2, 0]
const shift = (a) => a.map((x, i) => x + pivot[i % 3])
const zero = bounds(shift(tri), f, pivot, margin)
assert.equal(zero.inner, 0)
assert(Math.abs(zero.outer - Math.sqrt(5) - margin) < 1e-12)
const slab = [-5, 8, 0, 5, 8, 8, -5, 8, 8]
const box = bounds(shift(slab), f, pivot, margin)
assert(box.coarse < 8 - margin)
assert.equal(box.inner, 8 - margin)
assert(gap(zero, box) > 5)
assert(gap(box, zero) < 0)
const overlap = bounds(shift([...tri, ...slab]), [...f, 3, 4, 5], pivot, margin)
assert.equal(overlap.kept, 2)
assert.equal(overlap.hiFace, 1)
assert.equal(overlap.loFace, 0)
const welded = bounds(shift([...tri, ...slab]), [...f, 3, 4, 5], pivot, margin, (_, a) => a < 3)
assert.equal(welded.kept, 1)
assert.equal(welded.omitted, 1)
assert.equal(welded.inner, box.inner)
for (const args of [
  [tri, f, pivot, 0],
  [tri, [0, 1, NaN], pivot, margin],
  [tri, [0, 1, 3], pivot, margin],
  [tri, f, pivot, margin, () => true],
  [tri, f, [1, 2, NaN], margin],
  [[Infinity, ...tri.slice(1)], f, pivot, margin],
  [[], [], pivot, margin],
  [tri.slice(1), f, pivot, margin],
  [tri, [1], pivot, margin],
  [tri, f, pivot, NaN],
])
  assert.throws(() => bounds(...args), RangeError)
assert.throws(() => gap(zero, {}), RangeError)
let seed = 91,
  total = 0
function rand() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
  return seed / 4294967296
}
for (let i = 0; i < 2000; i++) {
  const base = Array.from({ length: 3 }, () => 40 * rand() - 20)
  const t = Array.from({ length: 9 }, (_, j) => base[j % 3] + 25 * rand() - 12.5)
  const { inner, outer } = bounds(shift(t), f, pivot, margin)
  for (let a = 0; a <= 10; a++) {
    for (let b = 0; b <= 10 - a; b++) {
      const radius = Math.hypot(
        ...[0, 1, 2].map((j) => (a * t[j] + b * t[j + 3] + (10 - a - b) * t[j + 6]) / 10),
      )
      assert(radius >= inner && radius <= outer)
      total++
    }
  }
}
console.log('Radial bounds enclosed', total, 'face samples')
