/** Floor anchors and a short, retargetable transfer between them.
 * Distances in metres, horizontal speeds in metres per 120 Hz game update.
 */
import { landingStep as retarget } from '../../skills/realism-lab/scripts/stride.mjs'
import { actions, clamp, smooth, yawAngle, translated, gap } from './motion.js'
import { neutralFeet } from './rig.js'
const mix = (a, b, u) => a + (b - a) * u
const pi = Math.PI
export const floorHeight = 0.104

export function local(root, p) {
  const dx = p.x - root.x,
    dz = p.z - root.z
  const s = Math.sin(root.yaw),
    c = Math.cos(root.yaw)
  return [dx * c - dz * s, p.y, dx * s + dz * c, yawAngle(p.yaw - root.yaw), p.roll]
}

// The displacement the move has left between two action ages. Lock a turn
// first, then reuse the same curve for root motion and the foot's preview.
export function impulse(a, from, to) {
  const portion = (start, end) =>
    smooth((to - start) / (end - start)) - smooth((from - start) / (end - start))
  const move = actions[a.action]
  switch (a.action) {
    case 'slip': {
      const d = 1.16 * portion(1, 31)
      return [a.move[0] * d, a.move[1] * d]
    }
    case 'slash':
    case 'counter':
      return [0, a.boost * portion(2, move.peak)]
    case 'cross':
    case 'high':
      return [0, a.boost * portion(move.lock, move.peak - 1)]
    case 'open':
      return [0, -0.132 * portion(0, 16)]
    case 'hurt':
      return [0, a.npc ? -0.491 * portion(0, 23) : -0.46 * portion(0, 22)]
    case 'recoil':
      return [0, -0.19 * portion(0, 16)]
    default:
      return [0, 0]
  }
}

function forecast(root, gait, ahead) {
  const t = ahead
  const rate = root.action ? (0.74 * (1 - 0.74 ** t)) / 0.26 : t
  const yaw = root.yaw + clamp(gait.turn * Math.min(8, t), -0.37, 0.37)
  const [dx, dz] = impulse(root, root.age, root.age + t)
  const p = translated(root, root.yaw, dx, dz)
  p.x += rate * (root.action ? root.vx : gait.vx)
  p.z += rate * (root.action ? root.vz : gait.vz)
  if (root.action) {
    p.x += gait.extraX * Math.min(8, t)
    p.z += gait.extraZ * Math.min(8, t)
  }
  const edge = Math.max(1, Math.hypot(p.x, p.z) / 4.85)
  return { x: p.x / edge, z: p.z / edge, yaw }
}
function ankle(root, i, w, side = 0) {
  const [x, , z, yaw] = neutralFeet[i]
  const p = translated(
    root,
    root.yaw,
    x * (1 - w * (0.23 - 0.12 * side)),
    z * (1 - w * (0.77 - 0.594 * side)),
  )
  return { ...p, y: floorHeight, yaw: root.yaw + yaw * (1 - w * 0.83), roll: 0 }
}

function hipAt(root, p, i) {
  const hip = translated(root, root.yaw, p[7], p[6])
  return translated(hip, root.yaw + p[1], i ? 0.099 : -0.099, 0)
}
function transfer(i, end, duration, lift) {
  return { i, end, duration, lift, u: 0, age: 0, vx: 0, vz: 0, w: 0 }
}

// A short capsule along each boot. Use the best separating direction on
// the floor and share corrections only between feet already in transfer.
function separate([a, b], [airA, airB], steps) {
  if ((!airA && !airB) || gap(a, b) > 0.38) return
  const dx = a.x - b.x,
    dz = a.z - b.z
  const ax = 0.165 * Math.sin(a.yaw),
    az = 0.165 * Math.cos(a.yaw)
  const bx = 0.165 * Math.sin(b.yaw),
    bz = 0.165 * Math.cos(b.yaw)
  let best = -Infinity,
    x = 0,
    z = 0
  for (let i = 0; i < 16; i++) {
    const u = Math.sin((i * pi) / 8),
      v = Math.cos((i * pi) / 8)
    const span = dx * u + dz * v + Math.min(0, ax * u + az * v) - Math.max(0, bx * u + bz * v)
    if (span >= 0.146) return
    if (span > best) {
      best = span
      x = u
      z = v
    }
  }
  const correction = 0.146 - best
  const share = airA && airB ? 0.5 : airA ? 1 : 0
  a.x += x * correction * share
  a.z += z * correction * share
  b.x -= x * correction * (1 - share)
  b.z -= z * correction * (1 - share)
  // Carry a correction into the remaining trajectory. Otherwise the final
  // update can jump back across the obstacle to the original destination.
  for (const [i, s] of steps.entries())
    if (s) {
      const amount = (i ? share - 1 : share) * correction
      s.end.x += x * amount
      s.end.z += z * amount
      const incoming = s.vx * x + s.vz * z
      if (incoming * amount < 0) {
        s.vx -= x * incoming
        s.vz -= z * incoming
      }
    }
}

export class Walk {
  constructor(root) {
    this.feet = [0, 1].map((i) => ankle(root, i, 0))
    this.swings = [null, null]
    this.extraX = 0
    this.extraZ = 0
    this.previous = { x: root.x, z: root.z, yaw: root.yaw }
    this.mode = this.vx = this.vz = this.lean = this.flex = this.turn = 0
    this.wave = 1
    this.next = 0
    this.plants = []
    this.drop = 0
    this.releases = 0
    this.balance = true
    this.preview = true
    this.launch = true
    this.stagger = true
    this.spacing = true
    this.prepare = true
    this.side = 0
  }
  updateMotion(a) {
    const dx = a.x - this.previous.x,
      dz = a.z - this.previous.z
    const turn = yawAngle(a.yaw - this.previous.yaw)
    const expected = translated({ x: a.vx, z: a.vz }, a.yaw, ...impulse(a, a.age - 1, a.age))
    this.extraX = mix(this.extraX, dx - expected.x, 0.57)
    this.extraZ = mix(this.extraZ, dz - expected.z, 0.57)
    const speed = Math.hypot(dx, dz) * 120
    const relative = dx * Math.sin(a.yaw) + dz * Math.cos(a.yaw)
    this.flex = mix(
      this.flex,
      clamp(turn * 5.3 + (speed - 120 * Math.hypot(this.vx, this.vz)) * 0.31, -1, 1),
      0.16,
    )
    this.lean = mix(this.lean, clamp(relative * 44, -1, 1), 0.14)
    if (a.action === 'hurt' && a.age === 1) this.extraX = this.extraZ = 0
    this.turn = mix(this.turn, turn, 0.33)
    this.side = mix(
      this.side,
      (Math.abs(dx * Math.cos(a.yaw) - dz * Math.sin(a.yaw)) * 120) / Math.max(1, speed),
      0.38,
    )
    this.vx = mix(this.vx, dx, 0.39)
    this.vz = mix(this.vz, dz, 0.39)
    this.mode = mix(this.mode, clamp(speed / 2.54), 0.16)
    this.previous = { x: a.x, z: a.z, yaw: a.yaw }
    this.plants.length = 0
    return speed
  }
  destination(root, i, remaining, speed) {
    const lead = remaining + clamp(8.7 - speed, 3, 9)
    const future = this.preview
      ? forecast(root, this, lead)
      : { x: root.x + lead * this.vx, z: root.z + lead * this.vz, yaw: root.yaw }
    const w = Math.max(clamp((gap(future, root) * 120) / lead / 2.39), this.mode * 0.63)
    const localX = (future.x - root.x) * Math.cos(root.yaw) - (future.z - root.z) * Math.sin(root.yaw)
    const lateral = Math.abs(localX) / Math.max(0.08, gap(future, root))
    const side = this.stagger ? Math.max(lateral, this.side * 0.8) : 0
    const p = ankle(future, i, w, side)
    // Keep first contact in reach even when a fast dash is still accelerating.
    if (this.preview) {
      const at = forecast(root, this, remaining)
      const q = ankle(at, i, w, side)
      const delta = gap(p, q)
      const ratio = clamp(0.193 / Math.max(1e-9, delta))
      p.x = mix(q.x, p.x, ratio)
      p.z = mix(q.z, p.z, ratio)
    }
    return p
  }
  start(root, i, duration, speed) {
    const p = this.destination(root, i, duration, speed)
    const d = gap(p, this.feet[i])
    const h = 0.032 + 0.098 * clamp(d / 0.87)
    this.swings[i] = { ...transfer(i, p, duration, h), from: { ...this.feet[i] } }
    this.next = 1 - i
  }
  advance(root) {
    const actual = this.updateMotion(root)
    const soon = this.preview ? gap(forecast(root, this, 10), root) * 12 : actual
    const speed = Math.max(soon, 0.84 * actual, this.mode * 1.35)
    const duration = Math.round(clamp(24.3 - 3.42 * speed, 12, 25))
    const dash = this.launch && root.action === 'slip' && root.age < 25
    const active = this.swings[0] || this.swings[1]
    if (dash && root.age === 0) {
      const [x, z] = root.move
      this.lead = Math.abs(x) > 0.55 ? Number(x > 0) : Number(z < 0)
      const at = forecast(root, this, 9)
      const spread = this.feet.map((f, i) => gap(hipAt(at, root.frame.pose, i), f))
      const other = 1 - this.lead
      if (spread[other] > 0.5 && spread[other] > spread[this.lead] + 0.26) this.lead = other
      this.waitForPlant = 0
      // On entry, finish the trailing swing before taking the leading foot
      // off the floor. A long existing step may use part of the push-off.
      if (this.prepare) {
        const tail = this.swings[1 - this.lead]
        if (tail) {
          const left = tail.duration - tail.age
          const settle = Math.min(left, Math.max(6, Math.ceil(gap(tail.end, this.feet[tail.i]) / 0.081)))
          this.waitForPlant = Math.min(7, settle)
          tail.duration = tail.age + settle
        }
      }
    }
    if (dash) {
      const trail = 1 - this.lead
      if (root.age >= this.waitForPlant && root.age < 12 && !this.swings[this.lead])
        this.start(root, this.lead, Math.max(12, 20 - root.age), speed)
      const rear = gap(hipAt(forecast(root, this, 3), root.frame.pose, trail), this.feet[trail])
      if ((root.age >= 10 || (root.age >= 5 && rear > 0.491)) && !this.swings[trail])
        this.start(root, trail, Math.max(13, 30 - root.age), speed)
      if (root.age >= 12 && !active) this.start(root, this.lead, 16, speed)
    }
    if (!dash && !active) {
      const weights = this.feet.map((f, i) => {
        const t = this.destination(root, i, duration, speed)
        return gap(t, f) + 0.115 * Math.abs(yawAngle(t.yaw - f.yaw))
      })
      const w = Math.max(...weights)
      if (w > (speed > 0.6 ? 0.148 : 0.091)) {
        const i = weights[this.next] + 0.168 >= w ? this.next : 1 - this.next
        this.start(root, i, duration, speed)
      }
    } else if (active && (!dash || root.age > 14) && this.balance && !this.swings[1 - active.i]) {
      const i = 1 - active.i,
        foot = this.feet[i]
      const p = root.frame.pose
      const span = gap(hipAt(root, p, i), foot)
      const later = gap(hipAt(forecast(root, this, 3), p, i), foot)
      const remaining = active.duration - active.age
      const limit = Math.sqrt(Math.max(0.08, 0.809 ** 2 - (p[0] + this.drop - 0.124) ** 2))
      if (((later > Math.max(0.323, limit) && later > span) || span > limit + 0.045) && remaining > 1) {
        const braking = Math.max(5, Math.ceil(gap(active.end, this.feet[active.i]) / 0.074))
        active.duration = Math.min(active.duration, active.age + braking)
        if ((remaining <= braking && later > limit + 0.046) || span > limit + 0.024) {
          this.start(root, i, duration, speed)
          this.releases++
        }
      }
    }
    const moving = this.swings.map(Boolean)
    for (const step of this.swings) if (step) this.swing(root, step, speed)
    if (this.spacing) separate(this.feet, moving, this.swings)
  }
  swing(a, s, speed) {
    const i = s.i,
      p = this.feet[i],
      end = s.end
    // A hit can reverse the shove in the last part of a dodge. Its old
    // landing may now be on the far side of the body. Brake before planting.
    if (this.balance && a.action === 'hurt' && a.age === 1) {
      const left = Math.max(8, s.duration - s.age)
      const root = forecast(a, this, left + 2)
      const hip = hipAt(root, a.frame.pose, i)
      const reach = gap(end, hip)
      if (reach > 0.38) {
        end.x = mix(hip.x, end.x, 0.327 / reach)
        end.z = mix(hip.z, end.z, 0.327 / reach)
        s.duration = s.age + left
      }
    }
    const remaining = s.duration - s.age
    s.age++
    const u = (s.u += (1 - s.u) / remaining)
    if (u < 0.83) {
      const q = this.destination(a, i, remaining, speed)
      const t = 0.62 * (1 - smooth((u - 0.36) / 0.47))
      end.x = mix(end.x, q.x, t)
      end.z = mix(end.z, q.z, t)
      end.yaw += yawAngle(q.yaw - end.yaw) * t
    }
    ;[p.x, s.vx] = retarget(p.x, end.x, s.vx, remaining)
    ;[p.z, s.vz] = retarget(p.z, end.z, s.vz, remaining)
    ;[p.yaw, s.w] = retarget(p.yaw, p.yaw + yawAngle(end.yaw - p.yaw), s.w, remaining)
    const lift = Math.sin(u * pi) ** 1.5
    p.y = floorHeight + s.lift * lift
    p.roll = lift * (1 - 1.67 * u) * (0.105 + 1.44 * s.lift)
    this.wave = mix(this.wave, Math.cos((i + u) * pi), 0.36)
    if (remaining === 1) {
      this.feet[i] = end
      this.swings[i] = null
      this.plants.push({ i, end, from: s.from, age: s.age, lift: s.lift })
    }
  }
  pose(root, source, elapsed) {
    const p = source.slice()
    const w = this.mode,
      c = this.wave * w
    const pulse = Math.sin(elapsed * 0.034 + (root.npc ? 2.45 : 0))
    if (!root.action) {
      p[0] += pulse * 0.006 - w * (0.031 + 0.012 * this.wave * this.wave)
      p[1] += 0.107 * c
      p[2] += 0.025 * pulse - 0.109 * c
      p[3] += this.lean * 0.059
      p[4] += 0.038 * c
      p[5] += 0.015 * pulse
      p[8] += 0.026 * c
      p[9] += 0.016 * pulse + 0.059 * c - 0.021 * w
      p[10] += 0.035 * c
      p[12] += 0.051 * pulse + 0.069 * c
      p[14] += 0.034 * w
      p[15] += 0.044 * c - 0.018 * w
      p[16] -= 0.153 * c
    }
    let depth = 0
    for (let i = 0; i < 2; i++) {
      const a = this.feet[i],
        d = gap(hipAt(root, p, i), a)
      const rise = Math.sqrt(Math.max(0, 0.821 ** 2 - d * d))
      depth = Math.max(depth, p[0] - a.y - 0.02 - rise)
    }
    this.drop = mix(this.drop, Math.min(0.076, depth), depth > this.drop ? 0.54 : 0.25)
    const delta = -this.drop
    p[0] += delta
    p[9] += delta
    p[15] += delta
    const f = this.feet.map((q) => local(root, q))
    return { pose: p, feet: f, lockFloor: true, flex: this.flex + 0.062 * pulse }
  }
}
