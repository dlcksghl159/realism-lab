// Reconstruct the published input clock. Read the public deck to check that
// this separate replay uses the same complete poses, tick times and units.
import assert from 'node:assert/strict'
import { buildDeck, ticks } from '../../../web/wake/deck.mjs'
import { water, floatRig, anchor, links, length, contact } from '../../../web/wake/motion.mjs'
import { xyz, lerp, add } from '../../../web/wake/space.mjs'
import { strand } from '../../../skills/realism-lab/scripts/strand.mjs'

export const seconds = 8
export const mass = 0.012
export const rest = 0.12
export const compliance = 0.0004
export const drag = 15
export const eps = 1e-5 // mm
export const limit = 14.4 // mm
export const pilot = '90-60-60'
export const closer = new Set(['65-0-30', pilot, '90-60-15', '90-60-90', '90-0-60', '0-0-60'])

export function* settings() {
  assert.deepEqual(ticks, [15, 24, 30, 60, 90])
  assert.equal(length, seconds)
  assert.equal(links, 6)
  assert.equal(floatRig.compliance, compliance)
  assert.equal(floatRig.drag, drag)
  for (const s of [0, 45, 65, 89, 90])
    for (const angle of [0, 60])
      for (const hz of ticks) yield { s, angle, hz, key: [s, angle, hz].join('-') }
}

export function mast(sea, t) {
  return xyz(contact(sea, t, 0, floatRig).pose, anchor)
}

export function field(t, hz = 1) {
  const a = (2 * Math.PI * t) / (seconds * hz)
  return [25 + 5 * Math.sin(19 * a), -9.81 + 7 * Math.sin(11 * a), 4.8 * Math.cos(13 * a)]
}

export function drive(spec) {
  const { s, angle, hz } = spec
  const sea = water(s / 100, angle)
  const n = seconds * hz
  const pins = Array.from({ length: n + 1 }, (_, i) => mast(sea, i / hz))
  const forces = Array.from({ length: n }, (_, i) => field(i, hz))
  return { ...spec, sea, n, pins, forces }
}

export const gap = (a, b) => 1000 * Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

export function distance(a, b, dims = 3) {
  assert.equal(a.length, b.length)
  let squared = 0
  let peak = 0
  for (let i = 0; i < a.length; i++) {
    let d2 = 0
    for (let k = 0; k < dims; k++) d2 += (a[i][k] - b[i][k]) ** 2
    squared += d2
    peak = Math.max(peak, d2)
  }
  return { rms: 1000 * Math.sqrt(squared / a.length), peak: 1000 * Math.sqrt(peak) }
}

export function replay(f, substeps, passes, third = false, keep = false) {
  const init = Array.from({ length: links + 1 }, (_, i) => add(f.pins[0], [i * rest, 0, 0]))
  const s = strand(init, Array(links).fill(mass), compliance)
  const path = [],
    extra = [],
    chains = []
  let strain = 0
  let seam = 0
  for (let cycle = 0; cycle < (third ? 3 : 2); cycle++) {
    for (let i = 0; i < f.n; i++) {
      if (cycle === 1) {
        if (keep) chains.push(s.pos.map((p) => p.slice()))
        path.push(s.pos[links].slice())
        for (let j = 1; j <= links; j++)
          strain = Math.max(strain, Math.abs(gap(s.pos[j - 1], s.pos[j]) / (rest * 1000) - 1))
      }
      if (cycle === 2) extra.push(s.pos[links].slice())
      s.step(1 / f.hz, (u) => lerp(f.pins[i], f.pins[i + 1], u), f.forces[i], {
        substeps,
        passes,
        drag,
      })
    }
    if (cycle === 1) seam = gap(s.pos[links], path[0])
  }
  assert(Number.isFinite(strain + seam))
  return {
    path,
    chains,
    strain: 100 * strain,
    seam,
    repeat: third ? distance(path, extra).rms : null,
  }
}

export function shipped(f) {
  const more = closer.has(f.key)
  const a = replay(f, 1, 6, more, true)
  const b = replay(f, 6, 1, more, true)
  const r = replay(f, 36, 2, more, true)
  const deck = buildDeck({ trial: 'cloth', s: f.s, angle: f.angle, hz: f.hz, fixed: true }, [])
  assert.equal(deck.rate, f.hz)
  assert.equal(deck.curve.length, f.n)
  let worst = 0
  for (let i = 0; i < f.n; i++) {
    const display = deck.frame(i / f.hz, true).ribbons
    for (const [method, world] of [
      [a, display.base],
      [b, display.current],
      [r, display.fine],
    ])
      for (let j = 0; j <= links; j++) worst = Math.max(worst, gap(method.chains[i][j], world[j]))
    const halfway = deck.frame((i + 0.5) / f.hz, true).errors
    for (const [index, m] of [a, b].entries()) {
      worst = Math.max(worst, Math.abs(gap(m.path[i], r.path[i]) - 1000 * deck.curve[i][index]))
      const mid = lerp(m.path[i], m.path[(i + 1) % f.n], 0.5)
      const target = lerp(r.path[i], r.path[(i + 1) % f.n], 0.5)
      worst = Math.max(worst, Math.abs(gap(mid, target) - 1000 * halfway[index]))
    }
  }
  for (const [index, m] of [a, b].entries())
    worst = Math.max(worst, Math.abs(distance(m.path, r.path).rms - 1000 * deck.rms[index]))
  assert(worst <= eps, 'Deck disagreement in mm for ' + f.key + ' = ' + worst)
  return { a, b, r, worst }
}
