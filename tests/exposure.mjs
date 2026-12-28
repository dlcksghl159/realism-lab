/** Exercise the published meter independently of the study's replay generator. */
import assert from 'node:assert/strict'
import { Exposure } from '../skills/realism-lab/scripts/exposure.mjs'

const full = () => true
const none = () => false
const never = () => assert.fail('unexpected visibility check')
for (const fullTicks of [0, -1, Infinity, NaN, 1.5, '2', Number.MAX_SAFE_INTEGER]) {
  assert.throws(() => new Exposure({ fullTicks }), RangeError)
}
for (const options of [
  { period: 0 },
  { period: -1 },
  { period: 1.5 },
  { phase: 1 },
  { phase: -1 },
  { period: 3, phase: 3 },
  { period: 6, phase: 0.5 },
  { period: 4, stagger: true },
])
  assert.throws(() => new Exposure({ fullTicks: 2, ...options }), RangeError)
for (const options of [{ stagger: 1 }, { confirm: null }])
  assert.throws(() => new Exposure({ fullTicks: 2, ...options }), TypeError)

// A failed query cannot commit the clock, point cache or charge.
const clock = new Exposure({ fullTicks: 2, period: 6 })
assert.throws(() => clock.step(1, full), RangeError)
assert.throws(() => clock.step(0, true), TypeError)
assert.throws(() => clock.step(0, full, 1), TypeError)
assert.throws(() => clock.step(0, (i) => (i === 8 ? 1 : true)), TypeError)
assert.deepEqual(clock.step(0, full), {
  level: 0.5,
  estimated: 1,
  detected: false,
  alert: false,
  queries: 9,
  extra: 0,
})
assert.throws(() => clock.step(0, full), RangeError)
assert.throws(() => clock.step(1, (i) => (i === 6 ? never() : false)))
assert.deepEqual(clock.step(1, none), {
  level: 0.25,
  estimated: 0,
  detected: false,
  alert: false,
  queries: 9,
  extra: 9,
})
assert.equal(clock.step(2, never).level, 0)
assert.equal(clock.step(3, full, true).extra, 9)
assert.deepEqual(clock.step(4, full), {
  level: 1,
  estimated: 1,
  detected: true,
  alert: true,
  queries: 9,
  extra: 9,
})
assert.equal(clock.step(5, never).detected, false)
assert.equal(clock.step(6, none, true).extra, 0)
for (let i = 7; i <= 9; ++i) assert.equal(clock.step(i, never).alert, true)
assert.throws(() => clock.reset(-1), RangeError)
clock.reset(10)
assert.deepEqual(clock.step(10, never), {
  level: 0,
  estimated: 0,
  detected: false,
  alert: false,
  queries: 0,
  extra: 0,
})

const held = new Exposure({ fullTicks: 2, period: 6, confirm: false })
held.step(0, full)
assert.equal(held.step(1, never).detected, true)
held.reset()
held.step(0, full)
assert.equal(held.step(1, none, true).detected, false)

const split = new Exposure({ fullTicks: 3, period: 3, stagger: true })
const groups = []
for (let tick = 0; tick < 5; tick++) {
  const reads = []
  const x = split.step(tick, (i) => {
    reads.push(i)
    return true
  })
  assert.equal(x.detected, tick === 4)
  groups.push(reads)
}
assert.deepEqual(groups, [
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 3, 6],
  [1, 4, 7, 0, 2, 3, 5, 6, 8],
])
const equal = new Exposure({ fullTicks: 3 })
equal.step(0, full)
assert.equal(equal.step(1, (i) => i < 3).level, 1 / 3)
assert.equal(equal.step(2, (i) => i < 2).level, (2048 - 341) / 6144)

// If visibility changes only at announced ticks, a forced fresh read must
// reproduce every dense decision regardless of cadence, grouping or phase.
let cells = 0
for (const period of [1, 3, 6, 12, 24])
  for (let phase = 0; phase < period; phase++) {
    for (const stagger of [false, true])
      for (const confirm of [false, true]) {
        const dense = new Exposure({ fullTicks: 8 })
        const test = new Exposure({ fullTicks: 8, period, phase, stagger, confirm })
        for (let t = 0; t < 130; t++) {
          const read = (i) => i < [0, 3, 8, 4, 2, 9, 0, 6, 0, 1][Math.floor(t / 13)]
          const reference = dense.step(t, read)
          const ids = new Set()
          const { queries, extra, ...state } = test.step(
            t,
            (i) => {
              assert(i >= 0 && i < 9 && !ids.has(i))
              ids.add(i)
              return read(i)
            },
            t % 13 === 0,
          )
          assert.equal(queries, ids.size)
          assert(extra <= queries)
          assert.equal(
            queries - extra,
            period === 1
              ? 9
              : stagger
                ? (t - phase) % (period / 3) === 0
                  ? 3
                  : 0
                : (t - phase) % period === 0
                  ? 9
                  : 0,
          )
          for (const key of ['detected', 'alert', 'estimated', 'level'])
            assert.equal(state[key], reference[key])
          cells++
        }
      }
  }
console.log('Exposure clock, failed calls, latching and', cells, 'refresh comparisons passed')
