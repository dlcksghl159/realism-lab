import assert from 'node:assert/strict'
import { card, pinhole, parallax, planeDepth, limit } from '../skills/realism-lab/scripts/viewcard.mjs'
function close(x, y) {
  assert(Math.abs(x - y) < 1e-8, [x, y].join(' '))
}
const eye = { x: 3, y: -8, z: 16, f: 1024 }
for (const x of [1, 3, 10])
  for (const y of [-8, 0, 3])
    for (const z of [-4, 1, 4]) {
      const p = { x, y, z }
      for (const plane of [0, 4, 6]) {
        const b = card(p, eye, plane)
        for (const yaw of [0, 20, -25, 13])
          for (const f of [128, 1024]) {
            const c = { ...eye, f, yaw }
            const q = pinhole(p, c),
              r = pinhole(b, c)
            close(q.x, r.x)
            close(q.y, r.y)
          }
        for (const dx of [-4, 0, 5]) {
          const c = { ...eye, x: eye.x + dx }
          const q = pinhole(p, c),
            r = pinhole(b, c)
          close(Math.abs(q.x - r.x), parallax(eye.f, dx, eye.z - p.z, eye.z - plane))
          close(q.y, r.y)
        }
      }
    }
close(planeDepth(5, 20), 8)
assert.equal(limit(150, 1, 5, 5), Infinity)
assert.equal(limit(150, 0, 5, 15), 0)
close(limit(150, 1, 5, 15), 0.1)
for (const b of [0.02, 0.25, 1, 12]) {
  const d = limit(1024, b, 60, 180)
  for (const z of [60, 180]) close(parallax(1024, d, z, planeDepth(60, 180)), b)
}
for (const invalid of [NaN, Infinity, 0, -1]) {
  assert.throws(() => planeDepth(invalid, 1))
  assert.throws(() => parallax(40, 0, 1, invalid))
  assert.throws(() => pinhole({ x: 0, y: 1, z: 0 }, { z: 4, f: invalid }))
}
assert.throws(() => planeDepth(9, 8))
assert.throws(() => pinhole({ x: 0, y: 1, z: 2 }, { z: 1, f: 100 }))
assert.throws(() => card({ x: 0, y: 1, z: 2 }, eye, 16))
assert.throws(() => limit(50, -1, 1, 3))
console.log('Fixed eye, lateral shifts, equal-depth and degenerate cases pass.')
