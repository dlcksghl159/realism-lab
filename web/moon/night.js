/** Moonwinder, deterministic game clock. Render, audio and input are subscribers. */
import rig from '../../studies/moon/rig.json' with { type: 'json' }
import { Interaction } from '../../skills/realism-lab/scripts/intent.mjs'
import { controller, dt } from './walker.js'
import { snapshot, present } from './clockwork.js'
import { chart, sites, boxes, scale, range, brass, eye, look } from './dial.js'

export const modes = {
  drift: { name: 'Explore', full: 162, catches: false },
  play: { name: 'Night watch', full: 162, catches: true },
  rush: { name: 'Midnight', full: 94, catches: true },
}
export const walkRate = 12,
  windTime = 288
export const legs = rig
export const chime = { delay: 180, period: 72, count: 3, reuse: 720, budget: 3600 }
const near = (n, p) => range(sites[n], p) <= chart.use

export class Night {
  constructor(mode = 'play', checkpoint = null) {
    if (!Object.hasOwn(modes, mode)) throw RangeError('Unknown watch')
    this.mode = mode
    this.keys = checkpoint?.keys.slice() ?? []
    this.start = this.keys.at(-1) ?? 3
    this.elapsed = checkpoint?.elapsed ?? 0
    this.caught = checkpoint?.caught ?? 0
    this.warnings = checkpoint?.warnings ?? 0
    this.noises = checkpoint?.noises ?? 0
    this.clock = 0
    this.events = []
    this.action = new Interaction(19)
    this.eyes = chart.eyes.map((info) => eye(info, modes[mode].full))
    const { x, z } = sites[this.start]
    this.root = { x, z, v: [0, 0], yaw: [-Math.PI / 2, Math.PI, Math.PI / 2, 0][this.start] }
    this.actor = controller(rig, this.root, boxes)
    this.now = snapshot(this.root, this.actor.rig.feet)
    this.prev = this.now
    this.watching = true
    this.earshot = null
    this.remain = 0.62
    this.stepCount = 0
    this.stopped = 0
    this.speed = 0
    this.spin = 0
    this.alert = 0
    this.lock = null
    this.wind = 0
    this.finish = null
    this.forceQuiet = false
    this.grace = checkpoint ? 180 : 0
    this.graceSpan = 180
    this.bell = null
    this.heardAt = null
    this.cool = 0
    this.travel = 0
    this.walk = null
    this.closest()
  }

  closest() {
    let best = Infinity
    for (const n of this.goals) {
      const d = range(sites[n], this.root)
      if (d < best) {
        this.next = n
        best = d
      }
    }
    this.reach = near(this.next, this.root)
    return this.next
  }
  get goals() {
    return this.keys.length === 3 ? [3] : [0, 1, 2].filter((i) => !this.keys.includes(i))
  }
  get safe() {
    return this.lock !== null || this.grace > 0
  }
  get cooldown() {
    return this.bell ? Math.max(0, this.bell.at + chime.reuse - this.clock) : 0
  }
  ring(t, placed) {
    if (placed && this.lock === null) {
      if (!this.cooldown) {
        const { x, z } = this.root
        this.bell = { x, z, at: t, from: [scale(x), scale(z)], budget: chime.budget }
        this.push('leave', { x, z })
      } else this.push('pending', { ticks: this.cooldown })
    }
    if (!this.bell) return null
    const age = t - this.bell.at - chime.delay
    if (age < 0 || age % chime.period !== 0 || age >= chime.period * chime.count) return null
    this.push('ring', { x: this.bell.x, z: this.bell.z, index: age / chime.period })
    return this.bell
  }
  retry() {
    return new Night(this.mode, {
      keys: this.keys,
      elapsed: this.elapsed,
      caught: this.caught,
      warnings: this.warnings,
      noises: this.noises,
    })
  }
  push(type, body = {}) {
    this.events.push({ type, at: this.clock, ...body })
  }
  interrupt() {
    // The clock names the next unresolved tick. Interrupt the completed one.
    if (this.clock > 0) this.action.interrupt(this.clock - 1)
  }
  pose(alpha = 1) {
    const body = present(rig, this.prev, this.now, alpha)
    const a = (this.wind + (this.wind && this.wind < windTime ? alpha - 1 : 0)) / windTime
    const open = Math.max(0, Math.min(3 * a, 1, this.lock === 3 ? 1 : 3 * (1 - a)))
    const time = Math.max(0, this.clock + alpha - 1) * dt
    return { body, open, wind: this.spin, time, feel: this.wind ? Math.sin(Math.PI * a) ** 2 : 0 }
  }

  step({ x = 0, z = 0, quiet = false, use = false, bell = false } = {}) {
    this.events.length = 0
    if (this.finish) return this.events
    const { root, actor, clock: t } = this
    const idle = this.lock !== null
    const length = Math.hypot(x, z)
    const rate = idle ? 0 : (quiet ? walkRate / 2 : walkRate) / Math.max(1, length)
    const fromX = root.x,
      fromZ = root.z
    this.prev = this.now
    this.walk = actor.advance([x * rate, z * rate])
    this.now = snapshot(root, actor.rig.feet)
    const ds = Math.hypot(root.x - fromX, root.z - fromZ)
    this.travel += ds
    this.speed = ds / dt
    this.forceQuiet = quiet
    this.spin += ds * 0.15
    this.stopped = actor.rig.left === 0 && actor.rig.elapsed === 0 ? this.stopped + 1 : 0
    const ground = brass(root)
    let noise = null
    if (this.cool > 0) this.cool--
    if (ds > 1e-6) {
      this.remain -= ds
      if (this.remain <= 0) {
        this.remain += quiet ? 1.34 : 2.25
        this.push('step', { brass: ground, quiet })
        this.stepCount++
        if (!quiet && !this.safe && !this.cool && this.speed > 6.1) {
          noise = { from: [scale(root.x), scale(root.z)], budget: scale(ground ? 22 : 10) }
          this.cool = 18
        }
      }
    } else this.remain = Math.min(this.remain, 0.62)

    const target = this.closest()
    for (const op of this.action.step(t, {
      target: sites[target].mark,
      pressed: !idle && !!use,
      ready: !idle && this.reach,
    })) {
      if (op.result === 'accepted') {
        this.lock = target
        this.wind = 0
        this.push('lock', { index: target })
      } else if (op.result === 'rejected') this.push('miss', { index: target })
    }

    const echo = this.ring(t, bell)
    this.watching = !this.safe
    this.earshot = noise
    const before = this.alert
    this.alert = 0
    let heard = false
    for (const s of this.eyes) {
      look(s, t, root, this.watching, noise, echo)
      if (s.collected) {
        heard = true
        this.push('heard', { eye: s.name, ...s.collected })
        this.heardAt = t
      }
      this.alert = Math.max(this.alert, s.level)
      if (s.alarm && !this.safe && modes[this.mode].catches && !this.finish) {
        this.caught++
        this.finish = 'caught'
        this.push('caught', { eye: s.name })
      }
    }
    if (heard) this.noises++
    if (before === 0 && this.alert > 0) {
      this.warnings++
      this.push('warning')
    }
    if (this.grace > 0 && this.travel > 0) this.grace--
    if (this.lock !== null && this.stopped > 0) {
      this.wind++
      this.spin += dt * 5
      if (this.wind === windTime / 2) this.push('chime', { index: this.lock })
      if (this.wind >= windTime) {
        if (this.lock === 3) {
          this.finish = 'won'
          this.push('won')
        } else {
          this.keys.push(this.lock)
          this.push('phase', { index: this.lock })
          this.wind = 0
          this.lock = null
          this.graceSpan = this.grace = 156
          this.closest()
        }
      }
    }
    this.clock++
    this.elapsed++
    return this.events
  }
}
