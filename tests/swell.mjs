import assert from 'node:assert/strict'
import { swell, chordBound, slopeEstimate } from '../skills/realism-lab/scripts/swell.mjs'
import { followLine, followArc, steer } from '../skills/realism-lab/scripts/follow.mjs'

function near(a, b, tol = 1e-10) {
  assert(Math.abs(a - b) < tol, a + ' vs ' + b + ' within ' + tol)
}
const single = (steepness) => ({ length: 4, amplitude: 0.2, steepness })
const tau = 2 * Math.PI
const fixed = swell([]).at(8, -2, 6)
assert(fixed.ok && fixed.y === 0 && fixed.normal[1] === 1 && fixed.steps === 0)
const line = swell([single(0.65)])
const time = tau / line.waves[0].omega / 6
near(line.label(0, 0, time).x, 0.35836378, 1e-8)
near(line.label(0, 0, time).y, 0.1)
near(line.at(0, 0, time).y, -0.02426039, 1e-8)
assert.equal(line.at(0, 0, time, { steps: 0 }).ok, false)

// Independent 1D inversion by bracketing. Replay all 6,144 phases
// of the Python experiment rather than matching one published crest.
let phases = 0
for (const [s, mm] of [
  [0, 0],
  [0.65, 124.527],
  [0.95, 173.751],
]) {
  const sea = swell([single(s)])
  const { omega, k } = sea.waves[0]
  let max = 0,
    mean = 0
  for (let i = 0; i < 2048; i++) {
    const phase = (i * tau) / 2048,
      t = phase / omega
    let a = -1,
      b = 1
    for (let n = 0; n < 52; n++) {
      const p = (a + b) / 2
      if (p - (s / k) * Math.sin(k * p - phase) > 0) b = p
      else a = p
    }
    const ref = 0.2 * Math.cos((k * (a + b)) / 2 - phase)
    const q = sea.at(0, 0, t)
    assert(q.ok)
    near(q.y, ref, q.heightBound + 2e-14)
    max = Math.max(max, Math.abs(ref - sea.label(0, 0, t).y))
    mean += ref / 2048
    phases++
  }
  near(max * 1000, mm, 5e-4)
  near(mean, -0.1 * s)
}
const waves = [
  { ...single(0.63), direction: [3, -4] },
  { length: 1.41, amplitude: 0.047, steepness: 0.22, direction: [-4, -2], phase: 1 },
  { length: 0.87, amplitude: 0.02, steepness: 0.086, direction: [0.55, 1], phase: -0.45, omega: 7.39 },
]
const sea = swell(waves),
  other = swell(waves.slice().reverse())
let crossings = 0,
  steps = 0,
  worst = 0
const query = (x, z, t) => sea.at(x, z, t, { tolerance: 1e-13 })
for (let i = 0; i < 2048; i++) {
  const u = 4 * Math.sin(i * 0.382),
    v = 2 * Math.cos(i * 0.323),
    t = i * 0.03125
  const real = sea.label(u, v, t)
  const { x, z, y, normal, rise, gradient, velocity } = real
  const q = sea.at(x, z, t)
  assert(q.ok)
  near(q.y, y, q.heightBound + 2e-13)
  near(q.u, u, q.residual / (1 - sea.compression) + 2e-13)
  near(q.v, v, q.residual / (1 - sea.compression) + 2e-13)
  steps += q.steps
  worst = Math.max(worst, q.steps)
  const mirror = other.label(u, v, t)
  near(x, mirror.x)
  near(y, mirror.y)
  near(z, mirror.z)
  near(Math.hypot(...normal), 1)
  assert(normal[1] > 0)
  const h = 1e-6
  const gx = (query(x + h, z, t).y - query(x - h, z, t).y) / (2 * h)
  const gz = (query(x, z + h, t).y - query(x, z - h, t).y) / (2 * h)
  const dy = (query(x, z, t + h).y - query(x, z, t - h).y) / (2 * h)
  near(gx, gradient[0], 1e-6)
  near(gz, gradient[1], 1e-6)
  near(normal[0] + gx * normal[1], 0, 1e-6)
  near(normal[2] + gz * normal[1], 0, 1e-6)
  near(dy, rise, 1e-6)
  const start = sea.label(u, v, t - h),
    end = sea.label(u, v, t + h)
  ;['x', 'y', 'z'].forEach((axis, j) => near((end[axis] - start[axis]) / (2 * h), velocity[j], 1e-6))
  crossings++
}
for (const fail of [
  () => swell([single(1)]),
  () => swell([{ ...single(0.5), direction: [0, 0] }]),
  () => swell([single(0.55), single(-0.48)]),
  () => swell([{ ...single(0.5), length: 0 }]),
  () => swell([single(0.5)], 0),
  () => sea.at(0, 0, 0, { steps: -1 }),
  () => sea.at(0, 0, NaN),
  () => sea.label(0, Infinity, 0),
])
  assert.throws(fail, RangeError)
console.log({ phases, crossings, meanSteps: steps / crossings, worst })

// Independent steady run and brute-force composition under changing rates.
const H = 0.08
for (const rate of [24, 30, 60, 72, 90, 120, 144, 240, 360]) {
  let c = 0
  for (let i = 0; i < rate * 4; i++)
    c = followLine(c, (6 * i) / rate, (6 * (i + 1)) / rate, 1 / rate, H)
  near(24 - c, (6 * H) / Math.LN2)
}
near(followLine(9, 1, 7, 0, H), 9)
const start = { x: 0, v: 6, c: -0.7 }
const a = steer([start], [0], 40, 0.2, H)[0]
near(a.x, 0.45)
near(a.v, 0)
const b = steer([start], [-6], 40, 0.3, H)[0]
near(b.x, 0)
near(b.v, -6)
for (const h of [0, 1e-9, 1e-4, 0.01, 0.125, 0.15, 0.21, 1.25]) {
  const whole = steer([start, { x: 4, v: 1, c: 4 }], [-6, 5], 40, h, H)
  let parts = [start, { x: 4, v: 1, c: 4 }]
  for (let i = 0; i < 13; i++) parts = steer(parts, [-6, 5], 40, h / 13, H)
  for (const axis of [0, 1]) for (const k of ['x', 'v', 'c']) near(whole[axis][k], parts[axis][k])
  near(followLine(start.c, start.x, start.x + h * start.v, h, H), followArc(start, 0, h, H).c)
}
for (const fail of [
  () => steer([start], [0], 40, -0.1, H),
  () => steer([start], [0, 1], 40, 0.1, H),
  () => followLine(0, 0, 0, 1, 0),
  () => followArc(start, Infinity, 0.15, H),
])
  assert.throws(fail, RangeError)
console.log('Steady runs at nine rates, diagonal acceleration, coasting, stop and reversal passed.')

// Verify arbitrary oblique chords with a forward construction. Pick the
// interior height first. Only the two endpoints require numerical inversion.
let seed = 1138114
const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32
let tight = 0,
  elevated = 0,
  misses = 0
const rows = 8192
for (let r = 0; r < rows; r++) {
  const count = 1 + (r % 5),
    waves = []
  const S = r % 7 === 0 ? 0.975 : random() * 0.93
  const t = 10 * random(),
    u = (random() - 0.5) * 4,
    v = (random() - 0.5) * 4
  let x = u,
    z = v,
    y = 0,
    G = 0,
    H = 0,
    F = 0
  for (let j = 0; j < count; j++) {
    const angle = random() * tau,
      dx = Math.cos(angle),
      dz = Math.sin(angle)
    const length = 0.32 + 4.5 * random(),
      k = tau / length,
      A = length * 0.051 * random()
    const omega = 5 - 11 * random(),
      phase = tau * random(),
      s = ((random() < 0.5 ? 1 : -1) * S) / count
    waves.push({ direction: [dx, dz], length, amplitude: A, steepness: s, omega, phase })
    const q = k * (dx * u + dz * v) - omega * t + phase
    x -= (s * dx * Math.sin(q)) / k
    z -= (s * dz * Math.sin(q)) / k
    y += A * Math.cos(q)
    G += A * k
    H += A * k * k
    F += Math.abs(s) * k
  }
  const h = 10 ** (-4 + random() * 4.22)
  const w = random() * tau,
    dx = Math.cos(w),
    dz = Math.sin(w)
  const ratio = [0, 1, 0.5, random(), random()][r % 5]
  const sea = swell(waves)
  const opts = { tolerance: r % 2 ? 1e-4 : 1e-11, steps: 48 }
  const sample = (f) => sea.at(x + f * h * dx, z + f * h * dz, t, opts)
  const a = sample(-ratio),
    b = sample(1 - ratio)
  assert.ok(a.ok && b.ok, 'unsettled case ' + r)
  const error = Math.abs(a.y * (1 - ratio) + b.y * ratio - y)
  const bound = chordBound(sea, t, h, a, b)
  assert.equal(bound, chordBound(sea, t, h, b, a))
  const cost = Math.max(a.heightBound, b.heightBound)
  const L = 1 / (1 - S)
  const global = ((H + G * F * L) * L * L * h * h) / 8 + cost
  const rough = slopeEstimate(a, b, h, dx, dz)
  assert.equal(rough, slopeEstimate(b, a, h, -dx, -dz))
  assert.ok(
    bound >= cost && error <= bound + 3e-13 && bound <= global * (1 + 1e-10) + 1e-15,
    JSON.stringify({ r, error, bound, global }),
  )
  if (rough + cost < error - 3e-13) misses++
  if (error > bound - cost + 3e-13) elevated++
  if (bound) tight = Math.max(tight, error / bound)
}
assert.ok(elevated > 0 && misses > 0 && tight > 0.9)
const hump = swell([{ length: 0.02, amplitude: 0.02, steepness: 0 }])
const left = hump.at(0, 0, 0),
  right = hump.at(0.02, 0, 0)
near(slopeEstimate(left, right, 0.02), 0)
near(left.y - hump.at(0.01, 0, 0).y, 0.04)
assert.ok(chordBound(hump, 0, 0.02, left, right) >= 0.04)
assert.equal(chordBound(swell([]), 0, 1, fixed, fixed), 0)
for (const fail of [
  () => chordBound(hump, 0, 0, left, right),
  () => chordBound(hump, NaN, 0.02, left, right),
  () => chordBound(hump, 0, 0.02, { ...left, ok: false }, right),
  () => slopeEstimate(left, right, 0.02, NaN, 1),
  () => slopeEstimate(left, right, 0.02, 0.2, 0.2),
  () => slopeEstimate(left, right, -1),
])
  assert.throws(fail, RangeError)
console.log({ chords: rows, tight, elevated, misses })
