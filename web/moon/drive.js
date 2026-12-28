import { approachXZ, StepBanks } from '../../skills/realism-lab/scripts/stride.mjs'
import { slideDisk } from '../../skills/realism-lab/scripts/motor.mjs'
import { clipPlanes, velocityAfterSlide } from '../../skills/realism-lab/scripts/planes.mjs'

export function shortest(a) {
  return Math.atan2(Math.sin(a), Math.cos(a))
}

export function makeWalker(legs, pose, { hz = 120, first = 0, tuck = 0, cadence = 15 } = {}) {
  const rig = legs.map((l) => ({
    ...l,
    foot: l.foot.map((v, i) => (i === 1 ? v : v + (l.hip[i] - v) * tuck)),
  }))
  return new StepBanks(rig, pose, { swingTicks: hz / cadence, historyTicks: hz / 30, lift: 0.28, first })
}

/** State is in centimetres. Only the actual post-slide pose goes to the feet. */
export function steer(
  s,
  request,
  dt,
  boxes,
  { radius = 3.8, turn = 5, brake = 270, move = slideDisk, response = 'history' } = {},
) {
  const aim = request[0] !== 0 || request[1] !== 0
  const cap = aim ? 270 : brake
  const v = cap === Infinity ? request.slice() : approachXZ(s.v, request, cap * dt)
  const x = s.x,
    z = s.z
  const m = move(x, z, v[0] * dt, v[1] * dt, radius, boxes)
  if (aim) {
    const target = Math.atan2(-request[0], -request[1])
    const a = shortest(target - s.yaw)
    s.yaw += Math.min(turn * dt, Math.max(-turn * dt, a))
  }
  s.x = m.x
  s.z = m.z
  if (m.blocked || m.exhausted) s.v = [0, 0]
  else if (response === 'combined') {
    const out = velocityAfterSlide(v[0], v[1], m)
    s.v = [out.x, out.z]
  } else if (response === 'terminal') {
    const out = clipPlanes(v[0], v[1], m.contacts)
    s.v = [out.x, out.z]
  } else if (response === 'travel') {
    s.v = [(s.x - x) / dt, (s.z - z) / dt]
  } else if (response === 'history') {
    for (const hit of m.hits) {
      const d = Math.min(0, hit.x * v[0] + hit.z * v[1])
      v[0] -= d * hit.x
      v[1] -= d * hit.z
    }
    s.v = v
  } else throw Error('Unrecognized movement response')
  return m
}
