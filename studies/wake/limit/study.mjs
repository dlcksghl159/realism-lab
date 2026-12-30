// Bounded numerical panel. Importing this module does not run the study.
import assert from 'node:assert/strict'
import { shipped, replay, distance, closer, gap, pilot } from './paths.mjs'
import { refine, directClock } from './force.mjs'
import { measure, score } from './score.mjs'

export const plans = {
  a: [1, 6],
  u: [2, 3],
  v: [3, 2],
  b: [6, 1],
  r: [36, 2],
  w: [36, 4],
  y: [72, 2],
  z: [144, 2],
  F: [144, 4],
  fine: [288, 4],
  finest: [576, 4],
}

export function panel(f) {
  const { a, b, r, worst } = shipped(f)
  const methods = { a, b, r }
  const extra = closer.has(f.key)
  for (const [name, [steps, passes]] of Object.entries(plans)) {
    if (methods[name] || steps > 144) continue
    methods[name] = replay(f, steps, passes, extra)
  }
  const force = refine(f)
  return { methods, force, worst, ...measure(f, methods, force) }
}

export function ladder(f, run) {
  const rows = []
  for (const [name, [steps, passes]] of Object.entries(plans)) {
    const m = run.methods[name] || replay(f, steps, passes)
    const d = distance(m.path, run.force.high.path)
    rows.push({
      steps,
      passes,
      to_R: distance(m.path, run.methods.r.path).rms,
      to_T: d.rms,
      peak_T: d.peak,
      strain_pct: m.strain,
      seam: m.seam,
      repeat: m.repeat ?? '-',
    })
  }
  return rows
}

export function detail(f, run) {
  assert.equal(f.key, pilot)
  const { a, b, r, F } = run.methods
  const t = run.force.high.path
  return t.map((tip, i) => {
    const d = (m, n) => gap(m.path[i], n[i])
    return {
      i,
      pin_x: f.pins[i][0],
      pin_y: f.pins[i][1],
      pin_z: f.pins[i][2],
      A_R: d(a, r.path),
      B_R: d(b, r.path),
      A_F: d(a, F.path),
      B_F: d(b, F.path),
      A_T: d(a, t),
      B_T: d(b, t),
      R_T: d(r, t),
      F_T: d(F, t),
      R_F: d(r, F.path),
      T_x: tip[0],
      T_y: tip[1],
      T_z: tip[2],
    }
  })
}

// Illustrate the measured tick with the greatest B-to-spring distance.
export function snapshot(run, rows) {
  const i = rows.reduce((best, row) => (row.B_T > best.B_T ? row : best)).i
  const { a, b, r } = run.methods
  return a.chains[i].map((point, node) => {
    const out = { i, node }
    for (const [tag, p] of [
      ['A', point],
      ['B', b.chains[i][node]],
      ['R', r.chains[i][node]],
    ])
      for (let j = 0; j < 3; j++) out[tag + '_' + 'xyz'[j]] = p[j]
    return out
  })
}

// Keep only one sea's sampled mast in memory at a time.
export function schedules() {
  let key = '',
    clock = null
  const common = []
  function inspect(f, run) {
    const seaKey = f.s + '-' + f.angle
    if (seaKey !== key) {
      clock = null
      clock = directClock(f)
      key = seaKey
    }
    const force = { LH: run.force }
    for (const mode of ['LV', 'CH', 'CV']) force[mode] = refine(f, mode, clock)
    const direct = force.CV.high.path
    const base = force.LH.high.path
    const rows = []
    const result = { hz: f.hz, modes: {} }
    for (const [mode, test] of Object.entries(force)) {
      const path = test.high.path
      const { values } = score(f, run.methods, path)
      const { A, B, margin, ticks_A, flips } = values
      rows.push({
        mode,
        A,
        B,
        margin,
        ticks_A,
        flips,
        to_LH: distance(path, base).rms,
        to_CV: distance(path, direct).rms,
        rate: test.high.rate,
        last: test.last.rms,
        last_peak: test.last.peak,
        shortest_mm: 1000 * test.min,
        resolved: Number(test.ok),
        seam: test.high.seam,
        repeat: test.high.repeat,
      })
      if (seaKey === '90-60') {
        result.modes[mode] = path.filter((_, i) => i % (f.hz / 15) === 0)
      }
    }
    if (seaKey === '90-60') common.push(result)
    return rows
  }
  function pairs() {
    const rows = []
    const P = common.sort((a, b) => a.hz - b.hz)
    assert.deepEqual(
      P.map((q) => q.hz),
      [15, 60, 90],
    )
    for (const mode of ['LH', 'LV', 'CH', 'CV']) {
      for (let i = 0; i < 3; i++)
        for (let j = i + 1; j < 3; j++) {
          const a = P[i].modes[mode],
            b = P[j].modes[mode]
          assert(a.length === 120 && b.length === 120)
          rows.push({ mode, one: P[i].hz, two: P[j].hz, ...distance(a, b) })
        }
    }
    return rows
  }
  return { inspect, pairs }
}
