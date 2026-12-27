/** Gameplay simulation. No render objects, device events or wall-clock reads. */
import { JumpWindow } from '../../skills/realism-lab/scripts/ticks.mjs'
import { slideDisk } from '../../skills/realism-lab/scripts/motor.mjs'
import { start, origin, target, gates, trench, support, blocks, grate } from './floor.js'

export const Hz = 120,
  dt = 1 / Hz
export const footprint = 0.485
export const reach = 1.65
const { min, max, atan2, hypot, abs, cos, sin, PI } = Math
const clamp = (x, lo, hi) => max(lo, min(x, hi))
const distance = (a, b) => hypot(a.x - b.x, a.z - b.z)
const shortest = (x) => atan2(sin(x), cos(x))
const ease = (x) => x * x * (3 - 2 * x)
export function limitStick(x, z, dead = 0.14, maximal = 0.95) {
  const length = hypot(x, z)
  if (length <= dead) return [0, 0]
  const f = min(1, (length - dead) / (maximal - dead))
  return [(x * f) / length, (z * f) / length]
}
export function travel(x, z, heading) {
  const [a, b] = limitStick(x, z, 0, 1)
  return [a * cos(heading) + b * sin(heading), b * cos(heading) - a * sin(heading)]
}
export function command(x, z, buttons = {}) {
  return { x, z, jump: false, action: false, ...buttons }
}
export class Courier {
  constructor() {
    this.reset()
  }
  reset() {
    Object.assign(this, {
      ...start,
      y: 0,
      vx: 0,
      vz: 0,
      vy: 0,
      body: 0,
      turn: 0,
      speed: 0,
      wheel: 0,
      tick: 0,
      phase: 'pickup',
      stageTick: 0,
      pick: 0,
      gate: 0,
      misses: 0,
      started: false,
      steps: 0,
      clear: false,
      far: false,
      grounded: true,
      land: 0,
      pitch: 0,
      roll: 0,
      bump: 0,
      blink: 0,
      checkpoint: { ...start },
      events: [],
      boosts: 0,
      shortcut: false,
      cross: null,
      wait: 0,
    })
    this.window = new JumpWindow(12, 10)
  }
  get seconds() {
    return this.steps / Hz
  }
  get busy() {
    return ['loading', 'sending', 'done', 'reset'].includes(this.phase)
  }
  get near() {
    return this.phase === 'pickup'
      ? distance(this, origin) <= reach
      : this.phase === 'deliver' && distance(this, target) <= reach
  }
  get carrying() {
    return this.phase === 'deliver' || this.phase === 'reset'
  }
  get goal() {
    if (this.phase === 'pickup' || this.phase === 'loading')
      return { ...origin, kind: 'Collect', key: '01' }
    if (this.z > gates[0].z - 0.28) return { ...gates[0], kind: 'Pass through', key: 'A' }
    if ((this.z > trench.back && !this.far) || (this.x > 2.55 && this.z > trench.back - 1.06))
      return {
        x: this.x > 2.5 ? 4.73 : 0,
        z: -6.92,
        kind: this.x > 2.5 ? 'Take the bridge' : 'Cross the belt',
        key: 'B',
      }
    if (this.z > gates[1].z + 0.04) return { ...gates[1], kind: 'Pass through', key: 'C' }
    return { ...target, kind: 'Dispatch', key: '02' }
  }
  change(phase) {
    this.phase = phase
    this.stageTick = this.tick
    this.events.push(phase)
  }
  get elapsed() {
    return (this.tick - this.stageTick) * dt
  }
  get cargo() {
    if (this.phase === 'loading') return ease(min(1, this.elapsed / 0.61))
    if (this.carrying) return 1
    if (this.phase === 'sending') return 1 - ease(min(1, this.elapsed / 0.68))
    return 0
  }
  recover() {
    this.misses++
    this.change('reset')
    this.vx = this.vz = this.speed = 0
  }
  spawn() {
    Object.assign(this, this.checkpoint, {
      y: 0,
      vy: 0,
      vx: 0,
      vz: 0,
      pitch: 0,
      roll: 0,
      body: 0,
      grounded: true,
      bump: 0,
      land: 0,
      wait: 0,
    })
    this.window.reset()
    this.change(this.pick ? 'deliver' : 'pickup')
    this.events.push('respawn')
  }
  step(input = {}) {
    this.tick++
    this.events.length = 0
    let { x = 0, z = 0, jump = false, action = false } = input
    if (this.phase === 'done') return
    if (x || z || jump || action) this.started = true
    if (this.started && this.phase !== 'sending') this.steps++
    this.wait = max(0, this.wait - dt)
    this.bump *= Math.exp(-dt * 9)
    this.land *= Math.exp(-dt * 12)
    this.blink *= Math.exp(-dt * 3)
    if (this.phase === 'reset') {
      this.vy -= 17.2 * dt
      this.y = max(-1.4, this.y + this.vy * dt)
      if (this.elapsed >= 0.62) this.spawn()
      return
    }
    if (action && !this.busy) {
      if (this.near && this.grounded) {
        this.vx = this.vz = this.speed = 0
        this.window.reset()
        this.change(this.phase === 'pickup' ? 'loading' : 'sending')
        this.pick = 1
      } else {
        this.events.push('away')
        this.blink = 1
      }
    }
    if (this.pick) this.gate = min(1, this.gate + dt / 0.94)
    if (this.phase === 'loading' && this.elapsed >= 0.65) this.change('deliver')
    if (this.phase === 'sending' && this.elapsed >= 1.04) {
      this.change('done')
      return
    }
    if (this.busy) {
      const p = this.phase === 'loading' ? origin : target
      const aim = atan2(this.x - p.x, this.z - p.z)
      this.body += shortest(aim - this.body) * (1 - Math.exp(-12 * dt))
      this.pitch *= 0.91
      this.roll *= 0.91
      return
    }
    const previousX = this.vx,
      previousZ = this.vz
    const direction = hypot(x, z)
    const speed = this.pick ? 4.68 : 4.88
    const vx = (x * speed) / max(1, direction),
      vz = (z * speed) / max(1, direction)
    const scale = min(
      1,
      ((this.grounded ? (direction > 0 ? 18.4 : 26) : 11.2) * dt) /
        max(0.000001, hypot(vx - this.vx, vz - this.vz)),
    )
    this.vx += (vx - this.vx) * scale
    this.vz += (vz - this.vz) * scale
    const jumpNow = this.window.step(this.tick, this.grounded, jump)
    if (jumpNow) {
      this.events.push('jump')
      this.vy = 5.75
      this.grounded = false
      this.boosts++
    }
    const height = this.pick ? 1.235 : 0.84
    const yBefore = this.y
    const yNext = this.y + this.vy * dt - 8.6 * dt * dt
    const bottom = min(yBefore, yNext)
    const top = max(yBefore, yNext) + height
    const walls = this.gate === 1 ? blocks : [...blocks, grate(ease(this.gate))]
    // Pallets and the terminal are closed to travel. Do not step up through
    // parcels or snap out sideways as a jump drops below a low box top.
    const solid = walls.filter((b) => b.min[1] < top && (b.max[1] > bottom || b.min[1] <= 0.001))
    const move = slideDisk(this.x, this.z, this.vx * dt, this.vz * dt, footprint, solid)
    if (move.blocked) {
      this.recover()
      return
    }
    const dx = move.x - this.x,
      dz = move.z - this.z
    this.x = move.x
    this.z = move.z
    for (const hit of move.hits) {
      const into = min(0, hit.x * this.vx + hit.z * this.vz)
      this.vx -= into * hit.x
      this.vz -= into * hit.z
      if (into < -1.45 && this.bump < 0.25) {
        this.bump = min(1, -into / 4)
        this.events.push('bump')
      }
    }
    const supported = support(this.x, this.z)
    this.vy -= 17.2 * dt
    this.y = yNext
    if (supported && yNext <= 0 && yBefore >= -0.027 && this.vy < 0) {
      if (!this.grounded && this.vy < -1.2) {
        this.events.push('land')
        this.land = min(1, -this.vy / 6)
      }
      this.grounded = true
      this.y = this.vy = 0
    } else this.grounded = false
    if (this.y < -0.26) {
      this.recover()
      return
    }
    if (this.grounded && this.pick) {
      if (this.z > -0.95 && this.z < 1.75 && abs(this.x) < 2.7) {
        this.clear = true
        this.far = false
        this.checkpoint = { x: 0.15, z: 0.45 }
      }
      if (!this.far && this.z <= trench.back) {
        this.far = true
        this.cross = this.x > trench.side ? 'bridge' : 'jump'
        this.shortcut = this.cross === 'jump'
        this.events.push('across')
        this.checkpoint = { x: this.x > trench.side ? 4.57 : -0.5, z: -7.05 }
      }
    }
    this.speed = hypot(this.vx, this.vz)
    const yaw = this.speed > 0.04 ? atan2(-this.vx, -this.vz) : this.body
    this.turn = shortest(yaw - this.body)
    this.body += this.turn * (1 - Math.exp(-14 * dt))
    const s = sin(this.body),
      c = cos(this.body)
    this.wheel -= (dx * -s + dz * -c) / 0.165
    const ax = (this.vx - previousX) / dt,
      az = (this.vz - previousZ) / dt
    this.pitch += (clamp((ax * s + az * c) * 0.004, -0.13, 0.13) - this.pitch) * (1 - Math.exp(-14 * dt))
    this.roll += (clamp((ax * c - az * s) * 0.004, -0.13, 0.13) - this.roll) * (1 - Math.exp(-11 * dt))
  }
}
export function gateAmount(state) {
  return ease(state.gate)
}
export function position(state) {
  const { x, y, z, body, wheel, pitch, roll, bump, land, speed, gate } = state
  return { x, y, z, body, wheel, pitch, roll, bump, land, speed, gate }
}
export function blend(last, current, t) {
  if (!last || current.events.includes('respawn')) return position(current)
  const mix = {}
  for (const k in last) mix[k] = last[k] + (current[k] - last[k]) * t
  return mix
}
export function elapsedClock(seconds) {
  const ms = Math.floor(seconds * 1000 + 1e-7)
  return (
    String(Math.floor(ms / 60000)).padStart(2, '0') +
    ':' +
    String(Math.floor(ms / 1000) % 60).padStart(2, '0') +
    '.' +
    String(ms % 1000).padStart(3, '0')
  )
}
