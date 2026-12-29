import { Matrix4 } from 'three'
import { gear } from './drive.mjs'
import { wagon } from './rail.mjs'
import { switches, swing } from './points.mjs'

const back = new Matrix4()
function joint(object, name, x, y, angle, scale = 1) {
  const { skin, bones, rests } = object.userData
  const index = bones[name]
  const [px, py, pz] = rests[index]
  const m = skin[index]
  m.makeRotationZ(angle)
  m.elements[0] *= scale
  m.elements[1] *= scale
  m.setPosition(x, y, pz)
  m.multiply(back.makeTranslation(-px, -py, -pz))
}
export function place(object, pose) {
  object.position.set(pose.x, 0, pose.z)
  object.rotation.y = -pose.angle
}
export function locomotive(object, pose) {
  place(object, pose)
  for (const sign of [-1, 1]) {
    const side = sign < 0 ? 'f' : 'n'
    const g = gear(pose, sign)
    joint(object, 'tyre' + side + 0, -20.5, 10.5, g.angle)
    joint(object, 'tyre' + side + 1, 20.5, 10.5, g.angle)
    joint(object, 'twin' + side, g.x, 10.5 + g.y, 0)
    joint(object, 'main' + side, (g.slide + g.pins[1]) * 0.5, 10.5 + g.y * 0.5, g.connecting)
    joint(object, 'slide' + side, g.slide, 10.5, 0)
    joint(object, 'shaft' + side, -34.25, 10.5, 0, 33.29 + g.slide)
  }
}
export function wheelset(object, pose) {
  place(object, pose)
  for (let a = 0; a < 2; a++) {
    const s = a * 2 - 1
    joint(object, 'axle' + a, s * wagon.span * 0.5, wagon.r, -(pose.station + s * pose.half) / wagon.r)
  }
}
export function drawbar(object, a, b) {
  object.position.set((a[0] + b[0]) * 0.5, 11.85, (a[1] + b[1]) * 0.5)
  object.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0])
}
export function lineUp(object, points) {
  const { skin, bones, rests } = object.userData
  function pivot(name, angle, lever = false) {
    const j = bones[name],
      p = rests[j]
    const m = skin[j]
    if (lever) m.makeRotationZ(angle)
    else m.makeRotationY(-angle)
    m.setPosition(...p).multiply(back.makeTranslation(-p[0], -p[1], -p[2]))
  }
  for (const { i, sign, angle } of switches) {
    const t = points[i]
    pivot('straight' + i, sign * t * swing)
    pivot('curved' + i, -sign * (1 - t) * swing)
    pivot('frog' + i, angle * t)
    pivot('lever' + i, sign * (2 * t - 1) * 0.568, true)
    skin[bones['bar' + i]].makeTranslation(0, 0, sign * (1 - 2 * t) * 1.31)
  }
}
/** Undershot wheel. At the lowest point a negative X rotation carries a blade downstream (+Z). */
export function paddle(object, seconds) {
  const { skin, bones, rests } = object.userData
  const i = bones.paddle,
    [x, y, z] = rests[i]
  skin[i]
    .makeRotationX((-seconds * Math.PI) / 6)
    .setPosition(x, y, z)
    .multiply(back.makeTranslation(-x, -y, -z))
}
