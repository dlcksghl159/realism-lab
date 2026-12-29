import assert from 'node:assert/strict'
import { sampledTurn, compareCoverage, shutter } from '../skills/realism-lab/scripts/cadence.mjs'
import { phase } from '../studies/reed/cadence.mjs'

for (const direction of [-1, 1]) {
  for (const wraps of [-5, 0, 2, 1234.1]) {
    for (const features of [1, 2, 6]) {
      for (const hz of [24, 30, 32, 48, 50, 60, 90, 120, 144, 240]) {
        for (let lost = 0; lost < 5; lost++) {
          const distance = 16 * (1 + lost) * features
          const mod = distance % hz
          const expected =
            mod === 0 ? 'repeat' : 2 * mod === hz ? 'tie' : 2 * mod > hz ? 'reversed' : 'same'
          const result = sampledTurn(wraps, wraps + (16 * direction * (1 + lost)) / hz, features)
          assert.equal(result.state, expected)
          const sign = expected === 'reversed' ? -direction : direction
          if (expected === 'tie') assert.equal(result.apparent, null)
          else
            assert(Math.abs(result.apparent - (sign * Math.min(mod, hz - mod)) / hz / features) < 1e-11)
        }
      }
    }
  }
}
assert.equal(sampledTurn(0.3, 0.3, 1).state, 'still')
assert.equal(sampledTurn(0.1, 0.2, 1).state, 'same')
assert.deepEqual(shutter(0, 0.25, 4), [-0.21875, -0.15625, -0.09375, -0.03125])
assert.deepEqual(shutter(8, 0, 8), [8])
assert.deepEqual(shutter(0, 0.01), [-0.005])
const a = [0.75, 0.25, 1, 0],
  b = [0.5, 0.5, 1, 0]
assert.deepEqual(compareCoverage(a, b), { area: 2, solid: 1, share: 0.5, similarity: 1.75 / 2.25 })
assert.deepEqual(compareCoverage(null, [0]), { area: 0, solid: 0, share: null, similarity: null })
assert.equal(compareCoverage([0], [0]).similarity, null)
assert.equal(compareCoverage([0], [1]).similarity, 0)
assert.equal(compareCoverage([7, 5], [7, 5], 8).similarity, 1)
assert.equal(compareCoverage([7, 5], [7, 5], 8).solid, 1)
assert.equal(phase(0.25, true), 4)
assert.equal(phase(0.5, true), 8)
for (const fail of [
  () => sampledTurn(Infinity, 0),
  () => sampledTurn(0, NaN),
  () => sampledTurn(1, 2, 0),
  () => sampledTurn(1, 2, 0.5),
  () => shutter(0, -1),
  () => shutter(0, 0, 0),
  () => shutter(0, 0, 4097),
  () => compareCoverage([1, 2], [1]),
  () => compareCoverage(null, [NaN]),
  () => compareCoverage(null, []),
  () => compareCoverage([], []),
  () => compareCoverage([1], [1], 0),
  () => compareCoverage([1], ['0.5']),
  () => compareCoverage([1], [1], 1, 1.01),
  () => compareCoverage([1], [0.6], 1, -0.01),
])
  assert.throws(fail, RangeError)
console.log('Cadence intervals, masks, ties and shutter midpoints passed')
