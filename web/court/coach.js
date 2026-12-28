/** Do not delay or generate gameplay inputs here. Times are last observed ages. */
import { openToCut, stepClearance } from './bout.js'
import { angleTo, gap, yawAngle, actions } from './motion.js'

export function preview({ key, move, age, hero, held, pending, dist, forward, side, incoming }) {
  if (pending !== '-') return false
  if (key === 'slash') {
    const counter = hero === 'answer' && held < 22
    return (
      (hero === '-' || hero === 'answer') &&
      dist <= (counter ? 2.1 : 2.57) &&
      age <= actions[move].finish - 33
    )
  }
  if (hero !== '-') return false
  if (key === 'ward') return age >= 39 && age <= 77 && dist <= 2.4
  const n = Math.hypot(forward, side)
  return (
    age >= 66 &&
    age <= 107 &&
    (n <= 0.23 || forward / n <= 0.8) &&
    dist <= 3 &&
    Math.abs(incoming) < 0.42
  )
}

export function decision(g, { forward = 0, side = 0 } = {}) {
  const a = g.player,
    b = g.enemy
  const key = openToCut(b)
    ? 'slash'
    : b.action === 'cross'
      ? 'ward'
      : b.action === 'high'
        ? 'slip'
        : null
  if (g.status !== 'fight' || !key || b.hit) return null
  return {
    key,
    move: b.action,
    age: b.age,
    hero: a.action || '-',
    held: a.age,
    pending: g.reply.pending?.value.cmd || '-',
    dist: gap(a, b),
    drift: a.vx * Math.cos(a.yaw) - a.vz * Math.sin(a.yaw),
    push: a.vx * Math.sin(a.yaw) + a.vz * Math.cos(a.yaw),
    forward,
    side,
    incoming: yawAngle(angleTo(b, a) - b.yaw),
  }
}
// A diagonal step towards the opponent has a smaller margin than a retreat.
export function directed(state) {
  const { key, hero, pending, age, dist, incoming, drift, push, side, forward } = state
  if (key !== 'slip') return preview(state) && (key !== 'slash' || dist <= 2.53)
  if (pending !== '-' || hero !== '-' || dist > 3 || Math.abs(incoming) >= 0.42) return false
  const n = Math.hypot(forward, side)
  if (n <= 0.23) return age >= (Math.hypot(drift, push) < 0.001 ? 65 : 66) && age <= 107
  const direction = forward / n
  if (direction < -0.4) return age >= 59 && age <= 108
  if (direction <= 0.5) return age >= 64 && age <= 107
  if (direction <= 0.78) return age >= 65 && age <= 105
  if (direction <= 0.92) return age >= 71 && age <= 100
  return false
}
export function room(g, p, border = 0.51) {
  if (p.key !== 'slip') return directed(p)
  return (
    p.age >= 56 && p.age <= 115 && p.hero === '-' && p.pending === '-' && stepClearance(g, p) >= border
  )
}
