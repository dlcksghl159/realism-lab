/** Rehearsal gait at 76e4261, frozen for the camera and planted foot comparisons. */
import { clamp, smooth, yawAngle, translated, gap } from '../../web/court/motion.js'
import { neutralFeet } from '../../web/court/rig.js'

const lerp = (a, b, t) => a + (b - a) * t
export const floorHeight = 0.104
function target(i, root, vx, vz, amount, lead) {
  const [x, , z, yaw] = neutralFeet[i]
  const p = translated(root, root.yaw, x * (1 - amount * 0.19), z * (1 - amount * 0.87))
  return {
    ...p,
    x: p.x + vx * lead,
    z: p.z + vz * lead,
    y: floorHeight,
    yaw: root.yaw + yaw * (1 - amount * 0.79),
    roll: 0,
  }
}
export function local(root, p) {
  const dx = p.x - root.x,
    dz = p.z - root.z
  const s = Math.sin(root.yaw),
    c = Math.cos(root.yaw)
  return [dx * c - dz * s, p.y, dx * s + dz * c, yawAngle(p.yaw - root.yaw), p.roll]
}

export class Walk {
  constructor(root) {
    this.feet = [0, 1].map((i) => target(i, root, 0, 0, 0, 0))
    this.previous = { x: root.x, z: root.z, yaw: root.yaw }
    this.step = null
    this.mode = 0
    this.vx = 0
    this.vz = 0
    this.flex = 0
    this.lean = 0
    this.phase = 0
    this.footfall = -1
    this.next = 0
  }
  advance(root) {
    const dx = root.x - this.previous.x,
      dz = root.z - this.previous.z
    const turn = yawAngle(root.yaw - this.previous.yaw)
    const speed = Math.hypot(dx, dz) * 120
    const ratio = Math.min(1, speed / 2.54)
    this.mode = lerp(this.mode, ratio, 0.17)
    const weight = this.mode
    const relative = dx * Math.sin(root.yaw) + dz * Math.cos(root.yaw)
    this.flex = lerp(
      this.flex,
      clamp(turn * 5.3 + (speed - 120 * Math.hypot(this.vx, this.vz)) * 0.31, -1, 1),
      0.16,
    )
    this.lean = lerp(this.lean, clamp(relative * 44, -1, 1), 0.14)
    this.vx = lerp(this.vx, dx, 0.31)
    this.vz = lerp(this.vz, dz, 0.31)
    this.previous = { x: root.x, z: root.z, yaw: root.yaw }
    this.footfall = -1
    const vx = this.vx,
      vz = this.vz
    const duration = Math.round(23 - clamp(speed * 0.147 + weight * 0.192) * 11)
    const goal = (i) => target(i, root, vx, vz, weight, duration * 0.87)
    if (!this.step) {
      const misses = this.feet.map((f, i) => {
        const t = goal(i)
        return gap(t, f) + 0.112 * Math.abs(yawAngle(t.yaw - f.yaw))
      })
      if (Math.max(...misses) > (weight > 0.08 ? 0.087 : 0.039)) {
        const i = misses[this.next] + 0.121 > misses[1 - this.next] ? this.next : 1 - this.next
        this.step = { i, age: 0, start: this.feet[i], duration, end: goal(i) }
      }
    }
    if (this.step) {
      const step = this.step
      const { i, start, end, duration } = step
      const u = ++step.age / duration
      if (u < 0.65) {
        const aim = target(i, root, vx, vz, weight, duration * (1.14 - u))
        end.x = lerp(end.x, aim.x, 0.35)
        end.z = lerp(end.z, aim.z, 0.35)
        end.yaw += yawAngle(aim.yaw - end.yaw) * 0.35
      }
      const amount = smooth(u),
        lift = Math.sin(Math.PI * u)
      this.feet[i] = {
        x: lerp(start.x, end.x, amount),
        z: lerp(start.z, end.z, amount),
        y: floorHeight + lift * (0.042 + 0.112 * weight),
        yaw: start.yaw + yawAngle(end.yaw - start.yaw) * amount,
        roll: lift * (1 - u * 1.63) * (0.11 + 0.34 * weight),
      }
      this.phase = Math.PI * (i + u)
      if (step.age >= duration) {
        this.feet[i] = end
        this.step = null
        this.next = 1 - i
        this.footfall = i
      }
    }
  }
  pose(root, source, elapsed) {
    const f = this.feet.map((q) => local(root, q))
    const p = source.slice()
    const free = root.action === '' || root.action === 'approach'
    const pulse = Math.sin(elapsed * 0.034 + (root.npc ? 2.45 : 0))
    const w = this.mode
    const swing = Math.cos(this.phase)
    p[0] -= w * (0.029 + 0.016 * swing * swing)
    if (free) {
      p[0] += pulse * 0.006
      p[1] += swing * w * 0.137
      p[2] += 0.025 * pulse - 0.167 * w * swing
      p[3] += this.lean * 0.087
      p[4] += Math.sin(this.phase) * 0.027 * w
      p[5] += 0.015 * pulse
      p[8] += 0.056 * w * swing
      p[9] += 0.016 * pulse + 0.076 * w * swing
      p[10] += 0.042 * w * swing
      p[12] += 0.051 * pulse + 0.069 * w * swing
      p[14] += 0.043 * w
      p[15] += 0.055 * w * swing
      p[16] -= 0.21 * w * swing
    }
    // Lower the pelvis within a budget. A long dash can still require a release.
    let low = p[0]
    for (let i = 0; i < 2; i++) {
      const hip = translated({ x: p[7], z: p[6] }, p[1], i === 0 ? -0.099 : 0.099, 0)
      const dx = hip.x - f[i][0],
        dz = hip.z - f[i][2]
      const rise = Math.sqrt(Math.max(0, 0.833 ** 2 - dx * dx - dz * dz))
      low = Math.min(low, f[i][1] + 0.02 + rise)
    }
    const change = Math.max(-0.108, low - p[0])
    p[0] += change
    p[9] += change
    p[15] += change
    return { pose: p, feet: f, flex: this.flex + 0.062 * pulse }
  }
}
