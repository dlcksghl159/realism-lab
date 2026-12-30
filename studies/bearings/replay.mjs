/** Measure categories and the ability to replay their individual examples independently. */
import assert from 'node:assert/strict'
import { turnRange as early } from './edges.mjs'
import { firstTurn, turnRange } from '../../skills/realism-lab/scripts/bearing.mjs'
function inspect(name, solve) {
  let seed = 58437
  const uniform = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const centered = () => uniform() * 18 - 9
  const tally = { name, total: 0, missing: 0, witnesses: 0, fromRaw: 0, fromUnit: 0, fromTarget: 0 }
  for (let i = 0; i < 4096; i++) {
    const eye = [centered(), centered()],
      a = centered(),
      ray = [Math.sin(a), Math.cos(a)]
    const opt = {
      eye,
      ray,
      pivot: [centered(), centered()],
      distances: [1, 20],
      heading: centered(),
      align: uniform() * 0.52,
      radius: uniform() * 3,
    }
    const span = solve(opt)
    const point = (r, d) => [eye[0] + d[0] * r, eye[1] + d[1] * r]
    const read = (target) => firstTurn({ ...opt, target }).command
    const normalized = ray.map((v) => v / Math.hypot(...ray))
    for (const ex of span.examples) {
      tally.witnesses++
      tally.fromRaw += Number(ex.command !== read(point(ex.distance, ray)))
      tally.fromUnit += Number(ex.command !== read(point(ex.distance, normalized)))
      if (ex.target) tally.fromTarget += Number(ex.command !== read(ex.target))
      else tally.fromTarget = null
    }
    for (let j = 0; j <= 150; j++) {
      const r = 1 + (19 * j) / 150
      tally.total++
      tally.missing += Number(!span.commands.includes(read(point(r, ray))))
    }
  }
  console.log(tally)
  return tally
}
const before = inspect('first boundary', early),
  after = inspect('world point', turnRange)
assert(before.fromRaw > 0 && before.fromUnit > 0)
assert.equal(after.missing, 0)
assert.equal(after.fromUnit, 0)
assert.equal(after.fromTarget, 0)
assert.equal(after.total, 618496)
