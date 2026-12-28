/** A fitted glove has two joints. The shaft drives the fingers and the cuff meets the forearm. */
import { closestRoll, planRoll } from '../../skills/realism-lab/scripts/twist.mjs'
import { Matrix4, Vector3, Quaternion } from 'three'

const up = new Vector3(0, 1, 0)
const along = new Vector3(0, 0, 1)
const rad = Math.PI / 180
const span = (a, b) => a.clone().sub(b)
const length = 0.0814
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x))

export function fitGlove(model) {
  const hand = model.bones.handR
  if (hand === undefined || model.bones.cuffR !== undefined) return model
  const { spec, geometry } = model
  const origin = spec.rests[hand]
  const cuff = spec.rests.length
  spec.joints.push('cuffR')
  spec.rests.push(origin.slice())
  spec.parents.push(hand)
  model.skin.push(new Matrix4())
  model.bones.cuffR = cuff
  const { links, position } = geometry.attributes
  let count = 0
  for (let i = 0; i < links.count; i++) {
    if (links.getX(i) !== hand) continue
    if (links.getZ(i)) throw Error('The right glove already has a corrective joint')
    // Fade onto the wrist side of the palm. Keep the fingers fixed around the shaft.
    const mm = position.getY(i) * model.scale * 1000 - origin[1]
    const t = clamp((mm + 66) / 57, 0, 1)
    links.setY(i, cuff)
    links.setZ(i, Math.round(t * t * (3 - 2 * t) * 255))
    count++
  }
  if (!count) throw Error('Missing glove')
  links.needsUpdate = true
  return model
}

export function approach(p, h, chain) {
  const pole = new Vector3(...p.slice(17, 20))
  const guide = chain(h.base, h.grip, pole, 0.307, 0.263 + length)
  const hint = span(guide.mid, h.grip).normalize().applyQuaternion(h.hand.clone().invert())
  const tilt = Math.asin(clamp(-hint.z, -1, 1))
  return { guide, turn: Math.atan2(-hint.x, hint.y), tilt, pitch: clamp(tilt, 7 * rad, 45 * rad) }
}

export function hold(p, h, chain, twist, goal = approach(p, h, chain)) {
  const { pitch, guide, turn } = goal
  const spin = twist ?? turn
  const rot = h.hand.clone().multiply(new Quaternion().setFromAxisAngle(along, spin))
  const outward = up.clone().applyQuaternion(rot)
  const blade = along.clone().applyQuaternion(h.hand)
  const socket = h.grip.clone().addScaledVector(outward, 0.081).addScaledVector(blade, -0.008)
  const wrist = h.grip
    .clone()
    .addScaledVector(outward, length * Math.cos(pitch))
    .addScaledVector(blade, -length * Math.sin(pitch))
  const arm = chain(h.base, wrist, span(guide.mid, h.base), 0.307, 0.263)
  return { arm, rot, socket, spin, pitch, wrist }
}

// Interpolating two valid poses can recreate a bad bend. Keep the shaft and
// project a violating glove roll back toward the elbow-guided one.
export function wear(p, h, chain, twist) {
  const goal = approach(p, h, chain)
  const given = hold(p, h, chain, twist, goal)
  const good = ({ arm, wrist }) =>
    arm.error <= 0.001 && span(arm.mid, arm.end).angleTo(span(wrist, h.grip)) <= 60 * rad
  if (twist === undefined || good(given)) return given
  const start = goal.turn
  const gap = Math.atan2(Math.sin(twist - start), Math.cos(twist - start))
  let lo = 0,
    hi = 1,
    result = hold(p, h, chain, start, goal)
  for (let i = 0; i < 9; i++) {
    const t = (lo + hi) * 0.5
    const test = hold(p, h, chain, start + t * gap, goal)
    if (good(test)) {
      lo = t
      result = test
    } else hi = t
  }
  return result
}

// A guide for the back of the glove from the previous pose and this clip only.
// Anticipate a turn about the shaft while the forearm still has room to move.
export function gloveTurn(p, previous, getPose, upper, chain, count = 5, rate = 16, bound = 60) {
  const h = upper(p),
    goal = approach(p, h, chain)
  if (!previous) return goal.turn
  const samples = []
  let orientation = previous.q.clone().multiply(new Quaternion().setFromAxisAngle(along, previous.twist))
  for (let i = 0; i < count; i++) {
    const pose = i === 0 ? p : getPose(i)
    if (!pose) break
    const u = i === 0 ? h : upper(pose)
    const { tilt, pitch, turn } = i === 0 ? goal : approach(pose, u, chain)
    // Start with a cone about the longer elbow-to-grip segment.
    const c =
      (Math.cos(bound * rad * 0.734) - Math.sin(tilt) * Math.sin(pitch)) /
      Math.max(0.0001, Math.cos(tilt) * Math.cos(pitch))
    const half = Math.min(2.3, Math.acos(clamp(c, -1, 1)))
    const carry = closestRoll(u.hand.clone().invert().multiply(orientation).toArray())
    orientation = u.hand
    if (!i && !getPose && Math.cos(carry - turn) >= Math.cos(rate * rad)) return turn
    samples.push({ angle: turn, half, carry })
    if (!getPose) break
  }
  const planned = planRoll(samples, rate * rad, 8).angle
  const turn = goal.turn
  const shift = Math.atan2(Math.sin(planned - turn), Math.cos(planned - turn))
  if (Math.abs(shift) < 1e-6) return turn
  // The real arm has a separate hand and can run out of reach. Recheck it.
  function within(t) {
    const { arm, wrist } = hold(p, h, chain, turn + t * shift, goal)
    return arm.error < 0.0003 && span(arm.mid, arm.end).angleTo(span(wrist, h.grip)) <= bound * rad
  }
  if (within(1)) return planned
  let lo = 0,
    hi = 1
  for (let i = 0; i < 5; i++) {
    const mid = (lo + hi) * 0.5
    if (within(mid)) lo = mid
    else hi = mid
  }
  return turn + lo * shift
}
// Keep the cloth under the upper plates near the shoulder and under the
// elbow guard near the joint. Leave the trim at its authored radius.
export function padSleeve(model) {
  const { links, position, paint } = model.geometry.attributes
  const mm = model.scale * 1000
  const smooth = (t) => clamp(t, 0, 1) ** 2 * (3 - 2 * clamp(t, 0, 1))
  for (let i = 0; i < links.count; i++) {
    const first = links.getX(i)
    if (first !== model.bones.upperR && first !== model.bones.upperL) continue
    const plate = first === model.bones.upperR ? model.bones.armourR : model.bones.armourL
    const base = model.spec.rests[first]
    const y = position.getY(i) * mm - base[1]
    const t = smooth((y + 267) / 110)
    links.setY(i, plate)
    links.setZ(i, Math.round(t * 255))
    if (Math.round(paint.getW(i) * 255) !== 2) continue
    const radius = 0.842 - 0.19 * smooth((-269 - y) / 57)
    const x = base[0] + (position.getX(i) * mm - base[0]) * radius
    const z = base[2] + (position.getZ(i) * mm - base[2]) * radius
    const height = base[1] + Math.min(y, 0) + 0.68 * Math.max(0, y)
    position.setXYZ(i, Math.round(x / mm), Math.round(height / mm), Math.round(z / mm))
  }
  links.needsUpdate = position.needsUpdate = true
}
