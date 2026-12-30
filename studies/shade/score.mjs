/** Repeat the profile and directional spill comparison. Node 22. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import {
  meridian,
  facets,
  cylinders,
  taper,
  surface,
  projected,
  audience,
} from '../../web/shade/profile.mjs'
import { trace, marks, T } from './optics.mjs'

export function summarize(f, pose, options) {
  const errors = f.map((s) => Math.abs(s.arc - s.rest))
  const accumulated = (fn) => f.reduce((sum, x) => sum + fn(x), 0)
  const hoop = f.filter((x) => x.a.mid)
  const around = hoop.map(({ a }) => (a.rest - a.r) / a.rest)
  const total = accumulated((x) => x.arc)
  const area = accumulated((x) => x.area)
  const lengthError = total - accumulated((s) => s.rest)
  const areaLoss = 1 - area / accumulated((s) => Math.PI * (s.a.rest + s.b.rest) * s.rest)
  const samples = marks(f, options.yaw, options.elevation)
  const pin = samples.pop()
  const side = audience(90, 0)
  const cut = f.map((s) => projected(surface(s, 1, 0), side))
  const sideLength = cut.reduce((sum, [x, y], i) => {
    const a = cut[i - 1] || projected(surface(f[0], 0, 0), side)
    return sum + Math.hypot(x - a[0], y - a[1])
  }, 0)
  assert(Math.abs(sideLength - total) < 1e-8)
  const exposed = samples.filter((s) => s.visible).length
  const [markX, markY] = samples[14].xy,
    [ringX, ringY] = pin.xy
  return {
    worst: Math.max(...errors),
    lengthError,
    sideLength,
    areaLoss,
    waistLoss: Math.max(...around),
    exposed,
    ring: +pin.visible,
    mark: +samples[14].visible,
    markX,
    markY,
    ringX,
    ringY,
  }
}

export function table(rows) {
  const keys = Object.keys(rows[0])
  const encode = (n) => (typeof n === 'number' ? String(+n.toFixed(8)) : String(n))
  return (
    keys.join('\t') +
    '\n' +
    rows.map((row) => keys.map((k) => encode(row[k])).join('\t')).join('\n') +
    '\n'
  )
}
export function verify(file, rows) {
  const data = table(rows)
  const url = new URL(file, import.meta.url)
  if (process.argv.includes('--record')) writeFileSync(url, data, { flag: 'wx' })
  assert(readFileSync(url, 'utf8').replaceAll('\r\n', '\n') === data, 'Review ' + file)
}

export function run(config, shape, method, eye, bow, tilts = [0, 68]) {
  const profile = [],
    results = []
  for (let degree = 0; degree <= 60; degree++) {
    const key = { config, method, degree, yaw: eye.yaw, elevation: eye.elevation, bow }
    const rings = meridian(degree, method, shape)
    profile.push(rings)
    const fs = facets(rings)
    const stats = summarize(fs, degree, eye)
    const optics = tilts.map((tilt) => trace(fs, { ...eye, bow, tilt }))
    for (const [i, raw] of optics.entries()) {
      assert(raw.visible > 0)
      assert.equal(raw.dark, 0)
      assert(Math.abs(raw.emissive - T) < 1e-10)
      assert(Math.abs(raw.screenReference - 1) < 1e-10)
      assert(
        raw.above <= raw.leaked &&
          raw.leaked <= raw.unblocked &&
          raw.unblocked <= raw.open &&
          raw.open <= raw.visible,
      )
      results.push({ ...key, ...stats, tilt: tilts[i], ...raw })
    }
  }
  // This is a memoryless model. Its extension and return should be identical at equal input.
  for (let i = 60; i >= 0; i--) assert.deepEqual(meridian(i, method, shape), profile[i])
  return results
}
export function overview(all) {
  const codes = [...new Set(all.map((r) => r.config + ' ' + r.method + ' ' + r.tilt))]
  for (const code of codes) {
    const rows = all.filter((r) => r.config + ' ' + r.method + ' ' + r.tilt === code)
    const range = (key) => [Math.min, Math.max].map((fn) => +fn(...rows.map((r) => r[key])).toFixed(5))
    const at = rows.reduce((a, b) => (a.positiveArea > b.positiveArea ? a : b))
    console.log(
      code,
      'half',
      range('worst').join('..'),
      'area',
      range('areaLoss')[1],
      'marks',
      range('exposed').join('..'),
      'leaks',
      rows.filter((r) => r.leaked > 0).length,
      'max area',
      +at.positiveArea.toFixed(2),
      'at',
      at.degree,
      'threshold',
      range('thresholdArea')[1],
    )
  }
}
export function first() {
  const records = []
  for (const yaw of [0, 24])
    for (const method of ['scale', 'pleat']) {
      records.push(...run('first' + yaw, cylinders, method, { yaw, elevation: 0 }, 0))
    }
  return records
}
export function reserved() {
  const records = []
  for (const method of ['scale', 'pleat']) {
    records.push(...run('second', taper, method, { yaw: 24, elevation: 18 }, 65))
  }
  return records
}
