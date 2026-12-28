/** A recorded panel of capsule queries. Y up, +X at zero, +Z at positive angles. */
import { gzipSync, gunzipSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { performance } from 'node:perf_hooks'
import { swing } from '../../skills/realism-lab/scripts/swing.mjs'

const root = 0.19,
  tip = 1.09,
  blade = 0.016
const start = (-68 * Math.PI) / 180
const turn = -2 * start
const schedules = []
for (const hz of [24, 30, 60, 120, 144])
  for (const phase of [0, 0.23, 0.5, 0.79]) schedules.push({ hz, phase })
const xz = (d, a) => [d * Math.cos(a), 0, d * Math.sin(a)]
export function* panel() {
  let id = 0
  for (const seconds of [0.1, 0.186, 0.33])
    for (const radius of [0.035, 0.105]) {
      const r = blade + radius
      for (const y of [0, 0.18 + 0.6 * r, 0.18 + 1.01 * r])
        for (const d of [
          root - r - 0.002,
          root - r + 0.002,
          root,
          0.355,
          0.64,
          0.875,
          tip,
          tip + r - 0.002,
          tip + r + 0.002,
        ])
          for (let i = 0; i < 61; i++) {
            const angle = ((-96 + 3.2 * i + 0.317) * Math.PI) / 180
            yield { id: id++, seconds, radius, r, d, y, angle }
          }
    }
}

export function input({ d, y, angle, radius }) {
  const [x, , z] = xz(d, angle)
  return {
    blade: { a: xz(root, start), b: xz(tip, start), radius: blade },
    hub: [0, 0, 0],
    axis: [0, -1, 0],
    turn,
    target: { a: [x, y - 0.18, z], b: [x, y + 0.18, z], radius },
  }
}

function instants(seconds, { hz, phase }) {
  const out = [0]
  for (let i = 0; i + phase < seconds * hz; i++)
    if (i + phase > 0) out.push((i + phase) / (seconds * hz))
  out.push(1)
  return out
}

// First overlap with a horizontal disk. In this fixture the height difference
// between each chord and the nearest point on the vertical target is constant.
function chord(x, z, vx, vz, r2) {
  if (r2 < 0) return Infinity
  const c = x * x + z * z - r2
  if (c <= 0) return 0
  const b = x * vx + z * vz
  if (b >= 0) return Infinity
  const disc = b * b - (vx * vx + vz * vz) * c
  if (disc < 0) return Infinity
  const u = c / (-b + Math.sqrt(disc))
  return u <= 1 ? u : Infinity
}

function ray(c, s, t, x, z, vx, vz, q) {
  return chord(c * t - x, s * t - z, t * vx, t * vz, q)
}

export function measure(row, times, model, follow = false) {
  const { y, d, r, angle, seconds } = row
  const [x, , z] = xz(d, angle)
  const h = Math.max(0, y - 0.18)
  const q = r * r - h * h
  const work = [0, 0, 0, 0, 0]
  const when = (x) => (Number.isFinite(x) ? Math.round(x * seconds * 1e9) : -1)
  let discrete = Infinity,
    point = Infinity,
    spheres = Infinity,
    thick = Infinity
  let low = Infinity,
    high = Infinity,
    flags = 0
  let lastC, lastS
  for (let i = 0; i < times.length; i++) {
    const t = times[i]
    const a = start + t * turn
    const c = Math.cos(a),
      s = Math.sin(a)
    if (!Number.isFinite(discrete)) {
      work[0]++
      const k = Math.min(tip, Math.max(root, x * c + z * s))
      if ((x - k * c) ** 2 + (z - k * s) ** 2 <= q) discrete = t
    }
    if (i) {
      const p = times[i - 1],
        w = t - p
      const dx = c - lastC,
        dz = s - lastS
      if (!Number.isFinite(point)) {
        work[1]++
        point = p + w * ray(lastC, lastS, tip, x, z, dx, dz, q)
      }
      if (!Number.isFinite(spheres) || !Number.isFinite(thick)) {
        const expanded = r + (tip - root) / 12 + tip * (1 - Math.cos((w * turn) / 2))
        const inflated = expanded ** 2 - h * h
        const exact = !Number.isFinite(spheres)
        const padded = !Number.isFinite(thick)
        for (let j = 0; j <= 6; j++) {
          const k = root + (j * (tip - root)) / 6
          if (exact) {
            work[2]++
            spheres = Math.min(spheres, p + w * ray(lastC, lastS, k, x, z, dx, dz, q))
          }
          if (padded) {
            work[3]++
            thick = Math.min(thick, p + w * ray(lastC, lastS, k, x, z, dx, dz, inflated))
          }
        }
      }
      if (!Number.isFinite(high)) {
        const result = model.trace({ start: p, end: t, follow })
        work[4] += result.samples
        if (result.window) low = Math.min(low, result.window[0])
        if (result.state === 'hit') {
          high = result.window[1]
          if (result.contact.gap > 0) throw Error('No witness')
        }
        if (result.limit) flags |= result.limit === 'budget' ? 1 : 2
        if (result.state === 'uncertain') flags |= 4
        if (result.state === 'hit' && !result.precise) flags |= 8
      }
    }
    lastC = c
    lastS = s
  }
  return [when(discrete), when(point), when(spheres), when(thick), when(low), when(high), flags, ...work]
}

function main(write) {
  const follow = process.argv.includes('--follow')
  if (follow && write) throw Error('The follow-up must match the original rows')
  const source = new URL('arc-runs.json.gz', import.meta.url)
  const rows = []
  const clocks = new Map()
  const begin = performance.now()
  for (const row of panel()) {
    const model = swing(input(row))
    if (!clocks.has(row.seconds))
      clocks.set(
        row.seconds,
        schedules.map((s) => instants(row.seconds, s)),
      )
    rows.push(clocks.get(row.seconds).map((t) => measure(row, t, model, follow)))
  }
  const elapsed = performance.now() - begin
  const data = JSON.stringify(rows)
  if (write) writeFileSync(source, gzipSync(data, { level: 9 }))
  else if (data !== gunzipSync(readFileSync(source)).toString()) throw Error('Replay differs')
  console.log('Arc', rows.length, '×', schedules.length, Math.round(elapsed), 'ms')
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(process.argv.includes('--write'))
