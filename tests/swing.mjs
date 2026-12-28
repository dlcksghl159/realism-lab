/** First contact and failure modes without a renderer or external dependencies. */
import { swing } from '../skills/realism-lab/scripts/swing.mjs'
import assert from 'node:assert/strict'

const zero = [0, 0, 0]
const near = (x, y, r = 1e-9) => assert(Math.abs(x - y) <= r, x + ' versus ' + y)
const point = (a, radius = 0.1) => ({ a, b: a, radius })
const half = {
  hub: zero,
  axis: [0, 1, 0],
  turn: Math.PI,
  blade: point([1, 0, 0]),
  target: point([0, 0, -1]),
}
const expected = (Math.PI / 2 - 2 * Math.asin(0.1)) / Math.PI
const measure = swing(half)
for (const follow of [false, true]) {
  const q = measure.trace({ follow })
  assert.equal(q.state, 'hit')
  assert(q.precise && q.window[0] <= expected && expected <= q.window[1])
  assert(q.contact.gap <= 0)
  near(q.contact.phase, expected, 1e-5)
}
assert.equal(measure.trace({ end: expected - 0.001 }).state, 'clear')
assert.equal(measure.trace({ start: 1 - expected + 0.001 }).state, 'clear')
assert.equal(measure.trace({ start: 0.45, end: 0.46 }).contact.phase, 0.45)
assert.equal(measure.trace({ start: 0.45, end: 0.45 }).contact.phase, 0.45)
assert.equal(measure.trace({ start: 0, end: 0 }).state, 'clear')
const pending = measure.trace({ budget: 2 })
assert.equal(pending.state, 'uncertain')
assert.equal(pending.limit, 'budget')
assert.equal(pending.contact, null)
const known = measure.trace({ budget: 2, end: 0.5 })
assert.equal(known.state, 'hit')
assert(!known.precise && known.window[0] === 0 && known.window[1] === 0.5)
const reverse = swing({ ...half, turn: -Math.PI, blade: point([-1, 0, 0]) })
near(reverse.trace().contact.phase, expected, 1e-5)
for (let i = 0; i <= 100; i++) near(measure.at(i / 100).gap, reverse.at(1 - i / 100).gap)

const stroke = {
  ...half,
  turn: 0,
  blade: { a: [1, -1, 0], b: [1, 1, 0], radius: 0.1 },
  target: { a: [0, 0, -1], b: [0, 0, 1], radius: 0.1, move: [2, 0, 0] },
}
const a = swing(stroke)
const impact = a.at(0.4)
near(impact.gap, 0)
near(impact.bladeFraction, 0.5)
near(impact.targetFraction, 0.5)
assert.deepEqual(impact.normal, [1, 0, 0])
near(impact.bladePoint[0], impact.targetPoint[0])
near(a.trace().contact.phase, 0.4, 1e-5)
assert.equal(a.at(0.5).normal, null)
const fixed = swing({ ...stroke, target: { ...stroke.target, move: zero } })
assert.equal(fixed.trace().state, 'clear')
const grazing = swing({
  ...half,
  turn: 0,
  blade: point(zero),
  target: { ...point([-1, 0.2, 0]), move: [2, 0, 0] },
})
assert.equal(grazing.trace().contact.phase, 0.5)
const parallel = swing({ ...stroke, target: { a: [1, -0.5, 0], b: [1, 2, 0], radius: 0.05 } })
assert.equal(parallel.trace().contact.phase, 0)
const slow = swing({ ...stroke, target: { ...point([1, 0, 0.20000000000001]) } })
assert.equal(slow.trace({ budget: 16 }).state, 'uncertain')

// Apply a common rigid transform and shared drift without changing the gap.
const rot = ([x, y, z]) => [z, x, y]
const translate = (x) => rot(x).map((v, i) => v + [1.21, 5.7, -9.3][i])
const drift = [2.5, 1.7, -0.21]
const moved = swing({
  hub: translate(half.hub),
  move: drift,
  axis: rot(half.axis),
  turn: half.turn,
  blade: point(rot(half.blade.a)),
  target: { ...point(translate(half.target.a)), move: drift },
})
for (let i = 0; i <= 200; i++) near(measure.at(i / 200).gap, moved.at(i / 200).gap)
const t = measure.trace().contact.phase
near(t, moved.trace().contact.phase, 1e-5)
const manual = translate(measure.at(t).targetPoint).map((v, i) => v + drift[i] * t)
moved.at(t).targetPoint.forEach((v, i) => near(v, manual[i]))

for (const props of [
  { turn: 8 },
  { axis: zero },
  { turn: NaN },
  { move: [Infinity, 0, 0] },
  { blade: point(zero, -1) },
  { target: point(zero, NaN) },
  { hub: [1, 2] },
]) {
  assert.throws(() => swing({ ...half, ...props }), RangeError)
}
for (const options of [
  { start: 0.7, end: 0.6 },
  { end: 2 },
  { tolerance: 0 },
  { budget: 1 },
  { budget: NaN },
]) {
  assert.throws(() => measure.trace(options), RangeError)
}
assert.throws(() => measure.at(NaN), RangeError)
console.log(
  'Contact, active spans, tangency, precision, budget exhaustion, rigid motion and reversal passed',
)
