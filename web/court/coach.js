/** Do not delay or generate gameplay inputs here. Times are last observed ages. */
import { openToCut } from './bout.js'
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
    forward,
    side,
    incoming: yawAngle(angleTo(b, a) - b.yaw),
  }
}
