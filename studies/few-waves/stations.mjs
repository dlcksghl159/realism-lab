/** Read the archives preserved by the two studies. No I/O outside those inputs. */
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const tau = 2 * Math.PI
const rad = tau / 360
const width = (i) => (i < 13 ? 0.005 : i < 39 ? 0.01 : 0.02)
const centre = (i) =>
  (i < 13 ? 325 + 50 * i : i < 39 ? 1000 + 100 * (i - 13) : 3650 + 200 * (i - 39)) / 10000
const stations = ['41002', '46002', '51001', '42059']
export const scales = [0, 2, 3, 4, 6, 9, 12]
export const probes = [2, 3, 6, 9]

export function moments(k, omega, x, z, xx = x * x, xz = x * z, zz = z * z) {
  return [1, omega * k, omega * k * x, omega * k * z, k * k * xx, k * k * xz, k * k * zz]
}

function measure(point) {
  const k = point.k
  const f = point.features
  return scales.map((s) => f.map((v) => Math.exp(-((k * s) ** 2)) * v))
}

export function sums(sea) {
  const a = scales.map(() => Array(7).fill(0))
  for (const p of sea) {
    for (let i = 0; i < a.length; ++i) {
      for (let j = 0; j < 7; ++j) a[i][j] += p.energy * p.band[i][j]
    }
  }
  return a
}

export function testFit(candidate, exact) {
  let error = 0
  for (let i = 0; i < candidate.length; ++i) {
    const r = exact[i],
      q = r[4] + r[6]
    const den = [r[0], r[1], r[1], r[1], q, q, q]
    for (let j = 0; j < 7; ++j) {
      error = Math.max(error, Math.abs(candidate[i][j] - r[j]) / den[j])
    }
  }
  return error
}

// The entries need no phase. Every column represents independent phase variance.
export function directions(energy, omega, x, z, xx, xz, zz) {
  const k = (omega * omega) / 9.81
  const a = xx - x * x,
    b = xz - x * z,
    c = zz - z * z
  const gap = Math.hypot(a - c, 2 * b)
  const trace = 1 - (x * x + z * z)
  const smaller = 0.5 * (trace - gap)
  if (smaller < -1e-10) return null
  const out = []
  function add(e, dx, dz) {
    if (e <= 0) return
    const norm = Math.hypot(dx, dz)
    assert(Math.abs(norm - 1) <= 5e-10 && Number.isFinite(e))
    dx /= norm
    dz /= norm
    const p = { omega, k, energy: e, dx, dz, features: moments(k, omega, dx, dz) }
    p.band = measure(p)
    out.push(p)
  }
  if (trace <= 1e-14) add(energy, x, z)
  else {
    const angle = gap ? 0.5 * Math.atan2(2 * b, a - c) : 0
    const cos = Math.cos(angle),
      sin = Math.sin(angle)
    const minor = Math.max(0, smaller) / trace
    for (const [r, s, share] of [
      [cos, sin, 1 - minor],
      [-sin, cos, minor],
    ]) {
      if (share === 0) continue
      const t = x * r + z * s,
        h = Math.sqrt(t * t + trace)
      const plus = t > 0 ? trace / (h + t) : h - t
      const minus = t < 0 ? trace / (h - t) : h + t
      add((energy * share * minus) / (2 * h), x + plus * r, z + plus * s)
      add((energy * share * plus) / (2 * h), x - minus * r, z - minus * s)
    }
  }
  const ref = { k, omega, energy, features: moments(k, omega, x, z, xx, xz, zz) }
  ref.band = measure(ref)
  return { out, ref, round: smaller < 0 }
}

function fields(raw, bound, active) {
  if (!active.some(Boolean)) return { values: Array(46).fill(0), status: 'unused' }
  if (raw.startsWith('!')) return { status: raw.slice(1) }
  const a = raw.split(' ')
  if (a.length !== 46) return { status: 'shape' }
  const values = []
  for (let i = 0; i < 46; ++i) {
    if (!active[i]) {
      values.push(0)
      continue
    }
    if (!a[i] || !Number.isFinite(+a[i]) || +a[i] < 0 || +a[i] >= 999 || +a[i] > bound)
      return { status: 'range_or_missing' }
    values.push(+a[i])
  }
  return { values, status: 'ok' }
}

export function parse(record) {
  const meta = { day: record.date, time: record.selected_utc, status: 'ok', bad: 0, round: 0 }
  const take = (k, limit, active, reason) => {
    const res = active ? fields(record[k], limit, active) : { status: reason }
    meta[k] = res.status
    return res.values
  }
  const e = take('swden', 999, Array(46).fill(1))
  const a = take('swr1', 100, e, 'no_density'),
    b = take('swr2', 100, e, 'no_density')
  const t = take('swdir', 360, a, 'no_radius'),
    u = take('swdir2', 360, b, 'no_radius')
  if (!(e && a && b && t && u)) return { ...meta, status: 'input' }
  const source = [],
    direct = []
  for (let i = 0; i < 46; ++i) {
    if (!e[i]) continue
    const x = -0.01 * a[i] * Math.sin(rad * t[i]),
      z = -0.01 * a[i] * Math.cos(rad * t[i])
    const xx = 0.5 - 0.005 * b[i] * Math.cos(2 * rad * u[i]),
      xz = 0.005 * b[i] * Math.sin(2 * rad * u[i])
    const result = directions(e[i] * width(i), tau * centre(i), x, z, xx, xz, 1 - xx)
    if (result === null) {
      ++meta.bad
      continue
    }
    if (result.round) ++meta.round
    source.push(...result.out)
    direct.push(result.ref)
  }
  if (meta.bad) return { ...meta, status: 'covariance' }
  const exact = sums(direct)
  if (4 * Math.sqrt(exact.at(-1)[0]) < 0.25) return { ...meta, status: 'low' }
  const rebuilt = testFit(sums(source), exact)
  return { ...meta, source, exact, rebuilt }
}

export function readDays(station) {
  assert(stations.includes(station))
  const dev = stations.indexOf(station) < 2,
    year = dev ? 2023 : 2024
  const path = new URL((dev ? '../swell/' : '') + station + '-extract.tsv', import.meta.url)
  const lines = readFileSync(path, 'utf8').trimEnd().split(/\r?\n/)
  const header = lines.shift().split('\t')
  assert.equal(header.join(','), 'date,density_times,selected_utc,swden,swdir,swr1,swdir2,swr2')
  assert.equal(lines.length, dev ? 365 : 366)
  return lines.map((s, i) => {
    const fields = s.split('\t')
    assert.equal(fields.length, header.length)
    const row = Object.fromEntries(header.map((k, j) => [k, fields[j]]))
    assert.equal(row.date, new Date(Date.UTC(year, 0, i + 1)).toISOString().slice(0, 10))
    const dist = (t) => Math.abs(60 * +t.slice(0, 2) + +t.slice(-2) - 720)
    const times = row.density_times === '-' ? [] : row.density_times.split(',')
    assert(times.every((t) => /^1[12]:[0-5][0-9]$/.test(t) && dist(t) <= 45))
    times.sort().sort((a, b) => dist(a) - dist(b))
    assert.equal(row.selected_utc, times[0] || '-')
    return parse(row)
  })
}
