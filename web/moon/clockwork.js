/** Model parts have an identity orientation at bind. Units are centimetres. */
import { Matrix4, Object3D, Quaternion, Vector3 } from 'three'
import { marker, twoLink } from '../../skills/realism-lab/scripts/stride.mjs'
import { shortest } from './drive.js'

const Y = new Vector3(0, 1, 0),
  Z = new Vector3(0, 0, 1)
const watch = new Vector3(0, Math.cos(0.211), -Math.sin(0.211))
const delta = (a, b, t) => a + t * (b - a)
const angle = (a, b, t) => a + t * shortest(b - a)
const radians = Math.PI / 180
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))

function basis(first, last, hinge) {
  const y = last.clone().sub(first).normalize()
  const x = y.clone().cross(hinge).normalize()
  if (x.lengthSq() < 0.5) throw Error('A rigid link needs a hinge plane')
  const m = new Matrix4().makeBasis(x, y, hinge)
  return new Quaternion().setFromRotationMatrix(m).normalize()
}
function hinges(hip, knee, end) {
  const axis = end.clone().sub(hip).cross(Y).normalize()
  return [basis(hip, knee, axis), basis(knee, end, axis)]
}

export function snapshot(r, feet) {
  return {
    x: r.x,
    z: r.z,
    yaw: r.yaw,
    rise: r.rise || 0,
    feet: feet.map((f) => ({
      hip: f.hip.slice(),
      knee: f.knee.slice(),
      foot: f.foot.slice(),
      goal: f.goal.slice(),
      planted: f.planted,
      yaw: f.yaw,
      limited: f.limited,
    })),
  }
}

/** Interpolate the anchors in the support frame, then solve at presentation time. */
export function present(legs, a, b, t) {
  if (!a || t >= 1 || a === b) return b
  if (t <= 0) return a
  const root = {
    x: delta(a.x, b.x, t),
    z: delta(a.z, b.z, t),
    yaw: angle(a.yaw, b.yaw, t),
    rise: delta(a.rise, b.rise, t),
  }
  root.feet = legs.map((leg, i) => {
    const u = a.feet[i],
      v = b.feet[i]
    const hip = marker(root, leg.hip)
    hip[1] += root.rise
    const goal = u.goal.map((n, j) => delta(n, v.goal[j], t))
    return {
      hip,
      goal,
      planted: u.planted && v.planted,
      yaw: angle(u.yaw, v.yaw, t),
      ...twoLink(hip, goal, leg.lengths),
    }
  })
  return root
}

/** All parts remain siblings for drawing. A writer can reparent them on export. */
export class Clockwork {
  constructor(pivots, legs, parts = {}, root = new Object3D()) {
    this.root = root
    this.parts = parts
    this.legs = legs
    this.pivots = pivots
    for (const [name, at] of Object.entries(pivots)) {
      const obj = parts[name] ?? (parts[name] = new Object3D())
      obj.name = name
      obj.position.fromArray(at)
      obj.quaternion.identity()
      if (obj.parent !== root) root.add(obj)
    }
    this.joints = legs.map(({ name }) => {
      const upper = parts['Femur' + name],
        lower = parts['Shin' + name],
        toe = parts['Foot' + name]
      const [a, b] = hinges(upper.position, lower.position, toe.position)
      return { upper, lower, toe, ub: a.invert(), lb: b.invert() }
    })
  }

  pose(state, { open = 0, wind = 0, time = 0, feel = 0 } = {}) {
    const { root, parts, pivots } = this
    root.position.set(state.x, state.rise || 0, state.z)
    root.quaternion.setFromAxisAngle(Y, state.yaw)
    const undo = root.quaternion.clone().invert()
    for (let i = 0; i < this.legs.length; i++) {
      const { upper, lower, toe, ub, lb } = this.joints[i]
      const { hip, knee, foot, yaw } = state.feet[i]
      upper.position.fromArray(hip).sub(root.position).applyQuaternion(undo)
      lower.position.fromArray(knee).sub(root.position).applyQuaternion(undo)
      toe.position.fromArray(foot).sub(root.position).applyQuaternion(undo)
      const [a, b] = hinges(upper.position, lower.position, toe.position)
      upper.quaternion.copy(a).multiply(ub).normalize()
      lower.quaternion.copy(b).multiply(lb).normalize()
      toe.quaternion.setFromAxisAngle(Y, yaw - state.yaw)
    }
    const lift = 0.72 * smooth(open / 0.36)
    const turn = radians * smooth((open - 0.36) / 0.64)
    parts.Lift.position.y = pivots.Lift[1] + lift
    for (const s of [-1, 1]) {
      const side = s < 0 ? 'L' : 'R'
      const wing = parts['Wing' + side]
      wing.position.y = pivots['Wing' + side][1] + lift
      wing.quaternion
        .setFromAxisAngle(Y, s * 48 * turn)
        .multiply(new Quaternion().setFromAxisAngle(Z, s * 32 * turn))
      const whisker = parts['Feel' + side]
      whisker.rotation.set(
        feel * 0.064 * Math.sin(2.7 * time + s),
        feel * 0.092 * Math.sin(4.2 * time + s * 1.2),
        0,
        'YXZ',
      )
    }
    parts.Minute.quaternion.setFromAxisAngle(watch, -time * 0.125)
    parts.Hour.quaternion.setFromAxisAngle(watch, (-time * 0.125) / 12)
    parts.Spring.rotation.y = wind
    parts.Idler.rotation.y = (-wind * 22) / 13
    parts.Escape.rotation.y = (wind * 22) / 21
    return root
  }
}
