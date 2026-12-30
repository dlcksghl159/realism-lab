import { swell } from '../../skills/realism-lab/scripts/swell.mjs'

const tau = 2 * Math.PI,
  tol = 1e-7

// The earlier safeguard, using the same horizontal field and residual bound.
function first(waves, x, z, t) {
  let S = 0,
    B = 0,
    evals = 0
  for (const w of waves) {
    S += Math.abs(w.steepness)
    B += w.k * w.amplitude
  }
  function evaluate(u, v) {
    evals++
    let X = u,
      Z = v,
      y = 0,
      xx = 1,
      xz = 0,
      zz = 1
    for (const { k, omega, phase, steepness, amplitude, dx, dz } of waves) {
      const a = k * (dx * u + dz * v) - omega * t + phase,
        c = Math.cos(a)
      const d = (-steepness / k) * Math.sin(a),
        s = steepness * c
      X += d * dx
      Z += d * dz
      y += amplitude * c
      xx -= s * dx * dx
      xz -= s * dx * dz
      zz -= s * dz * dz
    }
    const a = X - x,
      b = Z - z
    return { u, v, y, a, b, r: Math.hypot(a, b), xx, xz, zz }
  }
  let q = evaluate(x, z)
  for (let i = 0; ; i++) {
    const { u, v, y, a, b, r, xx, xz, zz } = q
    const ok = Math.max(r, (B * r) / (1 - S)) <= tol
    if (ok || i === 24) return { y, ok, evaluations: evals }
    const det = xx * zz - xz * xz
    const candidate = evaluate(u - (zz * a - xz * b) / det, v - (xx * b - xz * a) / det)
    q = candidate.r <= 0.75 * r ? candidate : evaluate(u - a, v - b)
  }
}

export function inverseReport() {
  const table = [
    'waves\tangle\tcompression\torigin_m\tmethod\tn\tuncertified\theight_misses\tfalse_passes\tpeak_error_um\tmean_reads\tmax_reads',
  ]
  let total = 0
  function group(scene, angle, s, origin, calls) {
    const variants = scene === 1 ? ['label', 'first', 'shorter'] : ['label', 'first', 'four', 'shorter']
    const records = variants.map((method) => ({
      method,
      fail: 0,
      bad: 0,
      lost: 0,
      peak: 0,
      cost: 0,
      worst: 0,
    }))
    let n = 0
    for (const [sea, x, z, t, h] of calls) {
      n++
      for (const row of records) {
        const opt = row.method === 'label' ? 0 : row.method === 'four' ? 4 : 24
        const r = row.method === 'first' ? first(sea.waves, x, z, t) : sea.at(x, z, t, { steps: opt })
        const e = Math.abs(r.y - h)
        if (!Number.isFinite(e)) throw new RangeError('Non-finite height')
        row.fail += Number(!r.ok)
        row.bad += Number(e > tol)
        row.lost += Number(r.ok && e > tol)
        row.peak = Math.max(row.peak, e)
        row.cost += r.evaluations
        row.worst = Math.max(row.worst, r.evaluations)
      }
    }
    for (const row of records) {
      total += n
      table.push(
        [
          scene,
          angle,
          s,
          origin,
          row.method,
          n,
          row.fail,
          row.bad,
          row.lost,
          (row.peak * 1e6).toFixed(4),
          (row.cost / n).toFixed(3),
          row.worst,
        ].join('\t'),
      )
    }
  }
  function* pilot(s) {
    const sea = swell([{ length: 4, amplitude: 0.2, steepness: s }])
    const { k, omega } = sea.waves[0]
    for (let i = 0; i < 16384; i++) {
      const p = (tau * (i + 0.5)) / 16384
      let a = -1,
        b = 1
      for (let j = 0; j < 55; j++) {
        const u = (a + b) / 2
        if (u - (s / k) * Math.sin(k * u - p) > 0) b = u
        else a = u
      }
      yield [sea, 0, 0, p / omega, 0.2 * Math.cos((k * (a + b)) / 2 - p)]
    }
  }

  function* pairs(angle, s, D) {
    const axis = (a) => [Math.cos((a * tau) / 360), Math.sin((a * tau) / 360)]
    const dirs = [axis(23), axis(23 + angle)]
    const U = D,
      V = -0.375 * D
    for (let i = -128; i <= 128; i++)
      for (let j = -8; j <= 8; j++) {
        const phases = [0.72 * (i / 128) ** 3, 0.32 * (j / 8) ** 3]
        let x = 0,
          z = 0,
          h = 0
        const waves = dirs.map((direction, m) => {
          const length = m ? 0.93 : 3.7,
            amplitude = m ? 0.044 : 0.18
          const k = tau / length,
            steepness = (m ? 0.3 : 0.7) * s
          const dx = direction[0] / Math.hypot(...direction)
          const dz = direction[1] / Math.hypot(...direction)
          const phase = phases[m] - k * (dx * U + dz * V)
          const offset = (-steepness / k) * Math.sin(phases[m])
          x += dx * offset
          z += dz * offset
          h += amplitude * Math.cos(phases[m])
          return { length, amplitude, direction, steepness, phase }
        })
        yield [swell(waves), U + x, V + z, 0, h]
      }
  }
  for (const s of [0.65, 0.95, 0.985, 0.995, 0.9999]) group(1, 0, s, 0, pilot(s))
  for (const a of [2, 30, 85])
    for (const s of [0.78, 0.96, 0.997, 0.99997]) {
      group(2, a, s, 0, pairs(a, s, 0))
      if (a === 2 && s >= 0.997) for (const D of [10000, 10000000]) group(2, a, s, D, pairs(a, s, D))
    }
  const out = table.join('\n') + '\n'

  return { out, total }
}
