import { Chase, chaseSpec } from './chase.js'
import { cameraObstacles, gates, body } from './floor.js'
import { gateAmount } from './courier.js'
import { staticQuery } from '../../skills/realism-lab/scripts/cover.mjs'

const { sin, cos, atan2, hypot, min, max, tan } = Math
const yaw = (b) => atan2(b[0], b[2])
const elevation = (b) => atan2(b[1], hypot(b[0], b[2]))
const wrap = (a) => atan2(sin(a), cos(a))
export const boundsFor = (rows) =>
  rows.map((row) => ({
    min: row.slice(0, 3).map((x) => x / 10000),
    max: row.slice(3).map((x) => x / 10000),
  }))

// Enclose both possible pins, every predicted straight segment and every
// possible near rectangle along them. Query the tree once for the frame.
export function region(spec, previous, dt, forecast) {
  const { anchor, near, aspect, length, back, vFov } = spec
  const r = near * tan(vFov * 0.5) * hypot(1, aspect) + 1e-6
  const lo = [...anchor],
    hi = [...anchor]
  const lowY = max(0.44, anchor[1] - 0.34)
  const include = (i, x) => {
    lo[i] = min(lo[i], x)
    hi[i] = max(hi[i], x)
  }
  for (let i = 0; i < 3; i++) include(i, anchor[i] + length * back[i])
  include(1, lowY)
  include(1, lowY + length * back[1])
  if (forecast && previous && dt > 0 && dt <= 0.08) {
    const { steps = 12, interval = 0.025 } = forecast
    const a = yaw(back),
      b = elevation(back)
    const spin = wrap(a - yaw(previous.back)) / dt,
      tilt = (b - elevation(previous.back)) / dt
    // A fallback pin changes only Y. If the resulting speed is too high,
    // the controller skips the forecast for that pin.
    const v = anchor.map((x, i) => (x - previous.anchor[i]) / dt)
    const vy = (lowY - previous.anchor[1]) / dt
    const main = hypot(...v) <= 12,
      lower = hypot(v[0], vy, v[2]) <= 12
    if ((main || lower) && max(Math.abs(spin), Math.abs(tilt)) <= 8) {
      for (let j = 1; j <= steps; j++) {
        const t = j * interval,
          h = a + spin * t,
          e = min(1.49, max(-1.49, b + tilt * t))
        const dx = length * (sin(h) * cos(e)),
          dy = length * sin(e),
          dz = length * (cos(h) * cos(e))
        const x = anchor[0] + v[0] * t,
          z = anchor[2] + v[2] * t
        include(0, x)
        include(0, x + dx)
        include(2, z)
        include(2, z + dz)
        if (main) {
          include(1, anchor[1] + v[1] * t)
          include(1, anchor[1] + v[1] * t + dy)
        }
        if (lower) {
          include(1, lowY + vy * t)
          include(1, lowY + vy * t + dy)
        }
      }
    }
  }
  return { min: lo.map((x) => x - r), max: hi.map((x) => x + r) }
}
export function shutter(progress) {
  const g = gates[0]
  return body('moving shutter', g.x, 1.19 + 2.53 * progress, g.z, 2.1002, 2.3802, 0.1442)
}

export function makeGuard(padding, { tree = true, expanded = true } = {}) {
  const all = [...cameraObstacles, ...boundsFor(padding)]
  const find = tree ? staticQuery(all) : () => [...all]
  return class Guard extends Chase {
    update(p, aspect, dt, settings = {}) {
      this.obstacles = find(region(chaseSpec(p, aspect, settings), this.previous, dt, settings.forecast))
      if (expanded) this.obstacles.push(shutter(gateAmount(p)))
      return super.update(p, aspect, dt, settings)
    }
  }
}
