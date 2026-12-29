/** Does the actuator reach the moving surface, and is its signed motion correct? */
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'
import { parts, hits, mm } from './solids.mjs'
import { paddle } from '../../web/line/pose.mjs'

const n = process.argv.includes('--quick') ? 24 : 720
for (const suffix of ['', '-s']) {
  const load = async (key) => (await parts(key + suffix)).bodies[0]
  const { bodies, rig } = await parts('wheel' + suffix)
  const [wheel] = bodies
  const creek = await load('water'),
    mill = await load('mill'),
    bed = await load('earth')
  const at = new Vector3(...rig.userData.rests[rig.userData.bones.paddle])
  const ref = at.clone().add(new Vector3(0, -27, 0))
  const below = new Box3(),
    mismatch = {}
  let touched = 0,
    worst = Infinity
  for (let k = 0; k < n; k++) {
    const time = (12 * k) / n
    paddle(rig, time)
    const tip = ref.clone().applyMatrix4(wheel.matrix)
    assert.ok(Math.abs(tip.distanceTo(at) - 27) < 1e-6)
    paddle(rig, time + 0.0001)
    const v = ref.clone().applyMatrix4(wheel.matrix).sub(tip).multiplyScalar(1e4)
    if (tip.y < -17) worst = Math.min(worst, v.z)
    paddle(rig, time)
    for (const [name, surface] of Object.entries({ mill, bed, creek })) {
      let p
      const hit = hits(wheel, surface, (line) => {
        p = line.start.clone()
        return true
      })
      if (name === 'creek') {
        if (hit) {
          below.expandByPoint(p)
          touched++
        }
      } else if (hit) {
        mismatch[name] ??= { first: p.toArray(), count: 0 }
        mismatch[name].count++
      }
    }
  }
  console.log(suffix, n, touched, +worst.toFixed(3), mm(below), mismatch)
  // Two negative controls: put a cheek inside a bearing and reverse the flow.
  paddle(rig, 0.01)
  const reverse = ref.clone().applyMatrix4(wheel.matrix)
  paddle(rig, -0.01)
  assert.ok(reverse.z > ref.z && ref.clone().applyMatrix4(wheel.matrix).z < ref.z)
  paddle(rig, 0)
  wheel.matrix.elements[12] -= 7
  assert.ok(hits(wheel, mill))
  if (!process.argv.includes('--inspect')) {
    assert.deepEqual(mismatch, {})
    assert.equal(touched, n)
    assert.ok(worst > 12)
  }
}
