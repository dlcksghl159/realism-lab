import assert from 'node:assert/strict'
import { Track } from '../skills/realism-lab/scripts/track.mjs'

const observation = (at, kind = 'sight', id = 0, round = 0) => ({ at, kind, id, round, point: [id, -3] })
for (const options of [
  { sight: 0, noise: 10 },
  { sight: -1, noise: 2 },
  { sight: 2, noise: 1.5 },
]) {
  assert.throws(() => new Track(options))
}
for (const reverse of [false, true]) {
  const m = new Track({ sight: 5, noise: 2 })
  const samples = [observation(0, 'sight', 4), observation(0, 'noise', 8), observation(0, 'sight', 3)]
  const d = m.step(0, 0, reverse ? samples.reverse() : samples)
  assert.equal(d.mode, 'track')
  assert.deepEqual(d.goal, [4, -3])
  samples.forEach((s) => {
    s.point[0] = 77
  })
  d.goal[0] = 55
  d.source.kind = 'noise'
  assert.deepEqual(m.step(1, 0), {
    mode: 'search',
    goal: [4, -3],
    source: { at: 0, round: 0, id: 4, kind: 'sight' },
  })
  assert.equal(m.step(2, 0, [observation(2, 'noise', 7)]).mode, 'investigate')
  assert.equal(m.step(3, 0, [observation(0, 'sight', 4)]).source.id, 7)
  assert.equal(m.step(4, 0, [observation(1)]).mode, 'idle')
  assert.equal(m.step(5, 0, [observation(2, 'sight', 1)]).mode, 'search')
  assert.equal(m.step(6, 1, [observation(5)]).mode, 'idle')
  assert.throws(() => m.step(6, 1))
  assert.throws(() => m.step(7, 0))
  for (const bad of [
    null,
    { ...observation(1), point: [1, NaN] },
    observation(9),
    observation(-1),
    observation(7, 'other'),
  ]) {
    assert.throws(() => m.step(7, 1, [observation(7, 'sight', 1, 1), bad]))
  }
  assert.equal(m.step(7, 1).mode, 'idle')
}
console.log('Checked delayed ties, no mutable alias, invalid input, reset and precedence across expiry.')
