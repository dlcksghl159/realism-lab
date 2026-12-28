import assert from 'node:assert/strict'
import { framing, projectedBounds } from '../skills/realism-lab/scripts/framing.mjs'

const setup = { width: 390, height: 844, fov: 37, tilt: 62, vertical: 27, minimumWidth: 24 }
const v = framing(setup)
assert(Math.abs(v.across - 24) < 1e-12)
assert.deepEqual(v.project(0, 0, 0), [0.5, 0.5, v.distance])
assert.equal(v.project(0, 2 * v.rise, 2 * v.back), null)
assert.equal(
  projectedBounds(v, [
    [0, 0, 0],
    [0, 2 * v.rise, 2 * v.back],
  ]),
  null,
)
assert.throws(() => projectedBounds(v, []), RangeError)
assert.throws(() => v.project(0, NaN, 1), RangeError)
for (const k of Object.keys(setup))
  for (const value of [-1, NaN, Infinity])
    assert.throws(() => framing({ ...setup, [k]: value }), RangeError)
const old = framing({ ...setup, minimumWidth: 0 })
assert(old.project(8.4, -0.75, 0)[0] > 1)
assert(v.project(8.4, -0.75, 0)[0] < 0.9)
const cross = [
  [1, 0, 0],
  [-2, 0, 0],
  [0, -1, 0],
  [0, 0, 2],
]
const box = projectedBounds(v, cross)
assert(Math.abs(box.x0 - (0.5 - 2 / 24)) < 1e-9)
assert(Math.abs(box.x1 - (0.5 + 1 / 24)) < 1e-9)
assert(box.y0 === 0.5 && box.y1 > 0.5 && box.far > box.near)
for (const tilt of [15, 45, 62, 90]) {
  const wide = framing({ ...setup, tilt, width: 1280, height: 720 })
  assert.equal(wide.span, 27)
  for (let x = -20; x <= 20; x++) {
    const uv = wide.project(x, 0, 0)
    assert(Math.abs(x / 48 - (uv[0] - 0.5)) < 1e-9)
  }
}
console.log('Framing, projected hulls, resize, near rejection and portrait preview passed')
