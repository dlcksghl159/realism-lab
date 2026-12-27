import { resolveBoom, followBoom } from '../../skills/realism-lab/scripts/boom.mjs'
import { cameraObstacles, grate } from './floor.js'
import { anticipate } from '../../skills/realism-lab/scripts/lead.mjs'
import { gateAmount } from './courier.js'
const { min, max, sin, cos, PI } = Math

export function chaseSpec(p, aspect, settings = {}) {
  const { yaw = 0, pitch = 0.33, comfort = false } = settings
  const vertical = Math.min(72, 53 + Math.max(0, 1.5 - aspect) * 14)
  const length = 3.36 + max(0, 1.35 - aspect) * 1.12 + (comfort ? 0.27 : 0)
  const h = comfort ? 0.19 : 0.42
  const anchor = [p.x, 0.91 + max(-0.08, p.y) * h, p.z]
  return {
    anchor,
    length,
    back: [sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)],
    near: 0.15,
    aspect,
    vFov: (vertical * PI) / 180,
  }
}
export class Chase {
  constructor(obstacles = cameraObstacles) {
    this.obstacles = obstacles
    this.reset()
  }
  reset() {
    this.spring = null
    this.safe = null
    this.previous = null
  }
  update(p, aspect, dt, settings = {}) {
    const obstacles = p.gate < 1 ? [...this.obstacles, grate(gateAmount(p))] : this.obstacles
    const spec = chaseSpec(p, aspect, settings)
    let cast = resolveBoom(spec, obstacles, 0.024, { skin: 0.034 })
    // Try a lower pin under a lintel. Keep the last verified eye *and* gaze
    // when neither anchor is usable. Do not orbit around a blocked anchor.
    if (cast.blocked) {
      spec.anchor[1] = max(0.44, spec.anchor[1] - 0.34)
      cast = resolveBoom(spec, obstacles, 0.024, { skin: 0.034 })
      if (cast.blocked) return this.safe ? { ...this.safe, held: true } : null
    }
    const dtRelease = min(0.1, max(0, dt))
    const target = settings.forecast
      ? anticipate(
          spec,
          obstacles,
          cast,
          this.previous,
          this.spring?.distance,
          dtRelease,
          settings.forecast,
        )
      : cast
    this.previous = spec
    this.spring = followBoom(this.spring, target, dtRelease, settings.comfort ? 0.17 : 0.104)
    const distance = this.spring.distance
    const eye = spec.anchor.map((v, i) => v + spec.back[i] * distance)
    this.safe = {
      ...spec,
      near: cast.near,
      distance,
      limit: cast.distance,
      hit: cast.hit,
      eye,
      held: false,
    }
    return this.safe
  }
}
