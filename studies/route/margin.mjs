/** Exploratory reach bound. Expand future boxes. Keep the present cast and release intact. */
import { castBoom, followBoom } from '../../skills/realism-lab/scripts/boom.mjs'
import { staticQuery } from '../../skills/realism-lab/scripts/cover.mjs'
import { boundsFor, region, shutter } from '../../web/route/protect.js'
import { cameraObstacles } from '../../web/route/floor.js'
import { gateAmount } from '../../web/route/courier.js'
import { padding } from '../../web/route/envelope.js'
import { Chase, chaseSpec } from '../../web/route/chase.js'
const { min, max, hypot, atan2, sin, cos, abs } = Math
const angle = (x) => atan2(sin(x), cos(x))
const yaw = (b) => atan2(b[0], b[2])
const pitch = (b) => atan2(b[1], hypot(b[0], b[2]))
const find = staticQuery([...cameraObstacles, ...boundsFor(padding)])
const grow = (b, r) => ({ min: b.min.map((x) => x - r), max: b.max.map((x) => x + r) })

function predict(f, obstacles, old, prev, dt, config) {
  const {
    cap,
    growth,
    allowance = 3.2,
    speed = 11,
    step = 0.025,
    n = 12,
    vertical = 1,
    bias = 0,
    slope = 0,
    angular = 0,
  } = config
  if (!old || !prev || dt <= 0 || dt > 0.08) return f.limit
  const anchor = f.anchor
  const velocity = anchor.map((x, i) => (x - old.anchor[i]) / dt)
  const a = yaw(f.back),
    b = pitch(f.back)
  const spin = angle(a - yaw(old.back)) / dt,
    tilt = (b - pitch(old.back)) / dt
  if (hypot(...velocity) > 12 || max(abs(spin), abs(tilt)) > 8) return f.limit
  let target = f.length
  const expanded = obstacles.map(() => ({ min: [0, 0, 0], max: [0, 0, 0] }))
  for (let i = 1; i <= n; i++) {
    const t = i * step
    if (allowance * t + f.near >= target) break
    const u = a + spin * t,
      v = min(1.49, max(-1.49, b + tilt * t))
    const r =
      min(cap, t * t * growth + t * slope) *
      (angular ? min(1, max(0, (hypot(spin, tilt) - 0.3) / angular)) : 1)
    for (let j = 0; j < obstacles.length; j++) {
      const q = obstacles[j],
        e = expanded[j]
      for (let k = 0; k < 3; k++) {
        const d = k === 1 ? r * vertical : r
        e.min[k] = q.min[k] - d
        e.max[k] = q.max[k] + d
      }
    }
    const h = castBoom(
      {
        ...f,
        anchor: anchor.map((x, k) => x + t * velocity[k]),
        back: [sin(u) * cos(v), sin(v), cos(u) * cos(v)],
      },
      expanded,
      { skin: 0.034 },
    )
    if (h.blocked) break
    target = min(target, h.distance + allowance * t + bias * r)
  }
  return min(f.limit, max(f.near, target, prev.distance - dt * speed))
}

export function margin(config) {
  const { cap, step = 0.025, n = 12 } = config
  return class Wide extends Chase {
    update(p, aspect, dt, settings = {}) {
      const old = this.previous,
        prev = this.spring,
        spec = chaseSpec(p, aspect, settings)
      this.obstacles = find(grow(region(spec, old, dt, { steps: n, interval: step }), cap))
      this.obstacles.push(shutter(gateAmount(p)))
      const f = super.update(p, aspect, dt, { ...settings, forecast: false })
      if (!f || f.held || !settings.forecast) return f
      const goal = predict(f, this.obstacles, old, prev, dt, config)
      this.spring = followBoom(
        prev,
        { distance: goal, near: f.near },
        min(dt, 0.1),
        settings.comfort ? 0.17 : 0.104,
      )
      f.distance = this.spring.distance
      f.eye = f.anchor.map((x, i) => x + f.back[i] * f.distance)
      return f
    }
  }
}
