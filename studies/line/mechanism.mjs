/** Check transformed triangles of both sets of outside motion throughout a revolution. */
import { Box3, Vector3 } from 'three'
import assert from 'node:assert/strict'
import { locomotive } from '../../web/line/pose.mjs'
import { gear } from '../../web/line/drive.mjs'
import { parts, hits, mm } from './solids.mjs'
import { home, engine } from '../../web/line/rail.mjs'

const model = process.argv.includes('--small') ? 'engine-s' : 'engine'
const { bodies, rig } = await parts(model)
const steps = process.argv.includes('--quick') ? 16 : 720
const bounds = new Box3(),
  v = new Vector3()
const collisions = new Map()
const quiet = process.argv.includes('--quiet')

// An axle penetrates its hub and a pin penetrates its bearing. Limit these
// designed attachments to a small cylinder at the moving attachment point.
// Any other crossing of triangle surfaces is an error.
function inSocket(a, b, p, near, far) {
  const { x, y, z } = p
  const side = z < 0 ? 'f' : 'n'
  const g = z < 0 ? far : near
  const wheel = a.startsWith('tyre') ? a : b
  const which = Number(wheel.slice(-1))
  const at = (px, py, r, lo, hi) =>
    Math.hypot(x - px, y - py) <= r + 0.009 && Math.abs(z) >= lo - 0.009 && Math.abs(z) <= hi + 0.009
  const shaft = (low, high) =>
    x >= low - 0.009 && x <= high + 0.009 && Math.hypot(y - 10.5, Math.abs(z) - 14.41) <= 0.37
  if (a === 'frame') {
    if (b === 'shaft' + side) return shaft(-34.25, -33.7)
    return b === 'tyre' + side + which && at((which * 2 - 1) * 20.5, 10.5, 1.65, 7.88, 7.92)
  }
  if (a === 'tyre' + side + which && b === 'twin' + side)
    return at(g.pins[which], 10.5 + g.y, 0.95, 11.85, 12.45)
  if (a === 'twin' + side && b === 'main' + side) return at(g.pins[1], 10.5 + g.y, 0.84, 14.88, 15.54)
  if (a === 'slide' + side && b === 'shaft' + side) return shaft(g.slide - 1.23, g.slide - 0.95)
  if (a === 'slide' + side && b === 'main' + side) return at(g.slide, 10.5, 0.76, 14.88, 15.31)
  return false
}
let unsupported = 0,
  worst = 0
for (let k = 0; k < steps; k++) {
  const angle = (k * Math.PI * 2) / steps
  const pose = { x: 0, z: 0, angle: 0, station: home - 10.5 * angle }
  locomotive(rig, pose)
  const near = gear(pose, 1),
    far = gear(pose, -1)
  for (const [i, a] of bodies.entries()) {
    if (i > 0 || !k) {
      const p = a.geo.attributes.position
      let tread = Infinity
      for (let j = 0; j < p.count; j++) {
        v.fromBufferAttribute(p, j).applyMatrix4(a.matrix)
        bounds.expandByPoint(v)
        if (a.name.startsWith('tyre') && Math.abs(v.z) > 9.63 && Math.abs(v.z) < 9.92)
          tread = Math.min(tread, v.y)
      }
      if (a.name.startsWith('tyre')) {
        if (!Number.isFinite(tread) || tread < -0.002 || tread > 0.044) unsupported++
        worst = Math.max(worst, tread)
      }
    }
    for (let j = i + 1; j < bodies.length; j++) {
      const b = bodies[j],
        key = a.name + ' / ' + b.name
      let found = false
      hits(a, b, (line) => {
        let record = collisions.get(key)
        if (!record) {
          record = { box: new Box3(), ticks: 0, intersections: 0 }
          collisions.set(key, record)
        }
        for (const p of [line.start, line.end]) {
          if (!inSocket(a.name, b.name, p, near, far)) throw Error([key, k, ...p.toArray()].join(' '))
          record.box.expandByPoint(p)
        }
        if (!found) record.ticks++
        found = true
        record.intersections++
        return false
      })
    }
  }
}
console.log(model, steps, 'extents', mm(bounds), 'tread gap', worst, 'mm')
const allowed = new Box3(
  new Vector3(-engine.rim, -0.553, -engine.width / 2),
  new Vector3(engine.rim, 52, engine.width / 2),
)
assert(allowed.containsBox(bounds))
assert.equal(unsupported, 0)
assert.equal(collisions.size, 16)
for (const [id, value] of collisions) {
  if (!quiet) console.log(id, value.ticks, value.intersections, mm(value.box))
  assert.equal(value.ticks, steps)
}
