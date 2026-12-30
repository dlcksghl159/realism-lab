// The deck compares tips relative to each other. Measure world positions
// separately at common times between the simulation ticks.
import assert from 'node:assert/strict'
import { buildDeck } from '../../../web/wake/deck.mjs'
import { settings, drive, closer, distance, gap, eps } from './paths.mjs'
import { directClock, integrate, resolved } from './force.mjs'

const observe = 2880
const tip = (p) => p.at(-1)
const subtract = (x, y) => x.map((v, i) => v - y[i])

export function interpolate(a, b, u, mast) {
  const free = a.map((p, j) => p.map((v, k) => v + (b[j][k] - v) * u))
  const d = subtract(mast, free[0])
  const moved = (p, w) => p.map((v, k) => v + d[k] * w)
  return {
    free,
    d,
    full: free.map((p) => moved(p, 1)),
    taper: free.map((p, j) => moved(p, 1 - j / (free.length - 1))),
  }
}

function controls() {
  const pose = [
    [0, 0, 0],
    [1, 0, 0],
    [2, 0, 0],
  ]
  const restore = interpolate(pose, pose, 0.5, [0, 1, 0])
  // All three world positions should rise equally under a rigid translation.
  const rigid = [
    [0, 1, 0],
    [1, 1, 0],
    [2, 1, 0],
  ]
  assert.deepEqual(restore.full, rigid)
  // If the last point is fixed instead, a uniform correction moves it away.
  assert.deepEqual(tip(restore.taper), tip(pose))
  assert.deepEqual(restore.taper[0], rigid[0])
  assert.equal(gap(tip(restore.full), tip(pose)), 1000)
  const still = interpolate(pose, pose, 0.5, [0, 0, 0])
  assert.deepEqual(still.free, still.full)
  assert.deepEqual(still.free, still.taper)
}

function measure(deck, f, name, ticks, cv) {
  const stride = observe / f.hz
  assert.equal(stride % 4, 0)
  const squared = { pin: 0, free: 0, full: 0, edge: 0, taper: 0 }
  const peak = { pin: 0, free: 0, full: 0 }
  const sparse = { free: 0, full: 0 }
  const sparsePeak = { free: 0, full: 0 }
  let product = 0,
    worst = 0
  for (let k = 0; k < cv.length; k++) {
    const i = Math.floor(k / stride)
    const u = (k % stride) / stride
    const target = cv[k]
    const { d, free, full, taper } = interpolate(
      ticks[i],
      ticks[(i + 1) % ticks.length],
      u,
      target[0],
    )
    const e = subtract(tip(free), tip(target))
    for (let j = 0; j < 3; j++) product += e[j] * d[j] * 1e6
    const values = {
      pin: gap(free[0], target[0]),
      free: gap(tip(free), tip(target)),
      full: gap(tip(full), tip(target)),
    }
    for (const key of ['pin', 'free', 'full']) {
      const v = values[key]
      squared[key] += v * v
      peak[key] = Math.max(v, peak[key])
      if (k % 2 === 0 && key !== 'pin') {
        sparse[key] += v * v
        sparsePeak[key] = Math.max(v, sparsePeak[key])
      }
    }
    const edge = (pose, j) => gap(pose[j - 1], pose[j])
    for (let j = 1; j < target.length; j++) {
      const goal = edge(target, j)
      const length = edge(full, j)
      assert(Math.abs(edge(free, j) - length) < eps)
      squared.edge += (length - goal) ** 2
      squared.taper += (edge(taper, j) - goal) ** 2
    }
    assert(gap(full[0], target[0]) < eps && gap(taper[0], target[0]) < eps)
    assert(gap(tip(free), tip(taper)) < eps)
    if (name !== 'CV' && (4 * k) % stride === 0) {
      const live = deck.frame(k / observe, true).ribbons[name]
      for (let j = 0; j < full.length; j++) worst = Math.max(worst, gap(full[j], live[j]))
    }
  }
  assert(worst < eps)
  assert(Math.abs((squared.full - squared.free - squared.pin - 2 * product) / cv.length) < eps)
  const rms = (v, n = 1) => Math.sqrt(v / (cv.length * n))
  return {
    pin: rms(squared.pin),
    pin_peak: peak.pin,
    free: rms(squared.free),
    full: rms(squared.full),
    dot: product / cv.length,
    free_peak: peak.free,
    full_peak: peak.full,
    edge: rms(squared.edge, cv[0].length - 1),
    taper: rms(squared.taper, cv[0].length - 1),
    free_half: rms(2 * sparse.free),
    full_half: rms(2 * sparse.full),
    free_peak_half: sparsePeak.free,
    full_peak_half: sparsePeak.full,
  }
}

export function displayStudy() {
  controls()
  const rows = []
  let key = ''
  let clock = null
  for (const spec of settings()) {
    if (!closer.has(spec.key)) continue
    const f = drive(spec)
    const { s, angle: cross, hz } = f
    const sea = s + '-' + cross
    if (key !== sea) {
      clock = null
      clock = directClock(f)
      key = sea
    }
    const calc = (rate) => integrate(f, rate, 'CV', clock, false, observe)
    const low = calc(5760),
      high = calc(11520)
    const disagreement = distance(low.poses.map(tip), high.poses.map(tip))
    assert(resolved(disagreement))
    const deck = buildDeck({ trial: 'cloth', s, angle: cross, hz, fixed: true }, [])
    const samples = Array.from({ length: f.n }, (_, k) => deck.frame(k / hz, true).ribbons)
    for (const [source, name] of [
      ['A', 'base'],
      ['B', 'current'],
      ['R', 'fine'],
      ['CV', 'CV'],
    ]) {
      const ticks =
        name === 'CV'
          ? high.poses.filter((_, k) => k % (observe / hz) === 0)
          : samples.map((r) => r[name])
      const tick = distance(ticks.map(tip), high.path).rms
      const result = measure(deck, f, name, ticks, high.poses)
      rows.push({
        s,
        cross,
        hz,
        source,
        tick,
        ...result,
        cv_rms: disagreement.rms,
        cv_peak: disagreement.peak,
      })
    }
  }
  return rows
}
