/** Leaf motion in metre units. Fixed steps use the same clock as foot events. */
import { HZ } from './bout.js'

const tau = 2 * Math.PI,
  dt = 1 / HZ
const sat = (x) => Math.min(1, Math.max(0, x))
export function stream(seed) {
  // Separate streams keep a cosmetic change from altering the duel.
  let u = seed >>> 0
  const next = () => (u = (Math.imul(u, 1664525) + 1013904223) >>> 0) / 4294967296
  next.state = () => u
  return next
}

export class Windfall {
  constructor({ seed = 629372, loose = 710, drifting = 46 } = {}) {
    this.seed = seed
    this.loose = loose
    this.drifting = drifting
    this.reset()
  }
  reset() {
    const rng = stream(this.seed)
    this.rng = stream(this.seed + 31)
    this.stepRandom = stream(this.seed + 8843)
    this.air = new Set()
    this.ticks = 0
    this.steps = 0
    this.kicks = 0
    this.list = []
    let x,
      z,
      spread,
      n = 0
    for (let i = 0; i < this.loose; i++) {
      // A few singles in the centre, windrows and groups near the rail.
      let px, pz
      do {
        if (n-- <= 0) {
          n = rng() < 0.56 ? 0 : 1 + Math.floor(9 * rng() ** 2)
          const a = rng() * tau
          const r = rng() < 0.17 ? Math.sqrt(rng()) * 3.65 : 8.96 * (1 - rng() ** 2.8)
          x = r * Math.sin(a)
          z = r * Math.cos(a)
          spread = 0.088 + 0.57 * rng()
        }
        px = x + spread * (rng() + rng() - 1)
        pz = z + spread * (rng() + rng() - 1)
      } while (px * px + pz * pz > 8.99 ** 2)
      this.list.push(this.leaf(px, pz, rng))
    }
    for (let i = 0; i < this.drifting; i++) {
      const p = this.leaf(0, 0, rng)
      this.list.push(p)
      this.release(p, true)
    }
  }
  leaf(x, z, r) {
    const fan = Number(r() < 0.5 + 0.27 * Math.sin(2.677 + Math.atan2(x, z) * 2))
    return {
      x,
      y: 0,
      z,
      u: 0,
      v: 0,
      w: 0,
      turn: r() * tau,
      tilt: 0,
      bank: 0,
      spin: 0,
      size: 0.067 + 0.069 * r() ** 1.27,
      fan,
      phase: tau * r(),
      tint: r(),
      curve: 0.021 + 0.067 * r(),
      weight: 0.76 + 0.55 * r(),
      fall: false,
      drag: 0,
      rest: 0,
    }
  }
  release(p, initial = false) {
    const r = this.rng,
      a = tau * r(),
      d = 7.85 * Math.sqrt(r())
    p.x = d * Math.sin(a) - 1.031
    p.z = d * Math.cos(a) + 0.681
    p.y = initial ? 0.12 + r() * 6.164 : 5.196 + 2.941 * r()
    p.u = 0.126 + r() * 0.71
    p.w = -r() * 0.53
    p.v = -0.49 - r() * 0.742
    p.fall = true
    p.spin = (r() - 0.5) * 7.33
    p.drag = 3.1 + r() * 5.26
    p.rest = 0
    p.tilt = 0
    p.bank = (r() - 0.5) * 1.76
    this.air.add(p)
  }
  plant({ at: [x, , z], velocity: [dx, dz], lift }) {
    const speed = Math.hypot(dx, dz)
    const load = sat((0.49 * lift) / 0.13 + (0.51 * speed) / 5.7)
    const radius = 0.129 + 0.247 * load
    const r = this.stepRandom
    this.steps++
    for (const p of this.list) {
      if (p.y > 0.034 || p.fall) continue
      const a = p.x - x,
        b = p.z - z
      if (a * a + b * b >= radius * radius) continue
      const d = Math.max(0.003, Math.hypot(a, b))
      const gain = (0.15 + 0.85 * load) * Math.sqrt(1 - d / radius)
      const scale = (0.75 + r() * 0.82) * gain
      // A wet leaf usually skids. A lifted edge catches air for one short hop.
      const slip = 0.61 + 0.44 * r()
      p.u = scale * ((1.598 * a) / d + (0.792 * dx) / (0.818 + speed))
      p.w = scale * ((1.598 * b) / d + (0.792 * dz) / (0.818 + speed))
      p.v = scale * (r() < 0.4 ? 1.936 : 0.537) * slip
      p.spin = (r() - 0.5) * 25.18 * slip
      p.drag = 3.01
      this.air.add(p)
      this.kicks++
    }
  }
  // Preserve iteration order. Leaves that land on the same tick share a stream.
  save() {
    const values = new Float64Array(this.list.length * 13)
    const indices = new Map()
    for (let i = 0; i < this.list.length; i++) {
      const p = this.list[i]
      if (this.air.has(p)) indices.set(p, i)
      const j = i * 13
      values[j] = p.x
      values[j + 1] = p.y
      values[j + 2] = p.z
      values[j + 3] = p.u
      values[j + 4] = p.v
      values[j + 5] = p.w
      values[j + 6] = p.turn
      values[j + 7] = p.tilt
      values[j + 8] = p.bank
      values[j + 9] = p.spin
      values[j + 10] = p.drag
      values[j + 11] = p.rest
      values[j + 12] = Number(p.fall)
    }
    return {
      values,
      air: [...this.air].map((p) => indices.get(p)),
      ticks: this.ticks,
      steps: this.steps,
      kicks: this.kicks,
      rng: this.rng.state(),
      stepRandom: this.stepRandom.state(),
    }
  }
  restore(state) {
    const { values } = state
    for (let i = 0; i < this.list.length; i++) {
      const p = this.list[i]
      const j = i * 13
      p.x = values[j]
      p.y = values[j + 1]
      p.z = values[j + 2]
      p.u = values[j + 3]
      p.v = values[j + 4]
      p.w = values[j + 5]
      p.turn = values[j + 6]
      p.tilt = values[j + 7]
      p.bank = values[j + 8]
      p.spin = values[j + 9]
      p.drag = values[j + 10]
      p.rest = values[j + 11]
      p.fall = Boolean(values[j + 12])
    }
    this.ticks = state.ticks
    this.kicks = state.kicks
    this.steps = state.steps
    this.rng = stream(state.rng)
    this.stepRandom = stream(state.stepRandom)
    this.air = new Set(state.air.map((i) => this.list[i]))
  }
  advance() {
    this.ticks++
    const t = this.ticks * dt
    for (const p of this.air) {
      if (p.rest) {
        p.rest--
        if (!p.rest) this.release(p)
        continue
      }
      const k = p.phase
      const u = t * (4.43 + 3.78 * p.tint) + k
      if (p.fall) {
        // An oscillating plate presents a changing area to the flow.
        // Spin around the normal is independent of lateral flutter.
        const gust = 0.88 + 0.42 * Math.sin(1.87 * t + 0.314 * p.x - 0.29 * p.z + 0.31 * p.y)
        const sway = Math.sin(u)
        p.tilt = 0.876 * sway + 0.235 * Math.sin(1.476 * u + 0.53)
        p.bank = 0.691 * Math.cos(0.824 * u + k) + 0.286 * sway
        const area = 0.265 + 0.735 * Math.abs(Math.cos(p.tilt) * Math.cos(p.bank))
        p.v += dt * (-9.81 - (p.v * Math.abs(p.v) * p.drag * area) / p.weight)
        const slip = Math.sin(p.tilt) * -0.96 * p.v
        p.u += dt * 4.42 * (0.691 * gust + slip * Math.cos(k) - p.u)
        p.w += dt * 4.42 * (-0.395 * gust + slip * Math.sin(k) - p.w)
      } else {
        p.v -= dt * 9.81
        const damp = Math.exp(-dt * (p.y > 0 ? 1.62 : 19.1))
        p.u *= damp
        p.w *= damp
        p.spin *= damp
        const lift = sat(p.y / 0.045)
        p.tilt = lift * 0.913 * Math.sin(p.turn + u)
        p.bank = lift * 0.698 * Math.sin(2 * u)
      }
      p.x += dt * p.u
      p.z += dt * p.w
      p.y += dt * p.v
      p.turn += dt * p.spin
      if (p.y <= 0) {
        p.y = p.v = p.tilt = p.bank = 0
        if (p.fall) {
          p.rest = 101 + Math.floor(212 * this.rng())
          p.u = p.w = p.spin = 0
        } else if (p.u * p.u + p.w * p.w < 0.0009) {
          p.u = p.w = p.spin = 0
          this.air.delete(p)
        }
      }
    }
  }
}
