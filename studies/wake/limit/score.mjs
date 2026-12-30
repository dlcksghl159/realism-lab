// All distances below are in mm. The same index names the same tick.
import assert from 'node:assert/strict'
import { distance, gap, eps } from './paths.mjs'

// RMS over the displayed linearly interpolated poses including the wrap.
// Root correction is a common translation. The difference is affine.
export function display(a, b) {
  let sum = 0
  for (let i = 0; i < a.length; i++) {
    const next = (i + 1) % a.length
    for (let j = 0; j < 3; j++) {
      const x = a[i][j] - b[i][j]
      const y = a[next][j] - b[next][j]
      sum += (x * x + x * y + y * y) / 3
    }
  }
  return 1000 * Math.sqrt(sum / a.length)
}

// Component of the reference displacement T - R along the axis from B to A.
// Subtract this component from R's signed margin to recover T's margin.
export function projection(a, b, r, t) {
  const ab = distance(a, b).rms
  assert(ab > 0)
  let dot = 0
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < 3; j++) dot += (t[i][j] - r[i][j]) * (a[i][j] - b[i][j])
  }
  const parallel = (1e6 * dot) / (a.length * ab)
  let residual = 0
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < 3; j++) {
      const u = t[i][j] - r[i][j] - (parallel / ab) * (a[i][j] - b[i][j])
      residual += u * u
    }
  }
  const perpendicular = 1000 * Math.sqrt(residual / a.length)
  assert(Math.abs(Math.hypot(parallel, perpendicular) - distance(t, r).rms) < eps)
  return parallel
}

export const winner = (a, b) => (Math.abs(a - b) <= eps ? 'tie' : a < b ? 'A' : 'B')
export function score(f, runs, t) {
  const { a, b, r, u, v } = runs
  const R = r.path
  const A = distance(a.path, t),
    B = distance(b.path, t)
  const margin = (A.rms ** 2 - B.rms ** 2) / (2 * distance(a.path, b.path).rms)
  const towardA = projection(a.path, b.path, R, t)
  const counts = { A: 0, B: 0, tie: 0 }
  const swapped = []
  for (let i = 0; i < f.n; i++) {
    const ra = gap(a.path[i], R[i]),
      rb = gap(b.path[i], R[i])
    const ta = gap(a.path[i], t[i]),
      tb = gap(b.path[i], t[i])
    const before = winner(ra, rb),
      after = winner(ta, tb)
    counts[after]++
    if (before !== after && before !== 'tie' && after !== 'tie') {
      swapped.push({ i, ra, rb, ta, tb, margin: Math.min(Math.abs(ra - rb), Math.abs(ta - tb)) })
    }
  }
  swapped.sort((x, y) => y.margin - x.margin || x.i - y.i)
  return {
    values: {
      A: A.rms,
      B: B.rms,
      two: distance(u.path, t).rms,
      three: distance(v.path, t).rms,
      peak_A: A.peak,
      peak_B: B.peak,
      xy_A: distance(a.path, t, 2).rms,
      xy_B: distance(b.path, t, 2).rms,
      line_A: display(a.path, t),
      line_B: display(b.path, t),
      margin,
      towardA,
      ticks_A: counts.A,
      ticks_B: counts.B,
      ties: counts.tie,
      flips: swapped.length,
    },
    strongest: swapped[0],
  }
}

export function measure(f, methods, force) {
  const { a, b, r, F, w, y, z } = methods
  const targets = { R: r.path, F: F.path, T: force.high.path }
  const T = targets.T
  const scores = {}
  const flips = []
  for (const [target, t] of Object.entries(targets)) {
    const { values, strongest } = score(f, methods, t)
    scores[target] = values
    assert(Math.abs(values.margin + values.towardA - scores.R.margin) < eps)
    if (strongest) {
      const { i, ra, rb, ta, tb } = strongest
      flips.push({ target, index: i, t: i / f.hz, ra, rb, ta, tb })
    }
  }
  const panel = {
    AB: distance(a.path, b.path).rms,
    RF: distance(r.path, F.path).rms,
    RT: distance(r.path, T).rms,
    FT: distance(F.path, T).rms,
    step_36_72: distance(r.path, y.path).rms,
    step_72_144: distance(y.path, z.path).rms,
    pass_36: distance(r.path, w.path).rms,
    pass_144: distance(z.path, F.path).rms,
    pct_A: a.strain,
    pct_B: b.strain,
    pct_R: r.strain,
    rate: force.high.rate,
    first: force.first.rms,
    first_peak: force.first.peak,
    last: force.last.rms,
    last_peak: force.last.peak,
    shortest_mm: 1000 * force.min,
    resolved: Number(force.ok),
  }
  return { panel, scores, flips }
}
