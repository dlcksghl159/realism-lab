import { strict as assert } from 'node:assert'
import { strike, guard } from '../skills/realism-lab/scripts/strike.mjs'
import { swing } from '../skills/realism-lab/scripts/swing.mjs'

const shape = (kind, actor, part, lo, hi = lo, state = 'hit', precise = true) => ({
  kind,
  actor,
  part,
  trace: () => ({ window: [lo, hi], state, precise }),
})
const run = (candidates, q = {}) => strike({ start: 0, end: 1, candidates, ...q })
const describe = (e) => e.events.map((x) => [x.kind, x.actor, x.part, x.at])
const b = shape('body', 1, 0, 0.2),
  p = shape('parry', 1, 1, 0.2),
  w = shape('wall', 0, 0, 0.2)
const second = shape('body', 2, 0, 0.1)
assert.deepEqual(describe(run([p, w, b])), [['wall', 0, 0, 0.2]])
assert.deepEqual(describe(run([b, p])), [['parry', 1, 1, 0.2]])
assert.deepEqual(describe(run([b, p, second])), [
  ['body', 2, 0, 0.1],
  ['parry', 1, 1, 0.2],
])
assert.deepEqual(describe(run([shape('body', 1, 3, 0.2), b, shape('parry', 1, 4, 0.201)])), [
  ['body', 1, 0, 0.2],
])
const spent = Object.freeze([1])
assert.deepEqual(describe(run([p, b, second], { spent })), [['body', 2, 0, 0.1]])
assert.deepEqual(spent, [1])
assert.equal(run([p, b, second], { spent }).state, 'through')
assert.equal(run([w], { spent: [0] }).state, 'stopped')
assert.equal(run([p, b, second], { cancel: -1 }).events.length, 0)
assert.equal(run([p, b, second], { cancel: 0.2 }).events.length, 1)
assert.equal(run([p, b], { start: 0.2 }).events.length, 1)
assert.equal(run([p, b], { start: 1 }).events.length, 0)
assert.equal(
  run([
    { ...p, start: 1.25 },
    { ...b, end: -1 },
  ]).events.length,
  0,
)
assert.equal(run([{ ...b, end: 0.2 }]).events.length, 0)
const complete = run(
  [
    {
      kind: 'body',
      actor: 9,
      part: 0,
      start: 0.1,
      end: 0.83,
      trace({ start, end }) {
        assert.equal(start, 0.1)
        assert.equal(end, 0.7)
        return { state: 'hit', window: [start, start] }
      },
    },
  ],
  { cancel: 0.7 },
)
assert.deepEqual(describe(complete), [['body', 9, 0, 0.1]])
const ambiguous = shape('parry', 8, 0, 0.199, 0.201)
for (const list of [
  [b, ambiguous],
  [ambiguous, b],
]) {
  const decision = run([...list, second])
  assert.equal(decision.state, 'uncertain')
  assert.deepEqual(describe(decision), [['body', 2, 0, 0.1]])
  assert.deepEqual(decision.spent, [2])
  assert.equal(decision.issue.reason, 'order')
}
assert.equal(run([shape('body', 1, 0, 0.1, 0.2, 'hit', false)]).issue.reason, 'precision')
assert.equal(run([shape('body', 1, 0, 0.1, 0.2)], { cancel: 0.2 }).issue.reason, 'end')
const unsure = shape('body', 1, 0, 0.4, 0.98, 'uncertain')
assert.equal(run([unsure]).issue.reason, 'query')
assert.equal(run([w, unsure]).state, 'stopped')
assert.equal(run([b, unsure]).state, 'through')
assert.equal(run([b, shape('wall', 1, 0, 0.2, 0.2, 'uncertain')]).state, 'uncertain')
assert.throws(() => run([shape('body', 1, 0, -0.1)]))
assert.throws(() => run([{ ...p, start: 0.8, end: 0.25 }]))
assert.throws(() => run([{ ...p, end: NaN }]))
assert.throws(() => run([{ ...p, actor: 0.3 }]))
assert.throws(() => run([{ ...p, kind: 'maybe' }]))
assert.throws(() => run([shape('body', 1, 0, 0.2, 0.4, 'unknown')]))
assert.throws(() => run([p], { spent: [-1] }))
assert.throws(() => run([p], { cancel: Infinity }))
assert.throws(() => run([shape('body', 1, 0, 0.2, NaN)]))
const entry = { state: 'hit', window: [0.25, 0.5] }
assert.equal(guard(entry, 0.5).state, 'uncertain')
assert.equal(guard(entry, 0.25).state, 'parry')
assert.equal(guard(entry, 0.51).state, 'body')
assert.deepEqual(guard(entry, 0.5, 0.25), { state: 'parry', tie: true })
assert.equal(guard({ state: 'uncertain' }, 0.1, 10).state, 'uncertain')
assert.equal(guard({ state: 'clear' }, 0.1).state, 'clear')
assert.throws(() => guard(entry, 0.1, -1))
assert.throws(() => guard({ state: 'hit', window: [2, 1] }, 1))
assert.throws(() => guard({ state: 'hit', window: [1, NaN] }, 1))
const point = [0, 0, 0],
  other = [1, 0, 0]
const model = swing({
  blade: { a: point, b: point, radius: 0.1 },
  hub: point,
  axis: [0, 1, 0],
  turn: 0,
  move: other,
  target: { a: other, b: other, radius: 0.1 },
})
const late = run([{ kind: 'body', actor: 1, part: 1, start: 0.87, trace: model.trace }])
assert.equal(late.events[0].at, 0.87)
assert.equal(run([{ kind: 'body', actor: 1, part: 1, end: 0.75, trace: model.trace }]).events.length, 0)
console.log(
  'Strike order, exact ties, half-open windows, repeat suppression, real capsule clipping and uncertainty passed',
)
