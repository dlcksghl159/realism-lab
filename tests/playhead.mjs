/** A short timeline can be checked against a deliberately oversized list of point events. */
import assert from 'node:assert/strict'
import { markerTrack } from '../skills/realism-lab/scripts/playhead.mjs'

const events = [
  { id: 'spark', at: 5 },
  { id: 'sole', at: 2 },
  { id: 'dust', at: 2 },
  { id: 'loop', at: 0 },
]
const t = markerTrack(events, { period: 7 })
const finite = markerTrack(events)
const plain = (results) => results.map((e) => [e.at, e.id, e.lap, e.direction])
let intervals = 0,
  emissions = 0,
  partitions = 0
for (const periodic of [true, false]) {
  const all = []
  for (let lap = -6; lap <= 6; lap++)
    if (periodic || lap === 0) for (const { id, at } of events) all.push({ id, at: lap * 7 + at, lap })
  const track = periodic ? t : finite
  for (let a = -30; a <= 30; a += 0.5)
    for (let b = -30; b <= 30; b += 0.5) {
      const direction = Math.sign(b - a)
      const expected = all
        .filter((e) => (direction > 0 ? e.at > a && e.at <= b : e.at < a && e.at >= b))
        .sort((l, r) => direction * (l.at - r.at))
        .map(({ id, at, lap }) => [at, id, lap, direction])
      const result = track.between(a, b)
      intervals++
      emissions += result.length
      assert.deepEqual(plain(result), expected)
      for (const e of result) {
        assert.ok(e.fraction > 0 && e.fraction <= 1)
        assert.ok(Math.abs(a + (b - a) * e.fraction - e.at) < 1e-9)
      }
      for (const q of [0.25, 0.5, 0.648]) {
        const m = a + (b - a) * q
        assert.deepEqual(plain([...track.between(a, m), ...track.between(m, b)]), expected)
        partitions++
      }
    }
}
const test = markerTrack([{ at: 0.5, id: 'x' }], { period: 1 })
assert.deepEqual(plain([...test.between(0.1, 0.5), ...test.between(0.5, 0.1)]), [[0.5, 'x', 0, 1]])
assert.deepEqual(plain([...test.between(0.1, 0.7), ...test.between(0.7, 0.1)]), [
  [0.5, 'x', 0, 1],
  [0.5, 'x', 0, -1],
])
assert.equal(test.between(0.5, 1.5).length, 1)
assert.equal(test.between(0, 4096).length, 4096)
assert.throws(() => test.between(0, 4097))
assert.throws(() => test.between(0, 1e13))
assert.throws(() => test.between(1e16, 1e16 + 4))
assert.throws(() => test.between(6, Infinity))
assert.throws(() => markerTrack([{ at: 1, id: 't' }], { period: 1 }))
assert.throws(() => markerTrack(events, { period: -1 }))
assert.throws(() =>
  markerTrack([
    { at: 2, id: 'x' },
    { at: 4, id: 'x' },
  ]),
)
assert.throws(() => markerTrack([{ at: NaN, id: 'x' }]))
assert.throws(() => markerTrack(events, { limit: 0 }))
assert.throws(() => markerTrack([{ at: 1e-10, id: 'soft' }], { period: 1 }).between(1e10, 1e10 + 1))
assert.deepEqual(markerTrack([], { period: 1 }).between(0, 1e13), [])
events[0].at = -5
assert.equal(finite.between(4, 6)[0].at, 5)
console.log(intervals, 'intervals', emissions, 'markers', partitions, 'partitions')
