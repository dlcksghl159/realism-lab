// One collinear, loaded edge. Distances stay positive in both controls.
import assert from 'node:assert/strict'
import { strand } from '../../../skills/realism-lab/scripts/strand.mjs'
import { distance, mass, rest, compliance, drag, eps } from './paths.mjs'
import { springs, rates } from './force.mjs'

const origin = [0, 0, 0],
  g = [25, 0, 0]
const equilibrium = mass * compliance * g[0]
const deflection = 0.02
const tick = 60,
  count = 12

function expected(offset) {
  const d = drag / 2
  const w = Math.sqrt(1 / (mass * compliance) - d * d)
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 1) / tick
    const x = offset * Math.exp(-d * t) * (Math.cos(w * t) + (d / w) * Math.sin(w * t))
    return [rest + equilibrium + x, 0, 0]
  })
}

function solve(offset, n, p) {
  const s = strand([origin, [rest, 0, 0]], [mass], compliance)
  s.pos[1][0] += equilibrium + offset
  const ctrl = springs(origin, 1, equilibrium + offset)
  const path = []
  for (let i = 0; i < count; i++) {
    if (p > 0) {
      s.step(1 / tick, () => origin, g, { substeps: n, passes: p, drag })
      path.push(s.pos[1].slice())
    } else {
      for (let j = 0; j < n; j++) ctrl.step(1 / (n * tick), origin, origin, origin, g, g, g)
      path.push(ctrl.tip())
    }
    assert(path.at(-1)[0] > 0)
  }
  return path
}

// One positive collinear edge. Center displacement at the static loaded
// position. This scalar recurrence is independent of strand.step().
function linearStep(offset, n) {
  const h = 1 / (n * tick),
    w2 = 1 / (mass * compliance)
  const fade = Math.exp(-drag * h),
    den = 1 + h * h * w2
  let x = offset,
    v = 0
  const path = []
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < n; j++) {
      const next = (x + h * fade * v) / den
      v = (fade * v - h * w2 * x) / den
      x = next
    }
    path.push([rest + equilibrium + x, 0, 0])
  }
  const determinant = fade / den,
    trace = (1 + fade) / den
  assert(trace * trace < 4 * determinant)
  return { path, decay: -Math.log(determinant) / (2 * h) }
}

export function oneMass() {
  const rows = []
  const one = solve(deflection, 1, 1)
  const six = solve(deflection, 1, 6)
  assert(distance(one, six).peak < eps)
  for (const [n, p] of [
    [1, 1],
    [1, 6],
    [6, 1],
    [36, 2],
    [72, 2],
    [144, 4],
    [288, 4],
    [576, 4],
    ...rates.map((v) => [v / tick, 0]),
  ]) {
    const path = solve(deflection, n, p)
    const settled = solve(0, n, p)
    const { rms, peak } = distance(path, expected(deflection))
    const still = distance(settled, expected(0)).peak
    assert(still < eps)
    let decay = '-'
    if (p) {
      const linear = linearStep(deflection, n)
      assert(distance(linear.path, path).peak < eps)
      decay = linear.decay
    }
    rows.push({
      model: p ? 'strand' : 'RK4',
      steps_s: n * tick,
      passes: p || '-',
      rms,
      peak,
      still,
      decay,
    })
  }
  return rows
}
