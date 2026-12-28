/** Express two rigid poses as the local span used by the portable query. */
import { Vector3 } from 'three'
import {
  swing,
  sweepBounds,
  targetBounds,
  overlapBounds,
} from '../../skills/realism-lab/scripts/swing.mjs'

export function moving(base, end) {
  const delta = end.q.clone().multiply(base.q.clone().invert()).normalize()
  const h = Math.hypot(delta.x, delta.y, delta.z)
  const sign = delta.w < 0 ? -1 : 1
  return {
    hub: base.p.toArray(),
    move: end.p.clone().sub(base.p).toArray(),
    turn: 2 * Math.atan2(h, Math.abs(delta.w)),
    axis: h > 1e-14 ? [(sign * delta.x) / h, (sign * delta.y) / h, (sign * delta.z) / h] : [0, 1, 0],
    q: base.q,
  }
}
export function blade(f, shape) {
  const { a, b, radius } = shape
  return {
    a: a.clone().applyQuaternion(f.q).toArray(),
    b: b.clone().applyQuaternion(f.q).toArray(),
    radius,
  }
}
export function obstacle(f, shape) {
  const v = blade(f, shape)
  return {
    a: v.a.map((x, i) => x + f.hub[i]),
    b: v.b.map((x, i) => x + f.hub[i]),
    move: f.move,
    radius: v.radius,
    spin: { axis: f.axis, hub: f.hub, turn: f.turn },
  }
}
function point(f) {
  return new Vector3(0, -0.008 * f + 0.051 * f * f, 0.122 + 0.804 * f)
}
export const steel = [0, 0.34, 0.69].map((start, i) => ({
  a: point(start),
  b: point([0.34, 0.69, 1][i]),
  radius: [0.0216, 0.0203, 0.0178][i],
}))
export const body = { a: new Vector3(0, 0.608, 0), b: new Vector3(0, 1.418, 0), radius: 0.232 }

export function cutSpan(prev, current, otherPrev, otherCurrent, guard = false, from = 0, to = 1) {
  const f = moving(prev, current)
  const target = guard
    ? steel.map((piece) => obstacle(moving(otherPrev, otherCurrent), piece))
    : [
        {
          a: otherPrev.p.clone().add(body.a).toArray(),
          b: otherPrev.p.clone().add(body.b).toArray(),
          move: otherCurrent.p.clone().sub(otherPrev.p).toArray(),
          radius: body.radius,
        },
      ]
  return tracePieces(f, target, steel, from, to)
}

export function tracePieces(f, target, segments, from = 0, to = 1, prune = false) {
  const boxes = prune ? target.map(targetBounds) : null
  let first = null,
    pending = Infinity,
    samples = 0
  for (let i = 0; i < segments.length; i++) {
    const piece = blade(f, segments[i])
    const bounds = prune ? sweepBounds({ ...f, blade: piece }) : null
    for (let j = 0; j < target.length; j++) {
      if (bounds && !overlapBounds(bounds, boxes[j])) continue
      const hit = swing({ ...f, blade: piece, target: target[j] }).trace({
        start: from,
        end: first?.phase ?? to,
        tolerance: 0.00002,
        budget: 128,
      })
      samples += hit.samples
      if (hit.state === 'clear') continue
      if (!hit.precise) pending = Math.min(pending, hit.window[0])
      if (hit.state === 'hit' && (!first || hit.contact.phase < first.phase)) {
        first = { ...hit.contact, from: hit.window[0], part: i, other: j }
      }
    }
  }
  return { first, samples, unresolved: pending < (first?.phase ?? Infinity) }
}
