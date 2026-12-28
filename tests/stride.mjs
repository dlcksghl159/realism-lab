/** Geometry, invariants and an independent replay against the research harness. */
import assert from 'node:assert/strict'
import {
  StepBanks,
  approachXZ,
  marker,
  projectStep,
  swing,
  twoLink,
} from '../skills/realism-lab/scripts/stride.mjs'
import { clipPlanes, slideContacts, velocityAfterSlide } from '../skills/realism-lab/scripts/planes.mjs'
import { legs, run } from '../studies/moon/tripod.mjs'
import { integrate, neutral } from '../studies/moon/paths.mjs'
import { steer } from '../web/moon/drive.js'

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, String(a) + ' vs ' + b)
const point = (a, b, eps) => {
  assert.equal(a.length, b.length)
  a.forEach((n, i) => near(n, b[i], eps))
}
const distance = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]))
const xy = ({ x, z }) => [x, z]
const angle = (degrees) => (degrees * Math.PI) / 180
const box = (x, z, u, v) => ({ min: [x, 0, z], max: [u, 1, v] })

const foot = [0.7, 1, -1]
for (const rate of [0, 0.00000003, 0.01, -0.1, -3, 5, 10]) {
  const before = { x: -3, z: 3, yaw: Math.PI - 0.01 }
  const twist = [3, -7, rate]
  const now = integrate(before, twist, 0.04)
  if (now.yaw > Math.PI) now.yaw -= 2 * Math.PI
  for (const horizon of [0, 0.25, 0.75, 1, 1.5, 3, 6]) {
    const expected = marker(integrate(before, twist, 0.04 * (1 + horizon)), foot)
    point(projectStep(before, now, foot, horizon), expected)
  }
}
point(projectStep(neutral(), { x: 0, z: 0, yaw: Math.PI / 2 }, [1, 0, 0], 1, false), [-1, 0, -2])
point(approachXZ([0, 0], [3, -4], 2), [1.2, -1.6])
point(approachXZ([3, -4], [0, 0], 6), [0, 0])
point(swing([1, 0, 1], [3, 0, -1], 0.5, 0.28), [2, 0.28, 0])
const p = [1, 2, 3]
for (const lengths of [
  [2, 1],
  [1, 2],
  [2, 2],
]) {
  for (const goal of [p, [1, 2, 3.001], [1, 20, 3], [2, 3, 4], [1, 1, 3], [1, 2, 7]]) {
    for (const pole of [
      [0, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
      [0, -1, 0],
    ]) {
      const s = twoLink(p, goal, lengths, pole)
      near(distance(p, s.knee), lengths[0])
      near(distance(s.knee, s.foot), lengths[1])
      near(distance(goal, s.foot), s.error)
      const gap = distance(goal, p)
      assert.equal(s.limited, gap > lengths[0] + lengths[1] || gap < Math.abs(lengths[0] - lengths[1]))
    }
  }
}
point(twoLink([0, 0, 0], [2, 0, 0], [2, 2], [0, -1, 0]).knee, [1, -Math.sqrt(3), 0])
const cfg = { swingTicks: 8, historyTicks: 4, lift: 0.28 }
for (const invalid of [
  () => twoLink(p, p, [1, 0]),
  () => twoLink([1, NaN, 1], p, [1, 1]),
  () => projectStep(neutral(), neutral(), p, -1),
  () => marker({ x: 0, z: 0 }, p),
  () => swing(p, p, 1.01, 0),
  () => approachXZ([0, 0], [0, Infinity], 0),
  () => new StepBanks(legs, neutral(), { ...cfg, historyTicks: 0 }),
  () => new StepBanks(legs, neutral(), { ...cfg, swingTicks: 2.5 }),
  () => new StepBanks([legs[0]], neutral(), cfg),
  () => new StepBanks([{ ...legs[0], lengths: [0.01, 0.01] }, ...legs.slice(1)], neutral(), cfg),
  () => clipPlanes(2, 4, [{ x: 0, z: 0 }]),
  () => slideContacts(0, 0, Infinity, 1, 1, []),
  () => slideContacts(0, 0, 0, 0, 0, []),
  () => slideContacts(0, 0, 0, 0, 1, [], { iterations: 0 }),
])
  assert.throws(invalid, RangeError)

const bank = new StepBanks(legs, neutral(), cfg)
assert.equal(
  bank.step(neutral()).every((f) => f.planted),
  true,
)
let touch = 0,
  clear = 0
const xz = { x: 0, z: 0, yaw: 0 }
for (let i = 0; i < 8; i++) {
  const previous = bank.feet.map((f) => f.foot)
  xz.z -= 0.05
  const feet = bank.step(xz, {
    landing(q, j) {
      assert.equal(legs[j].phase, 0)
      touch++
      return q
    },
    path(q) {
      clear++
      return q
    },
  })
  for (let j = 0; j < legs.length; j++) {
    if (legs[j].phase === 1) point(feet[j].foot, previous[j])
    else assert.equal(feet[j].planted, i === 7)
  }
}
assert.equal(bank.landed, 0)
assert.equal(touch, 24)
assert.equal(clear, 24)
for (let i = 0; i < 32; i++) bank.step(xz)
assert.equal(bank.left, 0)
assert.equal(bank.elapsed, 0)
assert.equal(bank.landed, -1)
for (const [j, f] of bank.feet.entries()) point(f.foot, marker(xz, legs[j].foot))
const after = { x: -250, z: -480, yaw: 2.8 }
bank.reset(after)
assert.deepEqual(bank.feet, new StepBanks(legs, after, cfg).feet)
bank.step(after, { rise: 0.01 })
near(bank.feet[0].hip[1], legs[0].hip[1] + 0.01)
point(bank.feet[0].foot, marker(after, legs[0].foot))
for (const first of [0, 1])
  for (const route of ['reverse', 'weave', 'corner']) {
    const rig = new StepBanks(legs, neutral(), { ...cfg, first })
    run(
      { route, k: 3, hz: 120, offset: 25, first, method: 'window', window: 4, cadence: 15, ramp: 2 },
      (frame, pose, state, phase, tick) => {
        assert.equal(rig.phase, phase)
        const feet = rig.step(pose, { continuous: true })
        assert.equal(rig.landed, tick === 8 ? phase : -1)
        for (let j = 0; j < feet.length; j++) {
          point(feet[j].knee, state[j].pose.knee)
          point(feet[j].foot, state[j].pose.foot)
          assert.equal(feet[j].limited, state[j].pose.limited)
        }
      },
    )
  }

point(
  xy(
    clipPlanes(4, -7, [
      { x: 0, z: 2 },
      { x: -1, z: 0 },
    ]),
  ),
  [0, 0],
)
point(xy(clipPlanes(-3, 1, [{ x: 1, z: 1 }])), [-2, 2])
point(xy(clipPlanes(2, 3, [])), [2, 3])
const flat = box(1, -4, 4, 4)
for (const a of [5, 15, 45, 85]) {
  const c = Math.cos(angle(a)),
    s = Math.sin(angle(a))
  const other = box(-c - 3, -s - 3, -c, -s)
  for (const boxes of [
    [flat, other],
    [other, flat],
  ]) {
    for (let n = 0; n < 360; n += 5) {
      const u = Math.cos(angle(n)) * 0.1,
        v = Math.sin(angle(n)) * 0.1
      const m = slideContacts(0, 0, u, v, 1, boxes)
      assert.ok(!m.blocked && !m.exhausted)
      let want = [u, v]
      if (n < 90 || n > 90 + a) {
        const left = Math.max(0, v),
          right = Math.max(0, -u * s + v * c)
        want = left > right ? [0, left] : [-s * right, c * right]
      }
      point(xy(m), want)
      const state = { x: 0, z: 0, yaw: 0, v: [u * 120, v * 120] }
      const opts = { radius: 1, brake: Infinity, move: slideContacts, response: 'combined' }
      const hit = steer(state, state.v, 1 / 120, boxes, opts)
      assert.ok(hit.contacts.every((h) => h.x * state.v[0] + h.z * state.v[1] > -1e-8))
      if (Math.hypot(...want) < 1e-9) {
        steer(state, [-Math.sin(angle(a / 2)) * 12, Math.cos(angle(a / 2)) * 12], 1 / 120, boxes, opts)
        near(Math.hypot(state.x, state.z), 270 / 120 ** 2)
      }
    }
  }
}
const c = Math.SQRT1_2
const glance = [Math.cos(angle(150)), Math.sin(angle(150))]
const result = slideContacts(c, c, glance[0] * 0.2, glance[1] * 0.2, 1, [box(-3, -3, 0, 0)])
assert.equal(result.hits.length, 1)
assert.equal(result.contacts.length, 0)
const t = c * Math.cos(angle(15))
point(xy(velocityAfterSlide(...glance, result)), [-t, t])
const stuck = slideContacts(0, 0, 0, 1, 1, [flat, box(-2, -4, -0.5, 4)])
assert.ok(stuck.blocked)
point(xy(velocityAfterSlide(0, 1, stuck)), [0, 0])
const unfinished = slideContacts(-1, 0, 2, 2, 1, [flat], { iterations: 1 })
assert.ok(unfinished.exhausted)
point(xy(velocityAfterSlide(2, 2, unfinished)), [0, 0])
console.log(
  'Rigid forecasts, two-link solutions, step scheduling, paired traces and multi-wall movement passed.',
)
