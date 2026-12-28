import chart from './bench.json' with { type: 'json' }
import { Exposure } from '../../skills/realism-lab/scripts/exposure.mjs'
import { Track } from '../../skills/realism-lab/scripts/track.mjs'
import { hearingFloor } from '../../skills/realism-lab/scripts/hearing.mjs'
import { shortest } from './drive.js'
import { dt } from './walker.js'

export { chart }
export const sites = [...chart.phases, chart.home]
export const range = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const degrees = Math.PI / 180
export const scale = (n) => Math.round(n * 100)
export const solids = Object.values(chart.covers)
const sound = hearingFloor(
  chart.rim.map(scale),
  solids.map((b) => b.map(scale)),
)
const [l, b, r, t] = chart.rim
export const barriers = chart.eyes.map(({ x, z, side }) => [
  x - side / 2,
  z - side / 2,
  x + side / 2,
  z + side / 2,
])
export const boxes = [
  ...solids,
  ...barriers,
  [l - 10, b - 10, l, t + 10],
  [r, b - 10, r + 10, t + 10],
  [l - 10, b - 10, r + 10, b],
  [l - 10, t, r + 10, t + 10],
].map(([x, z, u, v]) => ({ min: [x, 0, z], max: [u, 6, v] }))

export function brass(p) {
  return chart.eyes.some((c) => range(c, p) < chart.brass)
}

// A hard edge on the floor. Tangents to the open interior pass.
export function blocked(x, z, dx, dz, covers = solids) {
  for (const [l, b, r, t] of covers) {
    if (
      Math.max(x, x + dx) <= l ||
      Math.min(x, x + dx) >= r ||
      Math.max(z, z + dz) <= b ||
      Math.min(z, z + dz) >= t
    )
      continue
    if (!dx || !dz) return true
    const near = Math.max((dx > 0 ? l - x : r - x) / dx, (dz > 0 ? b - z : t - z) / dz)
    const far = Math.min((dx > 0 ? r - x : l - x) / dx, (dz > 0 ? t - z : b - z) / dz)
    if (near < far) return true
  }
  return false
}

export function cone(s, x, z) {
  const dx = x - s.x,
    dz = z - s.z,
    d2 = dx * dx + dz * dz
  if (d2 > s.reach * s.reach || s.fx * dx + s.fz * dz < s.cosine * Math.sqrt(d2)) return false
  return !blocked(s.x, s.z, dx, dz)
}

export function iris(e, angle) {
  e.angle = angle
  e.fx = Math.sin(angle)
  e.fz = -Math.cos(angle)
  return e
}

export function eye(info, fullTicks) {
  return iris(
    {
      ...info,
      cosine: Math.cos(info.spread * degrees),
      meter: new Exposure({ fullTicks }),
      ear: sound.listen([scale(info.x), scale(info.z)]),
      track: new Track({ sight: 74, noise: 132 }),
      focus: { mode: 'idle', goal: null, source: null },
      level: 0,
      fraction: 0,
      alarm: false,
      collected: null,
      blink: 0,
      direction: info.rate * degrees,
    },
    info.angle * degrees,
  )
}

// The player is vulnerable at nine positions on a moving shell, not at the feet.
// Only the readings themselves leave this function.
export function sample(e, tick, root, on) {
  const { x, z, yaw } = root
  const u = Math.cos(yaw),
    v = Math.sin(yaw)
  let cx = 0,
    cz = 0,
    n = 0
  const result = e.meter.step(tick, (i) => {
    if (!on) return false
    const dx = ((i % 3) - 1) * 1.08,
      dz = (Math.floor(i / 3) - 1) * 1.45
    const a = x + u * dx + v * dz,
      b = z - v * dx + u * dz
    if (!cone(e, a, b)) return false
    cx += a
    cz += b
    n++
    return true
  })
  e.level = result.level
  e.fraction = result.estimated
  e.alarm = result.alert
  return n >= 4 ? [cx / n, cz / n] : null
}

export function look(e, tick, root, on, noise, bell = null) {
  // Reports affect turning on the following step. No live target vector in the servo.
  const goal = e.focus.goal
  const cap = e.focus.mode === 'investigate' ? 1.7 : 1.04
  const shift = goal ? shortest(Math.atan2(goal[0] - e.x, e.z - goal[1]) - e.angle) : 0
  const delta = goal ? Math.max(-dt * cap, Math.min(dt * cap, shift)) : dt * e.direction
  iris(e, e.angle + delta)
  const seen = sample(e, tick, root, on)
  const cues = []
  e.collected = null
  if (seen) cues.push({ id: 2 * tick + 1, at: tick, round: 0, point: seen, kind: 'sight' })
  if (on && (noise || bell)) {
    const ring = bell && e.ear.hear(bell.from, bell.budget)
    const hit = ring || (noise && e.ear.hear(noise.from, noise.budget))
    if (hit) {
      e.collected = { point: hit.point.map((n) => n / 100), direct: hit.direct, decoy: Boolean(ring) }
      cues.push({ id: 2 * tick, at: tick, round: 0, point: e.collected.point, kind: 'noise' })
    }
  }
  e.focus = e.track.step(tick, 0, cues)
  e.blink = on ? Math.max(0, e.blink - 1 / 36) : Math.min(1, e.blink + 1 / 24)
}
