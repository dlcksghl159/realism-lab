import assert from 'node:assert/strict'
import { release, fly } from '../skills/realism-lab/scripts/release.mjs'
const mag = (a) => Math.hypot(...a)
const sub = (a, b) => a.map((v, i) => v - b[i])
const same = (a, b, tol = 2e-10) =>
  assert(mag(sub(a, b)) <= tol * (1 + mag(b)), JSON.stringify({ a, b }))
const z = [0, 0, 0],
  scratch = new Float32Array(3)
const emit = release(
  (t) => {
    scratch[0] = t
    return scratch
  },
  4,
  { step: 0.125, kick: [0, 0, 1] },
)
scratch.fill(909)
assert.deepEqual(emit, { time: 4, position: [4, 0, 0], velocity: [1, 0, 1] })
assert.equal(fly(emit, 3), null)
const independent = fly(emit, 4)
independent.velocity[0] = 9
assert.equal(emit.velocity[0], 1)
for (const [side, expected] of [
  ['past', -1],
  ['future', 1],
  ['both', 0],
]) {
  const m = release((t) => [0, Math.abs(t), 0], 0, { side })
  assert.equal(m.velocity[1], expected)
}
let checks = 0
for (const w of [-21, -2.71828, 0, 0.02, 6.12, 33]) {
  for (let j = 0; j < 205; j++) {
    const t = j * 0.009
    const m = release((u) => [u + 3 * Math.cos(w * u), 0.7 * u + 3 * Math.sin(w * u), 1], t, {
      step: 0.000001,
    })
    same(m.velocity, [1 - 3 * w * Math.sin(w * t), 0.7 + 3 * w * Math.cos(w * t), 0], 1e-8)
    checks++
  }
}
const start = { position: [2, 3, 4], velocity: [-6, 2, 9], time: 0 }
const gravity = [0, -9.81, 0],
  wind = [-3.62, 0.21, 1.14]
function integrate(dt, steps, drag) {
  // Independent RK4 evolution in first-order state space.
  const slope = (q) => q.slice(3).concat(gravity.map((g, i) => g + drag * (wind[i] - q[i + 3])))
  let state = [...start.position, ...start.velocity]
  const h = dt / steps
  const next = (b, k) => state.map((v, i) => v + k * h * b[i])
  for (let i = 0; i < steps; i++) {
    const a = slope(state),
      b = slope(next(a, 0.5)),
      c = slope(next(b, 0.5)),
      d = slope(next(c, 1))
    state = state.map((v, i) => v + (h * (a[i] + 2 * b[i] + 2 * c[i] + d[i])) / 6)
  }
  return state
}
let worst = 0
for (const drag of [
  0, 1e-24, 1e-17, 1e-12, 0.000003, 0.003, 0.0099999999, 0.0100000001, 0.34, 1, 3.5, 21, 59,
]) {
  for (const t of [0, 0.000001, 0.0004, 0.075, 0.177, 0.73, 1, 2]) {
    const a = fly(start, t, { drag, gravity, wind })
    const result = [...a.position, ...a.velocity]
    const ref = integrate(t, Math.ceil(1500 + 141 * t * drag), drag)
    same(result, ref, 2e-10)
    worst = Math.max(worst, mag(sub(result, ref)))
    const split = fly(start, t * 0.46, { drag, gravity, wind })
    const b = fly({ ...split, time: t * 0.46 }, t, { drag, gravity, wind })
    same(a.position, b.position)
    same(a.velocity, b.velocity)
    checks++
  }
}
same(fly(start, 2, { gravity }).position, [-10, -12.62, 22])
same(fly(start, 5, { drag: 1e16, wind, gravity }).velocity, wind)
same(
  fly(start, 5, { drag: 1e16, wind, gravity }).position,
  wind.map((x, i) => start.position[i] + 5 * x),
)
for (const options of [
  { side: 'mid' },
  { step: 0 },
  { step: Infinity },
  { inherit: NaN },
  { step: 1e-300 },
  { kick: [1, 0] },
])
  assert.throws(() => release(() => z, 1, options))
for (const options of [{ wind: [0, 1, Infinity] }, { drag: -1 }, { gravity: [1] }, { drag: NaN }]) {
  assert.throws(() => fly(start, 1, options))
}
assert.throws(() => release(() => [0, Infinity, 0], 0))
assert.throws(() => fly(start, NaN))
console.log(
  checks,
  'analytic rotations and trajectories checked. Largest RK4 space and speed vector error',
  worst,
)
