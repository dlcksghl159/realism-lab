import assert from 'node:assert/strict'
import { readSupport, supportGap } from '../skills/realism-lab/scripts/support.mjs'

const record = {
  version: 1,
  units: 'm',
  space: 'initial glTF scene, Y up',
  count: 3,
  xyz: [0, 0, 0, 1, 0, 0, 0, 1, 0],
}
const p = readSupport(record)
assert.equal(supportGap(p), 0)
assert.equal(supportGap(p, [1, 0, 0], -0.28), 0.28)
const m = [-1, 0, 0, 0, 0, -2, 0, 0, 0, 0, 1, 0, 1, 0.5, 0, 1]
assert.equal(supportGap(p, [0, 2, 0], 0, m), -1.5)
assert(Math.abs(supportGap(p, [1, 1, 0], 0, m) + 0.5 / Math.sqrt(2)) < 1e-12)
const shear = [1, 0, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0.4, 0.3, 1]
assert.equal(supportGap(p, [-1, 0, 0], -0.8, shear), -1 + 0.8)
for (const data of [
  null,
  {},
  { ...record, count: 4 },
  { ...record, xyz: record.xyz.map((x) => (x ? x : NaN)) },
])
  assert.throws(() => readSupport(data))
for (const n of [
  [0, 0, 0],
  [1, 1],
  [null, 0, 0],
])
  assert.throws(() => supportGap(p, n))
assert.throws(() => supportGap(p, [1, 0, 0], 0, m.slice(0, 15)))
assert.throws(() =>
  supportGap(
    p,
    [1, 0, 0],
    0,
    m.map((x, i) => (i === 15 ? 0 : x)),
  ),
)
assert.throws(() => supportGap(new Float64Array([0, 1, NaN])))
