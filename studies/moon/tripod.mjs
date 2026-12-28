/** Measure after reach clipping. Rigid support coordinates, length in centimetres. */
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { fileURLToPath } from 'node:url'
import {
  approachXZ,
  marker,
  projectStep,
  swing,
  twoLink,
} from '../../skills/realism-lab/scripts/stride.mjs'
import { courses, integrate, neutral, velocity } from './paths.mjs'

export const legs = JSON.parse(readFileSync(new URL('rig.json', import.meta.url)))
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
const methods = ['under', 'chord', 'arc', 'touch', 'track']
const round = (x) => Math.round(x * 1e6) / 1e6

function solved(pose, leg, goal) {
  const hip = marker(pose, leg.hip)
  const solution = twoLink(hip, goal, leg.lengths)
  const a = solution.knee
  const x = a[0] - pose.x,
    z = a[2] - pose.z
  const c = Math.cos(pose.yaw),
    s = Math.sin(pose.yaw)
  const bearing = Math.atan2(solution.foot[0] - hip[0], solution.foot[2] - hip[2]) - pose.yaw
  return { ...solution, bearing, localKnee: [c * x - s * z, a[1], s * x + c * z] }
}

export function run(
  { route, k, hz, offset, first, method, cadence = 10, window = 1, ramp = 0 },
  snapshot = null,
) {
  const h = hz / cadence
  const second = method === 'window'
  const warm = second ? Math.round(0.6 * cadence) : 5
  const history = [neutral()]
  let peakTurn = 0,
    outside = 0
  let motion = [0, 0]
  let now = neutral(),
    before = now
  let worstGap = 0,
    knee = 0,
    toe = 0,
    clipped = 0,
    total = 0
  const drifts = []
  const state = legs.map((leg) => {
    const start = marker(now, leg.foot)
    return { anchor: start, pose: solved(now, leg, start) }
  })
  for (let group = 0; group < 6 * cadence; group++) {
    const bank = (group + first) % 2
    for (let i = 0; i < 6; i++) {
      const leg = legs[i],
        r = state[i]
      if (leg.phase === bank) {
        r.start = r.anchor
        r.end = projectStep(
          before,
          now,
          leg.foot,
          h * (method === 'touch' ? 1 : 1.5),
          method !== 'chord',
        )
      } else {
        r.reference = r.pose.foot
        r.drift = 0
        if (group >= warm) {
          total++
          clipped += Number(r.pose.limited)
          worstGap = Math.max(worstGap, Math.abs(r.pose.foot[1] - leg.foot[1]))
        }
      }
    }
    for (let tick = 1; tick <= h; tick++) {
      const frame = group * h + tick
      before = now
      const command = velocity(route, k, offset / 1000 + (frame - 0.5) / hz)
      if (ramp > 0) {
        motion = approachXZ(motion, command.slice(0, 2), 540 / (hz * ramp))
        command[0] = motion[0]
        command[1] = motion[1]
      }
      now = integrate(before, command, 1 / hz)
      history.push(now)
      for (let i = 0; i < 6; i++) {
        const leg = legs[i],
          r = state[i]
        const moving = leg.phase === bank
        let goal = r.anchor
        if (moving) {
          if (method === 'under') r.end = marker(now, leg.foot)
          if (method === 'track') r.end = projectStep(before, now, leg.foot, 1.5 * h - tick)
          if (second) {
            const w = frame >= window ? window : 1
            r.end = projectStep(history[frame - w], now, leg.foot, (1.5 * h - tick) / w)
          }
          goal = swing(r.start, r.end, tick / h, 0.28)
          if (tick === h) r.anchor = r.end
        }
        const next = solved(now, leg, goal)
        if (group >= warm) {
          const t = next.bearing - r.pose.bearing
          peakTurn = Math.max(peakTurn, Math.abs(Math.atan2(Math.sin(t), Math.cos(t))))
          knee = Math.max(knee, hz * distance(next.localKnee, r.pose.localKnee))
          if (moving) {
            toe = Math.max(toe, hz * distance(next.foot, r.pose.foot))
          } else {
            total++
            clipped += Number(next.limited)
            const f = next.foot
            worstGap = Math.max(worstGap, Math.abs(f[1] - leg.foot[1]))
            r.drift = Math.max(r.drift, Math.hypot(f[0] - r.reference[0], f[2] - r.reference[2]))
            if (tick === h) drifts.push(r.drift)
          }
        }
        r.pose = next
      }
      if (second && group >= warm) {
        const support = state.filter((_, i) => legs[i].phase !== bank).map((r) => r.pose.foot)
        const areas = support.map((a, i) => {
          const b = support[(i + 1) % 3]
          return (a[0] - now.x) * (b[2] - now.z) - (a[2] - now.z) * (b[0] - now.x)
        })
        outside += Number(Math.min(...areas) < -1e-9 && Math.max(...areas) > 1e-9)
      }
      if (snapshot) snapshot(frame, now, state, bank, tick)
    }
  }
  const count = (6 * cadence - warm) * 3
  if (drifts.length !== count || total !== count * (h + 1)) throw Error('Incomplete run')
  drifts.sort((a, b) => a - b)
  return {
    clipped,
    total,
    mm95: round(drifts[Math.ceil(drifts.length * 0.95) - 1] * 10),
    mmMax: round(drifts.at(-1) * 10),
    gap: round(worstGap * 10),
    knee: round(knee),
    toe: round(toe),
    ...(second ? { peakTurn: round((peakTurn * 180) / Math.PI), outside } : {}),
  }
}

function main() {
  const data = []
  for (const route of courses) {
    for (const k of [1, 2, 3])
      for (const hz of [60, 90, 120, 240])
        for (const offset of [0, 25, 50, 75])
          for (const first of [0, 1])
            for (const method of methods) {
              const cfg = { route, k, hz, offset, first, method }
              data.push({ ...cfg, ...run(cfg) })
            }
    console.log(route, data.length)
  }
  const raw = Buffer.from(JSON.stringify(data) + '\n')
  const file = new URL('tripod-runs.json.gz', import.meta.url)
  if (process.argv.includes('--write')) writeFileSync(file, gzipSync(raw, { level: 9 }))
  else {
    if (!gunzipSync(readFileSync(file)).equals(raw)) throw Error('Capture drift')
    console.log('All rows match.')
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main()
