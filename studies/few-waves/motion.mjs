import assert from 'node:assert/strict'
import { scales, probes, testFit, sums } from './stations.mjs'
import { names, select, widths } from './choose.mjs'

const velocities = [[0, 0, 0, 0]]
const axes = []
for (let bearing = 0; bearing < 360; bearing += 45) {
  const a = (bearing * Math.PI) / 180
  const x = Math.sin(a),
    z = Math.cos(a)
  if (bearing < 180) axes.push([x, z])
  for (const speed of [7, 9]) velocities.push([speed, bearing, x * speed, z * speed])
}
const magnitude = ([px, pz, xx, xz, zz]) =>
  Math.hypot(px, pz) + 9 * 0.5 * (Math.abs(xx + zz) + Math.hypot(xx - zz, 2 * xz))
const sign = (d) => (Math.abs(d) < 0.1 ? 0 : Math.sign(d))
const moving = (p, x, z) => [p[0] - p[2] * x - p[3] * z, p[1] - p[3] * x - p[4] * z]
const unit = (row) => row.slice(2).map((t) => t / row[1])
const drift = (r, x, z) => r[0] * x + r[1] * z
function correlation(points) {
  const out = new Float64Array(60)
  let total = 0
  for (const p of points) {
    total += p.energy
    for (let t = 1; t <= 60; ++t) out[t - 1] += p.energy * Math.cos(p.omega * t)
  }
  return out.map((x) => x / total)
}

export function judge(chosen, day, cap, method, rho = correlation(day.source)) {
  const { source, exact } = day
  const fit = sums(chosen)
  const trained = widths(cap).map((s) => scales.indexOf(s))
  const fitError = testFit(
    trained.map((i) => fit[i]),
    trained.map((i) => exact[i]),
  )
  const keys = new Set(source.map((p) => p.band))
  assert(chosen.length > 0 && chosen.length <= cap)
  assert.equal(new Set(chosen.map((p) => p.band)).size, chosen.length)
  assert(chosen.every((p) => p.energy > 0 && Number.isFinite(p.energy) && keys.has(p.band)))
  const fraction = (points) => Math.max(...points.map((p) => p.energy)) / exact[0][0]
  let L = -1,
    H = -1,
    sampled = -1,
    clear = 0,
    lost = 0,
    opposite = 0
  let boundAt = -1,
    heightAt = -1,
    sampledAt = -1,
    observedSpeed = 0,
    observedBearing = 0
  for (const s of probes) {
    const i = scales.indexOf(s),
      full = exact[i],
      approx = fit[i]
    const reference = unit(full),
      value = unit(approx)
    const delta = reference.map((v, j) => value[j] - v)
    const bound = magnitude(delta)
    const height = Math.abs(Math.sqrt(approx[0] / full[0]) - 1)
    if (bound > L) {
      L = bound
      boundAt = s
    }
    if (height > H) {
      H = height
      heightAt = s
    }
    for (const [speed, bearing, x, z] of velocities) {
      const abs = Math.hypot(...moving(delta, x, z))
      if (abs > sampled) {
        sampled = abs
        sampledAt = s
        observedSpeed = speed
        observedBearing = bearing
      }
      const want = moving(reference, x, z),
        given = moving(value, x, z)
      for (const [ex, ez] of axes) {
        const a = sign(drift(want, ex, ez))
        if (!a) continue
        ++clear
        const b = sign(drift(given, ex, ez))
        if (a !== b) ++lost
        if (a === -b) ++opposite
      }
    }
  }
  assert(Number.isFinite(L + H + sampled + fitError) && sampled <= L + 1e-10)
  const corr = correlation(chosen)
  const change = Array.from(corr, (v, i) => Math.abs(v - rho[i]))
  const ac = Math.max(...change)
  const lag = 1 + change.indexOf(ac)
  return {
    date: day.day,
    cap,
    method,
    full: source.length,
    n: chosen.length,
    original: fraction(source),
    largest: fraction(chosen),
    rebuild: day.rebuilt,
    fit: fitError,
    L,
    boundAt,
    H,
    heightAt,
    sampled,
    sampledAt,
    speed: observedSpeed,
    bearing: observedBearing,
    clear,
    lost,
    opposite,
    ac,
    lag,
  }
}

export function run(days, clock) {
  const rows = []
  for (const day of days) {
    if (day.status !== 'ok') continue
    const rho = correlation(day.source)
    for (const cap of [14, 21])
      for (const method of names) {
        const start = performance.now()
        const selection = select(day.source, day.exact, cap, method)
        const ms = performance.now() - start
        if (clock) (clock[cap + method] ??= []).push(ms)
        rows.push(judge(selection, day, cap, method, rho))
      }
  }
  return rows
}
