/** Reuse the published underframe for every load. Check supports and clearance at both qualities. */
import { Box3, Vector3 } from 'three'
import assert from 'node:assert/strict'
import { parts, hits, mm } from './solids.mjs'
import { wheelset, drawbar } from '../../web/line/pose.mjs'
import { wagon, pinLength } from '../../web/line/rail.mjs'
import { wagons } from '../../web/line/yard.mjs'

const allowed = new Box3(
  new Vector3(-wagon.rim, -0.553, -wagon.width / 2),
  new Vector3(wagon.rim, 44, wagon.width / 2),
)
const steps = process.argv.includes('--quick') ? 16 : 720
for (const suffix of ['', '-s']) {
  const { bodies, rig } = await parts('wagon' + suffix)
  const [car, ...axles] = bodies
  assert.equal(bodies.length, 3)
  const box = car.box.clone(),
    v = new Vector3()
  let worst = 0,
    triangles = 0
  for (const letter of wagons) {
    const {
      bodies: [prop],
      spec,
    } = await parts('goods-' + letter + suffix)
    assert(prop.box.min.y <= car.box.max.y)
    assert(prop.box.min.y > 16)
    assert(hits(car, prop))
    triangles += spec.indexCount / 3
    box.union(prop.box)
  }
  for (let i = 0; i < steps; i++) {
    wheelset(rig, {
      x: 0,
      z: 0,
      angle: 0,
      half: wagon.span / 2,
      station: (2 * Math.PI * wagon.r * i) / steps,
    })
    for (const [j, a] of axles.entries()) {
      const entry = ((2 * j - 1) * wagon.span) / 2
      let sockets = 0
      hits(car, a, (line) => {
        for (const p of [line.start, line.end]) {
          assert(Math.hypot(p.x - entry, p.y - wagon.r) < 0.96)
          assert(Math.abs(p.z) >= 11.12 && Math.abs(p.z) < 11.72)
          sockets |= p.z > 0 ? 1 : 2
        }
        return false
      })
      assert.equal(sockets, 3)
      const p = a.geo.attributes.position
      const treads = [Infinity, Infinity]
      for (let k = 0; k < p.count; k++) {
        v.fromBufferAttribute(p, k).applyMatrix4(a.matrix)
        box.expandByPoint(v)
        if (Math.abs(v.z) < 9.61 || Math.abs(v.z) > 9.9) continue
        const side = v.z < 0 ? 0 : 1
        treads[side] = Math.min(treads[side], v.y)
      }
      for (const tread of treads) {
        assert(tread > -0.002 && tread < 0.047)
        worst = Math.max(worst, tread)
      }
    }
  }
  assert(allowed.containsBox(box))
  console.log(
    suffix || 'full',
    wagons.length,
    'payloads',
    triangles,
    'triangles',
    steps,
    'poses',
    mm(box),
    'outer tread',
    worst,
  )
}
const bar = await parts('link')
for (let i = 0; i < 360; i++) {
  const angle = (i * Math.PI) / 180
  const a = [-23, 16],
    b = [a[0] + pinLength * Math.cos(angle), a[1] + pinLength * Math.sin(angle)]
  drawbar(bar.rig, a, b)
  bar.rig.updateMatrixWorld()
  for (const [j, p] of [a, b].entries()) {
    const point = new Vector3((j - 0.5) * pinLength, 0, 0).applyMatrix4(bar.rig.matrixWorld)
    assert(Math.hypot(point.x - p[0], point.z - p[1]) < 1e-6)
  }
}
