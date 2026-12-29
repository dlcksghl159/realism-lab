import assert from 'node:assert/strict'
import { bowl, pour } from '../skills/realism-lab/scripts/pour.mjs'
import { infusion, ritual, beat } from '../web/tea/ritual.mjs'

const near = (a, b, tolerance = 1e-9) =>
  assert(Math.abs(a - b) <= tolerance * Math.max(1, Math.abs(a), Math.abs(b)), a + ' / ' + b)
const cylinder = bowl([
  [0, 2],
  [1, 2],
  [5, 2],
])
near(cylinder.capacity, 20 * Math.PI)
near(cylinder.at(0.61).volume, Math.PI * 0.61 * 4)
near(
  bowl([
    [0, 0],
    [6, 1],
  ]).capacity,
  Math.PI * 2,
)
for (const profile of [
  [],
  [[0, 1]],
  [
    [2, 1],
    [1, 2],
  ],
  [
    [1, 1],
    [1, 1],
  ],
  [
    [0, 1],
    [1, -1],
  ],
  [
    [0, NaN],
    [1, 1],
  ],
  [
    [0, 0],
    [1, 0],
  ],
])
  assert.throws(() => bowl(profile))
const spec = {
  profile: [
    [0, 0.028],
    [0.065, 0.041],
    [0.081, 0.041],
  ],
  from: 0.016,
  to: 0.058,
  lip: 0.138,
  across: 0.568,
  down: 0.31,
  duration: 1.6,
}
for (const extras of [
  { from: 1 },
  { to: 1 },
  { lip: 0.08 },
  { gravity: -9.81 },
  { across: -1 },
  { down: -1 },
  { duration: 0.001 },
  { duration: NaN },
  { ramp: 0 },
  { ramp: 0.875 },
  { down: 0, across: 0 },
])
  assert.throws(() => pour({ ...spec, ...extras }))

const presets = [
  pour(spec),
  pour({ ...spec, down: 0 }),
  pour({ ...spec, across: 0, ramp: 0.8 }),
  infusion,
]
let count = 0
for (const q of presets) {
  assert.equal(q.at(-1).emitted, 0)
  assert.equal(q.at(q.first).filled, 0)
  assert.equal(q.at(q.last).filled, q.total)
  assert.equal(q.at(q.last).span, null)
  assert.equal(q.at(q.last + 0.02).airborne, 0)
  assert.throws(() => q.at(NaN))
  assert.throws(() => q.parcel(0.5, -1))
  const start = q.cup.at(q.at(0).height).volume
  const sample = q.at(q.last * 0.415)
  for (const fps of [24, 30, 50, 60, 90, 120, 144]) {
    let filled = 0
    for (let i = -1; i <= Math.ceil(fps * (q.last + 0.21)); i++) {
      const t = i / fps,
        state = q.at(t)
      count++
      assert(state.filled >= filled)
      near(state.filled + state.airborne, state.emitted)
      near(q.cup.at(state.height).volume - start, state.filled)
      if (state.impacting) {
        const p = q.parcel(t, state.span[1])
        near(p.height, state.height)
        near(Math.PI * p.radius ** 2 * p.speed, p.flow)
        if (q.at(t - 0.000001).impacting && q.at(t + 0.000001).impacting) {
          near((q.at(t + 0.000001).filled - q.at(t - 0.000001).filled) / 0.000002, state.arriving, 1e-5)
        }
      }
      filled = state.filled
    }
    assert.equal(filled, q.total)
    assert.deepEqual(q.at(q.last * 0.415), sample)
  }
}
const after = beat(ritual.lead + ritual.run + 0.01)
assert(after.emitted === infusion.total && after.airborne > 0)
assert(after.span[0] > 0 && after.impacting)
const full = infusion.at(0.64)
assert(infusion.parcel(0.64, 0).radius > infusion.parcel(0.64, full.span[1]).radius)
console.log(count, 'states, 4 pour configurations, 7 frame rates')
