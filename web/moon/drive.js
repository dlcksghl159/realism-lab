import { approachXZ, StepBanks } from '../../skills/realism-lab/scripts/stride.mjs'
import { slideDisk } from '../../skills/realism-lab/scripts/motor.mjs'

export function shortest(a) {
  return Math.atan2(Math.sin(a), Math.cos(a))
}

export function makeWalker(legs, pose, { hz = 120, first = 0 } = {}) {
  return new StepBanks(legs, pose, { swingTicks: hz / 15, historyTicks: hz / 30, lift: 0.28, first })
}

/** State is in centimetres. Only the actual post-slide pose goes to the feet. */
export function steer(s, request, dt, boxes, { radius = 3.8, turn = 5, brake = 270 } = {}) {
  const aim = request[0] !== 0 || request[1] !== 0
  const cap = aim ? 270 : brake
  const v = cap === Infinity ? request.slice() : approachXZ(s.v, request, cap * dt)
  const x = s.x,
    z = s.z
  const m = slideDisk(x, z, v[0] * dt, v[1] * dt, radius, boxes)
  if (aim) {
    const target = Math.atan2(-request[0], -request[1])
    const a = shortest(target - s.yaw)
    s.yaw += Math.min(turn * dt, Math.max(-turn * dt, a))
  }
  s.x = m.x
  s.z = m.z
  for (const hit of m.hits) {
    const d = Math.min(0, hit.x * v[0] + hit.z * v[1])
    v[0] -= d * hit.x
    v[1] -= d * hit.z
  }
  s.v = m.blocked || m.exhausted ? [0, 0] : v
  return m
}
