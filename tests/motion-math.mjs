// Geometric and boundary checks for the two motion tools without a scene or clock.
import assert from 'node:assert/strict'
import { alongSegment, approach, critical, firstTurn } from '../skills/realism-lab/scripts/response.mjs'
import { strand } from '../skills/realism-lab/scripts/strand.mjs'

const near = (x, y, tol = 1e-9) => assert(Math.abs(x - y) < tol, x + ' ≠ ' + y)
const same = (x, y, tol) => {
  assert.equal(x.length, y.length)
  x.forEach((v, i) => near(v, y[i], tol))
}

// Keep the speed that is still usable. Reaching an existing focus position
// must not turn its old velocity into an excursion.
for (const [goal, speed, expected] of [
  [9, 54, 35],
  [9, -5, 0],
  [9, 14, 14],
  [-1, 4, 0],
  [-1, -20, -15],
  [2, 65, 0],
]) {
  const s = Object.freeze({ x: 2, v: speed })
  const limited = approach(s, goal, 5)
  assert.deepEqual(limited, { x: 2, v: expected })
  assert.equal(firstTurn(limited, goal, 5), null)
  assert.deepEqual(critical(s, goal, 5, 0), s)
  assert.deepEqual(critical(limited, goal, 5, 1e6), { x: goal, v: 0 })
}
const incoming = { x: 3, v: 10 }
const t = firstTurn(incoming, 2, 2)
near(t.seconds, 10 / 24)
near(critical(incoming, 2, 2, t.seconds).v, 0)
assert(t.x > incoming.x)
assert(critical(incoming, 2, 2, t.seconds - 1e-4).x < t.x)
assert(critical(incoming, 2, 2, t.seconds + 1e-4).x < t.x)
same(alongSegment([3, 2, 3], [8, 6, 4], [3, 2, 3], 8), [0, 0, 0])
same(alongSegment([2, 4], [3, 9], [4, 6], 8), [6, 6])
same(alongSegment([2, 4], [3, 9], [4, 6], 1), [2, 2])
same(alongSegment([3, 2], [8, 6], [0, -1], 6), [0, 0])
for (const fail of [
  () => critical(incoming, 0, 1, -1),
  () => firstTurn(incoming, 0, 0),
  () => approach(incoming, NaN, 4),
  () => alongSegment([0, 0], [1, 2], [0, 1, 2], 3),
  () =>
    strand(
      [
        [1, 0],
        [1, 0],
      ],
      [0.1],
    ),
  () =>
    strand(
      [
        [1, 0],
        [3, 0],
      ],
      [0],
    ),
  () =>
    strand(
      [
        [1, 0],
        [3, 0],
      ],
      [1],
      -0.1,
    ),
])
  assert.throws(fail, RangeError)

// Map an XY trace into a different 3D plane by an isometry.
// The two solvers share neither positions nor dimensionality.
const map = ([x, y]) => [x * 0.6, y, x * 0.8]
const embed = (p) => map(p).map((v, j) => v + [2.15, 1, -3.5][j])
const pin = (t) => [0.4 * Math.sin(t * 4), 0.18 * Math.sin(t * 7)]
const line = [
  [0, 0],
  [0, -0.12],
  [0, -0.24],
  [0, -0.36],
]
const masses = [0.02, 0.02, 0.04]
const a = strand(line, masses, 0.0001)
const b = strand(line.map(embed), masses, 0.0001)
const params = { substeps: 3, passes: 2, drag: 1 }
for (let frame = 0; frame < 120; frame++) {
  const track = (f) => pin((frame + f) / 60)
  a.step(1 / 60, track, [0, -9.81], params)
  b.step(1 / 60, (f) => embed(track(f)), map([0, -9.81]), params)
  same(a.pos[0], track(1))
  a.pos.forEach((p, i) => same(embed(p), b.pos[i]))
  a.vel.forEach((v, i) => same(map(v), b.vel[i], 1e-7))
}
assert.deepEqual(line[0], [0, 0])
const vel = structuredClone(a.vel)
a.relocate([6, 4])
assert.deepEqual(a.vel, vel)
a.relocate([0, 0], true)
assert(a.vel.flat().every((v) => v === 0))

// A moving pin catches the next point exactly. The fallback direction
// must preserve the original link, even at zero separation.
const catchUp = strand(
  [
    [0, 0],
    [1, 0],
  ],
  [1],
)
catchUp.step(0.1, () => [1, 0], [0, 0])
same(catchUp.pos[1], [2, 0])
for (const opts of [{ substeps: 0 }, { passes: 1.5 }, { drag: -1 }]) {
  assert.throws(() => catchUp.step(0.1, () => [2, 0], [0, 0], opts), RangeError)
}
console.log('Retargeting, 120 mapped 2D/3D poses, cuts, coincident points and input guards passed.')
