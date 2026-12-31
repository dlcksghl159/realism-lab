import { encounter } from '../../skills/realism-lab/scripts/encounter.mjs'
import { swell } from '../../skills/realism-lab/scripts/swell.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const near = (a, b, eps = 2e-10) => assert.ok(Math.abs(a - b) <= eps, [a, b])
let probes = 0
const pairs = (sign) => [
  { length: 128, amplitude: 1 },
  { length: 16, amplitude: 0.5, direction: [sign, 0] },
]
for (const [name, n] of [
  ['strip', 1],
  ['refined', 2],
]) {
  const rows = (await readFile(new URL(name + '.tsv', import.meta.url), 'utf8')).trim().split(/\r?\n/)
  const keys = rows.shift().split('\t')
  for (const row of rows) {
    const words = row.split('\t')
    const r = Object.fromEntries(keys.map((key, i) => [key, words[i]]))
    const waves = pairs(r.short === 'right' ? 1 : -1)
    const opts = {
      sigma: +r.sigma_m,
      velocity: [+r.camera_m_s, 0],
      step: 1 / (30 * n),
      spacing: 0.25 / n,
    }
    const s = encounter(waves, opts)
    near(s.moving, +r.D_continuum)
    // Archive uses an explicit six-sigma discrete kernel, helper uses a continuous Gaussian.
    near(s.sampled, +r.D_sampled, 2e-8)
    assert.equal(s.movingSign, r.continuum_sign === 'L' ? -1 : 1)
    assert.equal(s.sampledSign, s.movingSign)
    assert.ok(!s.spaceRisk && !s.timeRisk)
    near(encounter(waves, { ...opts, velocity: [s.zeroSpeed, 0] }).moving, 0)
    assert.equal(encounter(waves, { ...opts, velocity: [0, 0] }).moving, s.fixed)
    probes++
  }
}
assert.equal(probes, 16)
const coasts = encounter(pairs(1), { sigma: 2, velocity: [7, 0] })
near(coasts.zeroSpeed, 5.93849088877276)
assert.equal(coasts.moving, coasts.sampled)
assert.equal(coasts.fixedSign, 1)
assert.equal(coasts.movingSign, -1)
const list = (d) => d.map((direction) => ({ direction, length: 16, amplitude: 1 }))
const target = { velocity: [7, 0] }
const along = encounter(
  list([
    [1, 0],
    [-1, 0],
  ]),
  target,
)
const across = encounter(
  list([
    [0, 1],
    [0, -1],
  ]),
  target,
)
near(along.fixed, across.fixed)
assert.ok(along.moving < 0 && across.moving === 0)
assert.equal(across.zeroSpeed, null)
const shift = encounter(list([[3, 4]]), { velocity: [0, 13] })
assert.ok(shift.moving < 0 && shift.fixed > 0)
const reversed = encounter(list([[3, 4]]), { velocity: [0, 13], axis: [-3, 0] })
near(shift.moving, -reversed.moving)
near(shift.zeroSpeed, -reversed.zeroSpeed)

// Check analytic terms against the spatial and temporal gradients of a real linear mesh sampler.
let cases = 0
for (let angle = 0; angle < 24; angle++) {
  const u = (angle * Math.PI) / 12
  const axis = [Math.cos(u), Math.sin(u)]
  for (const sign of [1, -1])
    for (const sigma of [0, 0.25, 2]) {
      const direction = [Math.cos(2 * u + 0.4), sign * Math.sin(2 * u + 0.4)],
        velocity = [7, -3]
      const lambda = 13,
        k = (2 * Math.PI) / lambda,
        omega = Math.sqrt(9.81 * k)
      const wave = { length: lambda, amplitude: 0.6, steepness: 0, direction }
      const estimate = encounter([wave], { axis, velocity, sigma })
      let sum = 0
      const A = wave.amplitude * Math.exp(-0.5 * (k * sigma) ** 2)
      for (const phase of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
        const sample = swell([{ ...wave, amplitude: A, phase }]).at(8, 5, 0.23)
        const [gx, gz] = sample.gradient
        const rate = sample.rise + gx * velocity[0] + gz * velocity[1]
        sum -= (gx * axis[0] + gz * axis[1]) * rate
      }
      near(sum / 4 / (0.5 * A * A * omega * k), estimate.moving)
      cases++
    }
}
const source = [{ length: 2, amplitude: 1, omega: 4 }]
const aliased = encounter(source, { step: 1 })
assert.ok(aliased.timeRisk && !aliased.spaceRisk && aliased.sampledSign === -1)
const coarse = encounter(source, { spacing: 1.5 })
assert.ok(coarse.spaceRisk && !coarse.timeRisk && coarse.sampledSign === -1)
for (const flat of [[], [{ length: 2, amplitude: 0 }]]) {
  const s = encounter(flat)
  assert.equal(s.fixed, null)
  assert.equal(s.movingSign, 0)
  assert.equal(s.zeroSpeed, null)
}
for (const input of [
  { step: -1 },
  { spacing: -1 },
  { gravity: 0 },
  { sigma: NaN },
  { axis: [0, 0] },
  { axis: [1] },
  { velocity: [1, Infinity] },
  { margin: -1 },
])
  assert.throws(() => encounter(source, input), RangeError)
for (const input of [
  { length: 0 },
  { amplitude: -1 },
  { direction: [0, 0] },
  { omega: 0 },
  { steepness: 0.1 },
  { amplitude: 1e240 },
]) {
  assert.throws(() => encounter([{ ...source[0], ...input }]), RangeError)
}
console.log(
  probes,
  'recorded cases,',
  cases,
  'mesh checks, opposing directions, tracking and alias checks',
)
