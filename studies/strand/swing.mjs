import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { strand } from '../../skills/realism-lab/scripts/strand.mjs'

const round = (v) => Number(v.toFixed(6))
function assertNear(a, b, m = 1e-10) {
  assert(Math.abs(a - b) < m, a + ' vs ' + b)
}

// Step a single mass through an exact static equilibrium.
// A compliant spring supports mg at stretch alpha * mg.
for (const dim of [2, 3])
  for (const substeps of [1, 2, 6])
    for (const passes of [1, 6]) {
      const origin = Array(dim).fill(0)
      const target = origin.slice()
      target[1] = -0.42
      const c = strand([origin, target], [0.06], 0.015)
      const acc = origin.slice()
      acc[1] = -9.81
      const expected = target[1] + acc[1] * 0.06 * 0.015
      c.pos[1][1] = expected
      for (let i = 0; i < 60; i++) c.step(1 / 60, () => origin, acc, { passes, substeps })
      assertNear(c.pos[1][1], expected)
      assertNear(c.vel[1][1], 0)
    }
assert.throws(() =>
  strand(
    [
      [0, 0],
      [0, 0],
    ],
    [1],
  ),
)
assert.throws(() =>
  strand(
    [
      [0, 0],
      [0, 1],
    ],
    [0],
  ),
)
assert.throws(() =>
  strand(
    [
      [0, 0],
      [0, 1, 0],
    ],
    [1],
  ),
)
assert.throws(() =>
  strand(
    [
      [0, 0],
      [0, 1],
    ],
    [],
  ),
)
const folded = strand(
  [
    [0, 0],
    [0, -1],
  ],
  [1],
)
assert.throws(() => folded.step(-1, () => [1, 1], [0, 0]))
assert.throws(() => folded.step(1, () => [1, 1], [0, 0], { passes: 1.1 }))
assert.throws(() => folded.step(1, () => [1, 1], [0, 0], { substeps: 0 }))
folded.step(1 / 60, () => [0, -1], [0, 0])
assert.equal(folded.pos[1][1], -2)
folded.relocate([2, 3], true)
assert.deepEqual(folded.pos, [
  [2, 3],
  [2, 2],
])
assert.deepEqual(folded.vel, [
  [0, 0],
  [0, 0],
])

// The pin makes a smooth trip out and back in 1.2 s, then comes to rest.
function pin(t, d) {
  const a = 2 * Math.PI * Math.min(1, Math.max(0, t / 1.2))
  return [
    0.22 * (1 - Math.cos(a)),
    0.028 * (1 - Math.cos(2 * a)),
    0.105 * Math.sin(a) * (1 - Math.cos(a)),
  ].slice(0, d)
}

function model(n, d, compliance) {
  const nodes = Array.from({ length: n + 1 }, (_, i) => [0, (-0.72 * i) / n, 0].slice(0, d))
  const masses = Array(n).fill(0.12 / n)
  masses[n - 1] += 0.025
  return strand(nodes, masses, compliance)
}

function run(row, hz, substeps, passes, mode = 'curve') {
  let { n, d, compliance } = row
  const s = model(n, d, compliance)
  const g = [0, -9.81, 0].slice(0, d)
  const samples = []
  for (let k = 1; k <= hz * 2; k++) {
    const T = (k - 1) / hz
    const begin = pin(T, d),
      end = pin(T + 1 / hz, d)
    const anchor = (u) => {
      if (mode === 'linear') return begin.map((v, j) => v + u * (end[j] - v))
      if (mode === 'held') return end
      return pin(T + u / hz, d)
    }
    s.step(1 / hz, anchor, g, { substeps, passes, drag: 1.7 })
    const lengths = s.pos.slice(1).map((p, i) => Math.hypot(...p.map((x, j) => x - s.pos[i][j])))
    const strains = lengths.map((v, i) => Math.abs(v / s.rest[i] - 1))
    samples.push({ strain: Math.max(...strains), tip: s.pos[n].slice() })
  }
  return samples
}
function compare(a, b) {
  const ratio = b.length / a.length
  assert(Number.isInteger(ratio))
  const errors = a.map(({ tip }, i) => {
    const ref = b[(i + 1) * ratio - 1].tip
    return Math.hypot(...tip.map((v, j) => v - ref[j]))
  })
  return {
    peakStrainPercent: round(100 * Math.max(...a.map((v) => v.strain))),
    rmsTipMm: round(1000 * Math.sqrt(errors.reduce((acc, x) => acc + x * x, 0) / a.length)),
    peakTipMm: round(1000 * Math.max(...errors)),
  }
}
const cases = []
for (const d of [2, 3])
  for (const n of [6, 12])
    for (const compliance of [0, 0.004]) {
      const row = { n, d, compliance }
      const ref = run(row, 120, 16, 12)
      const referenceCheck = compare(run(row, 120, 8, 8), ref)
      const finer = run(row, 120, 32, 16)
      const checkFiner = compare(ref, finer)
      for (const hz of [30, 60, 120]) {
        const policies = {}
        for (const steps of [1, 2, 3, 6])
          policies['s' + steps] = compare(run(row, hz, steps, 6 / steps), ref)
        policies.p12 = compare(run(row, hz, 1, 12), ref)
        policies.held = compare(run(row, hz, 6, 1, 'held'), ref)
        policies.linear = compare(run(row, hz, 6, 1, 'linear'), ref)
        for (const k of [1, 6]) {
          const delta = compare(run(row, hz, k, 6 / k), finer)
          policies['rmsFiner' + k] = delta.rmsTipMm
        }
        cases.push({ ...row, hz, referenceCheck, checkFiner, ...policies })
      }
    }
// Try a cut of 1.6 m after half a second. Both versions see the same pin.
// Compare with the continuing trajectory translated by the same constant.
function cut(rebase) {
  const n = 12,
    d = 3
  const s = model(n, d, 0.004)
  const control = model(n, d, 0.004)
  const shift = (p) => [p[0] + 1.6, p[1], p[2]]
  let speed = 0,
    error = 0
  for (let k = 0; k < 60; k++) {
    if (k === 30 && rebase) s.relocate(shift(s.pos[0]))
    const cfg = { substeps: 6, passes: 1, drag: 1.7 }
    control.step(1 / 60, (u) => pin((k + u) / 60, d), [0, -9.81, 0], cfg)
    s.step(
      1 / 60,
      (u) => (k < 30 ? pin((k + u) / 60, d) : shift(pin((k + u) / 60, d))),
      [0, -9.81, 0],
      cfg,
    )
    if (k < 30) continue
    const target = shift(control.pos[n])
    error = Math.max(error, Math.hypot(...s.pos[n].map((v, j) => v - target[j])))
    speed = Math.max(speed, Math.hypot(...s.vel[n]))
  }
  return { tipDisplacementM: round(error), peakTipMps: round(speed) }
}
const jump = { unhandled: cut(false), translated: cut(true) }
assert.equal(jump.translated.tipDisplacementM, 0)
const file = new URL('./results.json', import.meta.url)
const output = JSON.stringify({ cases, jump }, null, 2) + '\n'
if (process.argv.includes('--write')) writeFileSync(file, output)
else assert.equal(readFileSync(file, 'utf8').replaceAll('\r\n', '\n'), output)
console.log(
  cases.length,
  'matched paths, max discrepancy of finer references mm',
  Math.max(...cases.map((r) => r.referenceCheck.rmsTipMm)),
)
for (const name of ['s1', 's2', 's3', 's6', 'held', 'linear'])
  console.log(
    name,
    ...['peakStrainPercent', 'rmsTipMm', 'peakTipMm'].map((k) =>
      round(cases.reduce((s, r) => s + r[name][k], 0) / cases.length),
    ),
  )
console.log(jump)
