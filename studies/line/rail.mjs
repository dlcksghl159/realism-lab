/** Compare three pose rules against independent analytic rail shapes and inward clearance. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { convoy, axlePose, offset } from '../../skills/realism-lab/scripts/carriage.mjs'
import {
  engine,
  wagon,
  spacing,
  radius,
  otherRoutes,
  pinLength,
  rail,
  pitch,
  pitchToCar,
} from '../../web/line/rail.mjs'

const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const list = [engine, wagon, wagon]
const nominal = [0, pitchToCar, pitchToCar + pitch]
const round = (n) => Number(n.toFixed(9))
export function lateral([x, z], d, tr) {
  const { sign: h, R, phi, start, end } = tr
  if (!h) return Math.abs(z - d)
  // Distance to two semi-infinite lines and two restricted offset circles.
  const angle = (long, up) => Math.min(phi, Math.max(0, Math.atan2(long, up)))
  const a = angle(x - start, R - h * z)
  const b = angle(end - x, R + h * z - spacing)
  const r1 = R - h * d,
    r2 = R + h * d
  return Math.min(
    Math.hypot(Math.max(0, x - start), z - d),
    Math.hypot(Math.min(0, x - end), z - d - h * spacing),
    Math.hypot(x - start - r1 * Math.sin(a), z - h * R + h * r1 * Math.cos(a)),
    Math.hypot(x - end + r2 * Math.sin(b), z - h * (spacing - R) - h * r2 * Math.cos(b)),
  )
}
// Projected gap on the bisector of the two body tangents. If positive, boxes separate.
export function separation(a, u, b, v) {
  const q = Math.hypot(a.c + b.c, a.s + b.s)
  const nx = (a.c + b.c) / q,
    nz = (a.s + b.s) / q
  const extent = (pose, car) =>
    Math.abs(nx * pose.c + nz * pose.s) * car.rim + (Math.abs(nx * pose.s - nz * pose.c) * car.width) / 2
  return (b.x - a.x) * nx + (b.z - a.z) * nz - extent(a, u) - extent(b, v)
}
function scan(mode, tr) {
  const stat = {
    axle: 0,
    tread: 0,
    link: 0,
    clearance: Infinity,
    at: {},
    queries: 0,
    peakCalls: 0,
    samples: 0,
  }
  const record = (k, value, s, i) => {
    if (k === 'clearance' ? value < stat[k] : value > stat[k]) {
      stat[k] = value
      stat.at[k] = [s, i]
    }
  }
  for (let s = tr.start - 205; s < tr.bendEnd + 68; s += 0.5) {
    let calls = 0
    const path = (s) => {
      calls++
      return tr.point(s)
    }
    const poses =
      mode === 'links'
        ? convoy(path, s, list, pinLength)
        : list.map((car, i) => {
            const t = s + nominal[i]
            if (mode === 'chord') return axlePose(path, t, car.span)
            const a = tr.yaw(t),
              [x, z] = path(t)
            return { station: t, x, z, c: Math.cos(a), s: Math.sin(a) }
          })
    stat.queries += calls
    stat.peakCalls = Math.max(calls, stat.peakCalls)
    stat.samples++
    for (let i = 0; i < list.length; i++) {
      const a = poses[i],
        u = list[i]
      for (const end of [-1, 1]) {
        for (const d of [-rail, 0, rail]) {
          const p = offset(a, (end * u.span) / 2, d)
          record(d === 0 ? 'axle' : 'tread', lateral(p, d, tr), s, i)
        }
      }
      if (!i) continue
      const b = poses[i - 1],
        v = list[i - 1]
      const link = distance(offset(b, v.back), offset(a, -u.front))
      record('link', Math.abs(link - pinLength), s, i)
      record('clearance', separation(b, v, a, u), s, i)
    }
  }
  for (const key of ['tread', 'axle', 'link', 'clearance']) {
    stat[key] = round(stat[key])
    if (stat[key] === 0) delete stat.at[key]
  }
  return stat
}
function main() {
  const rows = []
  for (const R of [radius, 180, 128]) {
    for (const tr of otherRoutes(R)) {
      if (!tr.sign && R !== radius) continue
      for (const mode of ['tangent', 'chord', 'links']) {
        const result = scan(mode, tr)
        if (tr.sign === 0) assert.equal(result.axle + result.tread + result.link, 0)
        if (mode !== 'tangent') assert(result.axle < 1e-6)
        if (mode === 'links') {
          assert(result.link <= 0.000001001)
          if (R === radius) assert(result.clearance > 0)
        }
        rows.push({ R, lane: tr.lane, mode, ...result })
      }
    }
  }
  console.table(
    rows.map(({ R, lane, mode, axle, tread, link, clearance, queries, samples, peakCalls }) => ({
      R,
      lane,
      mode,
      axle,
      tread,
      link,
      clearance,
      calls: round(queries / samples),
      peakCalls,
      samples,
    })),
  )
  return rows
}
if (process.argv.includes('--write') || process.argv.includes('--check')) {
  const result = main()
  const path = new URL('rail.json', import.meta.url)
  if (process.argv.includes('--write')) await writeFile(path, JSON.stringify(result, null, 2) + '\n')
  else assert.deepEqual(result, JSON.parse(await readFile(path)))
}
