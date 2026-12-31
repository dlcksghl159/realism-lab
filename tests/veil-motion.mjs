/** Recheck the trip clock and compare the two striped rolls directly. */
import assert from 'node:assert/strict'
import { journey, ticket, position, comparison } from '../web/veil/route.mjs'
import { makeBands } from '../studies/veil/bands.mjs'

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' / ' + b)
assert.throws(() => journey({ goal: 0 }), RangeError)
assert.throws(() => position(Infinity), RangeError)
assert.equal(ticket(96), 0)
assert.equal(ticket(95.9999997), 0)
assert.equal(ticket(96 + 1 / 15), 66.667)
assert.equal(ticket(-1 / 15), 95933.333)
assert.equal(position(-96.25), 95.75)
let routes = 0
for (const speed of [1, 2.5, 4, 7.5, 8, -1, -3, -7.5, -8]) {
  for (const hz of [15, 24, 30, 50, 59.94, 60, 72, 80, 90, 120, 144, 240]) {
    for (const start of [-0.0227, 0, 2.5, 8.5, 95.99999]) {
      const trip = journey({ start })
      const n = Math.floor(17 * hz)
      const now = (i) => 20000 + (i * 1000) / hz
      assert.equal(trip.timing(), null)
      for (let i = 0; i <= n; i++) {
        const result = trip.tick(now(i), speed)
        const d = start + (speed * i) / hz
        close(result.d, position(d) + Math.round((result.d - position(d)) / 96) * 96)
        assert.equal(result.event, 'run')
        assert.equal(result.error, null)
      }
      assert.equal(trip.tick(now(n), speed).event, 'run')
      const score = trip.stop(now(n) + 241)
      close(score.covered, Math.abs((speed * n) / hz))
      assert.equal(score.event, 'stop')
      assert.equal(trip.timing().count, Math.min(n, 720))
      close(trip.timing().median, 1000 / hz)
      assert.throws(() => trip.tick(now(n), 1))
      assert.throws(() => trip.stop(now(n)))
      routes++
    }
  }
}
{
  const j = journey()
  for (const e of [0, -0.1, NaN, Infinity, 9]) assert.throws(() => j.tick(0, e))
  assert.throws(() => j.tick(NaN, 4))
  assert.equal(j.tick(0, 1).event, 'run')
  j.tick(250, 4)
  j.tick(260, -4)
  close(j.tick(290, -8).d, 0.72)
  assert.deepEqual(j.timing(), { count: 3, median: 30, maximum: 250 })
  let t = 290
  for (let i = 0; i < 1000; i++) j.tick((t += i % 2 ? 8 : 16), 3)
  assert.deepEqual(j.timing(), { count: 720, median: 12, maximum: 16 })
  assert.equal(j.stop(t + 251).event, 'gap')
}
for (const goal of [12, 20, 28]) {
  for (const v of [1, 4, 5.5, 8, -4, -8]) {
    const j = journey({ goal })
    const a = journey({ goal })
    const t = (goal * 1000) / Math.abs(v)
    for (let i = 0; i < t; i += 100) j.tick(i, v)
    j.tick(t, v)
    const last = j.stop(t + 250)
    assert.equal(last.event, 'stop')
    close(last.error, 0)
    close(last.d, position(goal * Math.sign(v)))
    const end = ((goal + 24) * 1000) / Math.abs(v)
    let at = 0
    while (at < end - 1e-6) {
      assert.equal(a.tick(at, v).event, 'run')
      at += 243
    }
    const over = a.tick(at, v)
    assert.equal(over.event, 'limit')
    assert.equal(over.error, null)
    assert.equal(over.covered, goal + 24)
    const cancel = journey({ goal })
    cancel.tick(20, v)
    assert.equal(cancel.stop(30, true).error, null)
    assert.equal(journey({ goal }).stop(10).event, 'gap')
    for (const gap of [-1, 250.001]) {
      const k = journey({ goal })
      k.tick(10, v)
      const paused = k.tick(10 + gap, v)
      assert.equal(paused.event, 'gap')
      assert.equal(paused.error, null)
    }
  }
}
for (const pitch of ['screen', 'world']) {
  const a = makeBands({ mode: 'depth', pitch })
  const b = makeBands({ mode: 'permuted', order: [16, 8, 4], pitch })
  for (let i = 0; i < 11; i++) {
    const count = comparison(a, b, i)
    assert.equal(count, pitch === 'screen' ? 69120 * Math.min(i, 10 - i) : 172800, pitch + ' ' + i)
  }
}
console.log(
  routes,
  'constant speed journeys, clock discontinuities, trial outcomes and both stripe sequences agree',
)
