import assert from 'node:assert/strict'
import { Quaternion, Vector3 } from 'three'
import { swing, sweepBounds, targetBounds, overlapBounds } from '../skills/realism-lab/scripts/swing.mjs'

let state = 6481031
const random = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
const v = (r = 1) => Array.from({ length: 3 }, () => r * (2 * random() - 1))
const zero = [0, 0, 0],
  axis = [0, 0, 1]
const spec = {
  hub: zero,
  move: zero,
  turn: Math.PI,
  axis,
  blade: { a: [1, 0, 0], b: [0.95, 0, 0], radius: 0.02 },
}
const obstacle = { a: [0, 1, 0], b: [0, 1, 0], radius: 0.05 }
assert(overlapBounds(sweepBounds(spec), targetBounds(obstacle)))
assert.equal(swing({ ...spec, target: obstacle }).trace().state, 'hit')
assert.throws(() => sweepBounds({ ...spec, turn: 2 * Math.PI + 0.0001 }))
assert.throws(() => sweepBounds({ ...spec, axis: zero }))
assert.throws(() => targetBounds({ ...obstacle, radius: -0.0001 }))
assert.throws(() => targetBounds({ ...obstacle, b: [0, 1, NaN] }))

function check({ hub, move, turn, axis, blade }, bounds) {
  const pivot = new Vector3().fromArray(hub)
  const axis3 = new Vector3().fromArray(axis).normalize()
  const q = new Quaternion()
  const out = new Vector3()
  for (let i = 0; i <= 16; i++) {
    const t = i / 16
    q.setFromAxisAngle(axis3, t * turn)
    for (const p of [blade.a, blade.b]) {
      out.fromArray(p).applyQuaternion(q).add(pivot)
      for (let k = 0; k < 3; k++) {
        const c = out.getComponent(k) + move[k] * t
        assert(c - blade.radius >= bounds.min[k] && c + blade.radius <= bounds.max[k])
      }
    }
  }
}
let rejected = 0,
  contact = 0,
  wasted = 0
for (let i = 0; i < 24576; i++) {
  const radius = random() * 0.12
  const attack = {
    hub: v(1.9),
    move: v(i % 5 ? 0.13 : 2.1),
    turn: i % 16 === 0 ? 2 * Math.PI : i % 16 === 1 ? 0 : (random() - 0.5) * (i % 7 ? 1.3 : 11.8),
    axis: v(),
    blade: { a: v(), b: v(), radius },
  }
  const hub = v(1.7),
    off = () => hub.map((x) => x + random() - 0.5)
  const spin =
    i % 4 ? { hub, axis: v(), turn: (2 * random() - 1) * (i % 3 ? 0.35 : Math.PI) } : undefined
  const target = { a: off(), b: off(), radius: random() * 0.22, spin, move: v(i % 4 ? 0.17 : 1.7) }
  if (i % 7 === 0) target.a = target.b
  if (i % 11 === 0) attack.blade.b = attack.blade.a
  const a = sweepBounds(attack),
    b = targetBounds(target)
  check(attack, a)
  const shift = (arr) => arr.map((x, j) => x - (spin ? hub[j] : 0))
  check(
    {
      ...(spin ?? { hub: zero, axis, turn: 0 }),
      move: target.move,
      blade: { a: shift(target.a), b: shift(target.b), radius: target.radius },
    },
    b,
  )
  const r = swing({ ...attack, target }).trace({ budget: 192 })
  const reject = !overlapBounds(a, b)
  if (reject) assert.equal(r.state, 'clear')
  rejected += +reject
  contact += Number(r.state === 'hit')
  wasted += Number(!reject && r.state === 'clear')
}
console.log(24576, 'turning pairs', rejected, 'rejected', contact, 'hits', wasted, 'clear after tracing')
