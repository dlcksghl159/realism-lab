/** Independent fixed-grid feasibility check and closest roll with quaternion signs. */
import assert from 'node:assert/strict'
import { Vector3, Quaternion } from 'three'
import { closestRoll, planRoll, bendGuide } from '../skills/realism-lab/scripts/twist.mjs'

const pi = Math.PI
const cells = 16
const step = (2 * pi) / cells
const gap = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))
let rng = 7011331
const rand = () => (rng = (Math.imul(1664525, rng) + 1013904223) >>> 0) / 4294967296
const integer = (n) => Math.floor(rand() * n)
function brute(states, max) {
  let reachable = [0]
  for (const { angle, half, carry } of states) {
    const next = []
    for (let k = 0; k < cells; k++) {
      const a = k * step
      if (gap(a, angle) <= half + 1e-12 && reachable.some((v) => gap(v + carry, a) <= max + 1e-12))
        next.push(a)
    }
    if (!next.length) return false
    reachable = next
  }
  return true
}
let relaxed = 0
for (let i = 0; i < 6144; i++) {
  const n = 1 + integer(7)
  const list = Array.from({ length: n }, () => ({
    angle: (integer(3 * cells) - cells) * step,
    carry: (integer(2 * cells) - cells) * step,
    half: integer(9) * step,
  }))
  const nominal = integer(8) * step
  const out = planRoll(list, nominal, 24)
  assert(out)
  const first = list[0]
  assert(gap(out.angle, first.angle) <= first.half + 1e-7)
  assert(gap(out.angle, first.carry) <= out.limit + 1e-7)
  assert(out.limit >= nominal && out.limit <= pi)
  // On aligned interval endpoints a fixed multiple of one cell gives the
  // same feasibility as exhaustive enumeration on the grid.
  let minimum = nominal
  while (!brute(list, minimum)) {
    minimum += step
    assert(minimum <= pi + 1e-7)
  }
  assert(out.limit <= minimum + 3e-7)
  assert(out.limit > minimum - step - 1e-8)
  if (out.limit > nominal + 1e-6) relaxed++
  const v = Array.from({ length: 4 }, () => 2 * rand() - 1)
  const size = Math.hypot(...v)
  const q = v.map((x) => x / size)
  const phi = closestRoll(q)
  assert(gap(phi, closestRoll(q.map((x) => -x))) < 1e-8)
  const score = (a) => Math.abs(q[2] * Math.sin(a / 2) + q[3] * Math.cos(a / 2))
  assert(Math.abs(score(phi) - Math.hypot(q[2], q[3])) < 1e-8)
}
assert.equal(closestRoll([1, 0, 0, 0], 0.29), 0.29)
assert.throws(() => closestRoll([0, 0, 0, 0]))
assert.throws(() => planRoll([], 0))
assert.throws(() => planRoll([{ angle: 0, half: Infinity, carry: 0 }], 1))
assert.throws(() => planRoll([{ angle: 0, half: -0.1, carry: 0 }], 1))
// Reserve room for a forced future orientation while the first angle is still free.
const ex = [
  { angle: 0, half: 1, carry: 0 },
  { angle: 2, half: 0, carry: 0 },
]
assert(Math.abs(planRoll(ex, 1).angle - 1) < 1e-8)
console.log(6144, 'angle windows,', relaxed, 'relaxed and', 6144, 'sign-invariant quaternion pairs')
const down = [0, -1, 0],
  back = [0, 0, -1]
const near = (a, b) => assert(new Vector3(...a).distanceTo(new Vector3(...b)) < 1e-9)
near(bendGuide(down, back, down, pi / 2), [1, 0, 0])
near(bendGuide(down, back, back, 0), [0, 1, 0])
assert.equal(bendGuide(down, back, [0, 1, 0], 0, 0), null)
assert.equal(bendGuide(down, back, [0, 1, 0.1], 0), null)
assert.equal(bendGuide(down, down, back, 0), null)
assert.equal(bendGuide(down, back, [0, 0, 0], 0), null)
assert.throws(() => bendGuide(down, back, [0, Infinity, 3], 0), RangeError)
assert.throws(() => bendGuide(down, back, [1, 1, 0], 0, -1), RangeError)
for (let i = 0; i < 5000; i++) {
  const vec = () => new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5)
  const r = vec().normalize(),
    t = vec(),
    d = vec().normalize(),
    a = rand() * 8 * pi
  const got = bendGuide(r.toArray(), t.toArray(), d.toArray(), a)
  if (1 + r.dot(d) <= 0.05) {
    assert.equal(got, null)
    continue
  }
  const expected = t.projectOnPlane(r).normalize().applyAxisAngle(r, a)
  expected.applyQuaternion(new Quaternion().setFromUnitVectors(r, d))
  near(got, expected.toArray())
}
console.log('5,000 random elbow guides, straight and opposite reaches, ambiguous poles')
