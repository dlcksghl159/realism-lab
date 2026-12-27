import { Courier, position, blend, travel, dt, Hz } from './courier.js'
import { TickQueue } from '../../skills/realism-lab/scripts/ticks.mjs'
import { driver } from '../../studies/route/driver.mjs'
import { Chase } from './chase.js'
import { gates } from './floor.js'

const clamp = (v, l, h) => Math.max(l, Math.min(h, v))
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const aimAt = (a, b) => Math.atan2(a.x - b.x, a.z - b.z)
export const defaults = {
  motion: true,
  guide: true,
  align: true,
  auto: false,
  sound: true,
  volume: 0.36,
  quality: 'auto',
  sensitivity: 1,
  ghost: false,
  clock: true,
}
export function preferences(source = {}) {
  const p = { ...defaults }
  for (const k in p) {
    if (typeof source?.[k] === typeof p[k]) p[k] = source[k]
  }
  for (const [key, lo, hi] of [
    ['sensitivity', 0.38, 2.4],
    ['volume', 0, 1],
  ])
    p[key] = Number.isFinite(p[key]) ? clamp(p[key], lo, hi) : defaults[key]
  if (!['auto', 'full', 'lite'].includes(p.quality)) p.quality = 'auto'
  return p
}
const pose = (p) => [p.x, p.y, p.z, p.body, p.wheel, p.pitch, p.roll]
export class Trace {
  constructor() {
    this.rows = []
    this.finished = false
  }
  sample(s) {
    if (!s.started || s.phase === 'sending' || this.rows.length >= 5400) return
    if (s.steps === 1 || s.steps % 4 === 0) this.rows.push([s.steps, ...pose(s), +s.carrying, s.misses])
  }
  get(tick) {
    if (!this.rows.length || tick > this.rows.at(-1)[0] + 4) return null
    const i = Math.max(0, Math.floor(tick / 4))
    const a = this.rows[Math.min(i, this.rows.length - 1)],
      b = this.rows[Math.min(i + 1, this.rows.length - 1)]
    const k = a[9] === b[9] ? clamp((tick - a[0]) / Math.max(1, b[0] - a[0]), 0, 1) : 0
    const pos = (t) => a[t] + (b[t] - a[t]) * k
    return { x: pos(1), y: pos(2), z: pos(3), body: pos(4), wheel: pos(5), carry: !!a[8] }
  }
}
export class Shift {
  constructor(prefs = preferences(), forecast = false) {
    this.forecast = forecast
    this.prefs = prefs
    this.reset()
  }
  reset(route = null) {
    this.queue = new TickQueue(Hz, 96)
    this.game = new Courier()
    this.chase = new Chase()
    this.drive = route ? driver(route) : null
    this.route = route
    this.yaw = 0.475
    this.pitch = 0.21
    this.aspect = 16 / 9
    this.cooldown = 0
    this.facade = 'collect'
    this.alignTime = 0
    this.events = []
    this.pose = position(this.game)
    this.previous = null
    this.track = new Trace()
    this.wipe()
  }
  wipe() {
    this.held = new Set()
    this.axis = { pad: [0, 0], touch: [0, 0], orbit: [0, 0] }
    this.queue.pending.length = 0
  }
  put(ms, value) {
    return this.queue.queue(ms, value)
  }
  center(reset = false) {
    const s = this.game,
      g = s.goal
    if (reset) this.chase.reset()
    let goal = g
    if (g.key === 'A' && s.z < 5.8) goal = { x: 0.15, z: 1.01 }
    if (g.key === 'C' && s.z < -7.76 && Math.abs(s.x + 2.2) < 1.62) goal = { x: -2.2, z: -11.13 }
    this.yaw = aimAt(s, goal)
    this.pitch = g.key === '01' || g.key === '02' ? 0.225 : 0.29
    this.cooldown = 1.34
  }
  tick(edges) {
    const s = this.game
    if (s.phase === 'done') return
    let action = false,
      jump = false,
      lookX = 0,
      lookY = 0
    for (const e of edges) {
      if (e.key) {
        if (e.down) this.held.add(e.key)
        else this.held.delete(e.key)
      }
      if (e.axis) this.axis[e.axis] = e.vector
      if (e.look) {
        lookX += e.look[0]
        lookY += e.look[1]
      }
      if (e.tap === 'jump') jump = true
      if (e.tap === 'action') action = true
      if (e.tap === 'center') this.center()
    }
    const key = (...codes) => Number(codes.some((c) => this.held.has(c)))
    const [rx, ry] = this.axis.orbit
    lookX += (key('KeyJ') - key('KeyL') - rx) * 2.62 * dt
    lookY += (key('KeyI') - key('KeyK') - ry) * 1.42 * dt
    this.cooldown = Math.max(0, this.cooldown - dt)
    if (lookX || lookY) {
      this.yaw = wrap(this.yaw + lookX * this.prefs.sensitivity)
      this.pitch = clamp(this.pitch + lookY * this.prefs.sensitivity, -0.063, 1.098)
      this.cooldown = 2.25
    }
    const targetHeading = (a, b, speed) => {
      this.yaw = wrap(this.yaw + wrap(a - this.yaw) * (1 - Math.exp(-dt * speed)))
      this.pitch += (b - this.pitch) * (1 - Math.exp(-dt * speed))
    }
    if (this.drive) {
      if (s.phase === 'loading') targetHeading(0, 0.274, 6.5)
      if (s.phase === 'deliver') {
        const yaw =
          s.z < -10.66
            ? -0.912
            : this.route === 'bridge'
              ? s.z < -5.97 && s.x > -0.59
                ? 0.918
                : s.z > -1.43 && s.z < 2.15
                  ? -0.42
                  : 0
              : 0
        targetHeading(yaw, s.z < -11.2 ? 0.259 : 0.305, 3.7)
      }
      if (s.phase === 'sending') targetHeading(-1.32, 0.192, 2.6)
    } else if (this.prefs.align && this.cooldown <= 0) {
      if (s.phase === 'loading') targetHeading(0, 0.265, 8.6)
      if (s.phase === 'deliver' && s.z < gates[1].z - 1.11 && this.facade !== 'dispatch') {
        this.facade = 'dispatch'
        this.alignTime = 0.72
      }
      if (this.facade === 'dispatch' && this.alignTime > 0) {
        this.alignTime = Math.max(0, this.alignTime - dt)
        if (s.z < gates[1].z - 0.78 && this.prefs.motion) targetHeading(-0.757, 0.234, 4.65)
      }
    }
    let x = key('KeyD', 'ArrowRight') - key('KeyA', 'ArrowLeft')
    let z = key('KeyS', 'ArrowDown') - key('KeyW', 'ArrowUp')
    for (const a of [this.axis.touch, this.axis.pad]) if (Math.hypot(...a) > Math.hypot(x, z)) [x, z] = a
    ;[x, z] = travel(x, z, this.yaw)
    if (key('ShiftLeft', 'ShiftRight')) {
      x *= 0.45
      z *= 0.45
    }
    const assist = this.prefs.auto && s.near && s.grounded
    const control = this.drive ? this.drive(s) : { x, z, action: action || assist, jump }
    const last = position(s)
    s.step(control)
    this.previous = s.events.includes('respawn') ? null : last
    if (s.events.includes('respawn')) {
      this.cooldown = 0
      this.yaw = 0
      this.pitch = 0.304
      this.facade = 'collect'
      this.chase.reset()
    }
    for (const event of s.events) this.events.push([event, s.tick])
    this.track.sample(s)
  }
  advance(ms) {
    this.events.length = 0
    const result = this.queue.advance(ms, (_, events) => this.tick(events))
    this.pose = blend(this.previous, this.game, result.alpha)
    return result
  }
  camera(aspect, elapsed) {
    this.aspect = aspect
    return this.chase.update(this.pose, aspect, elapsed, {
      yaw: this.yaw,
      pitch: this.pitch,
      comfort: !this.prefs.motion,
      forecast: this.forecast,
    })
  }
}
