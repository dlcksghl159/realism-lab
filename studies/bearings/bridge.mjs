/** Check the decision in every state of the interactive plate. */
import assert from 'node:assert/strict'
import { initial, solve, project } from '../../web/twins/model.mjs'

// Independent lateral sign, scaled by 50. At the middle yaw use the rational 3-4-5 basis.
function vote(s) {
  const d = Math.round(s.range * 10)
  const east = 50 * ((s.instrument === 'bow' ? s.offset : 0) + s.travel) - 3 * d
  const north = 4 * d
  let side = east
  if (s.instrument === 'camera') {
    if (s.eye === 1) side = east * 4 + north * 3
    if (s.eye === 2) side = east + north * Math.tan((48 * Math.PI) / 180)
  }
  return side === 0 ? 'ahead' : side < 0 ? 'L' : 'R'
}
const states = new Map()
const votes = { ahead: 0, L: 0, R: 0 }
for (const offset of [0, 3])
  for (const eye of [0, 1, 2])
    for (const travel of [-1, 0, 1])
      for (const instrument of ['camera', 'bow']) {
        const seen = new Set()
        let possible
        for (let i = 20; i <= 80; i++) {
          const s = { offset, eye, range: i / 10, instrument, travel }
          const result = solve(s)
          const oracle = vote(s)
          assert.equal(result.answer.command, oracle, JSON.stringify(s))
          assert.equal(result.instant.command, vote({ ...s, travel: 0 }))
          assert.equal(result.now.command, vote({ ...s, instrument: 'camera', travel: 0 }))
          const ray = project(s.range, result.yaw)
          assert.equal(ray.position < 0, eye === 0)
          assert(ray.depth >= 1.59 && ray.position <= 1)
          possible ??= new Set(result.rangeCase.commands)
          assert.deepEqual(possible, new Set(result.rangeCase.commands))
          assert(possible.has(oracle))
          if (!states.has(JSON.stringify(s))) states.set(JSON.stringify(s), result)
          votes[oracle]++
          seen.add(oracle)
        }
        // Continuous range queries can additionally hit a zero-width alignment between slider settings.
        assert.equal(possible.size === 1, seen.size === 1)
      }
assert.deepEqual(
  [2, 5, 8].map((range) => solve({ ...initial(), range }).answer.command),
  ['R', 'ahead', 'L'],
)
assert.equal(states.size, 2196)
console.log(states.size, 'turns matched the lateral test', votes)
