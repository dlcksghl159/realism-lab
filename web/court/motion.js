import { Quaternion, Vector3 } from 'three'
import { poses, mixPose } from './poses.js'
import { upper } from './rig.js'
const up = new Vector3(0, 1, 0)

export const clamp = (t, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, t))
export const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
export const yawAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a))
export const angleTo = (p, q) => Math.atan2(q.x - p.x, q.z - p.z)
export const gap = (p, q) => Math.hypot(q.x - p.x, q.z - p.z)
export const translated = (p, q, dx, dz) => ({
  x: p.x + Math.cos(q) * dx + Math.sin(q) * dz,
  z: p.z + Math.cos(q) * dz - Math.sin(q) * dx,
})

function channel(track, i, k) {
  const a = track[i - 1],
    p = track[i],
    b = track[i + 1]
  if (!a || !b) return 0
  const l = (p[1][k] - a[1][k]) / (p[0] - a[0])
  const r = (b[1][k] - p[1][k]) / (b[0] - p[0])
  return l * r <= 0 ? 0 : (2 * l * r) / (l + r)
}
// Shape-preserving cubic. Preserve the small keys around contact instead of
// easing to rest on every one of them.
export function sequence(list) {
  const track = list.map(([time, id]) => [time, typeof id === 'string' ? poses[id] : id])
  const tangents = track.map((item, k) => item[1].map((v, j) => channel(track, k, j)))
  return function read(t) {
    if (t <= 0) return track[0][1]
    for (let i = 1; i < track.length; i++) {
      if (t > track[i][0]) continue
      const d = track[i][0] - track[i - 1][0]
      const x = clamp((t - track[i - 1][0]) / d)
      const a = track[i - 1][1],
        b = track[i][1]
      const left = tangents[i - 1],
        right = tangents[i]
      const result = Array(a.length)
      const c = x * x * (3 - 2 * x)
      for (let k = 0; k < a.length; k++)
        result[k] = a[k] + (b[k] - a[k]) * c + d * x * (1 - x) * ((1 - x) * left[k] - x * right[k])
      return result
    }
    return track[track.length - 1][1]
  }
}

export const actions = {
  cross: {
    start: 80,
    peak: 89,
    end: 98,
    lock: 55,
    signal: 49,
    finish: 191,
    recover: 103,
    sample: sequence([
      [0, 'ready'],
      [16, 'poise'],
      [46, 'across'],
      [74, 'across'],
      [83, 'release'],
      [89, 'cut'],
      [96, 'through'],
      [111, 'low'],
      [141, 'low'],
      [191, 'ready'],
    ]),
  },
  high: {
    start: 113,
    peak: 127,
    end: 134,
    lock: 82,
    signal: 76,
    finish: 249,
    recover: 134,
    sample: sequence([
      [0, 'ready'],
      [26, 'gather'],
      [64, 'overhead'],
      [103, 'overhead'],
      [118, 'fall'],
      [127, 'cleave'],
      [136, 'down'],
      [187, 'down'],
      [249, 'ready'],
    ]),
  },
  slash: {
    start: 20,
    peak: 28,
    end: 34,
    lock: 19,
    finish: 72,
    sample: sequence([
      [0, 'ready'],
      [12, 'across'],
      [21, 'release'],
      [28, 'cut'],
      [34, 'through'],
      [46, 'low'],
      [72, 'ready'],
    ]),
  },
  counter: {
    start: 8,
    peak: 17,
    end: 24,
    lock: 10,
    finish: 58,
    sample: sequence([
      [0, 'shook'],
      [7, 'ready'],
      [17, 'lunge'],
      [21, 'lunge'],
      [29, 'cut'],
      [37, 'through'],
      [58, 'ready'],
    ]),
  },
  ward: {
    start: 6,
    end: 49,
    finish: 74,
    sample: sequence([
      [0, 'ready'],
      [7, 'ward'],
      [49, 'ward'],
      [74, 'ready'],
    ]),
  },
  answer: {
    finish: 44,
    sample: sequence([
      [0, 'ward'],
      [7, 'shook'],
      [15, 'shook'],
      [44, 'ready'],
    ]),
  },
  slip: {
    finish: 40,
    sample: sequence([
      [0, 'ready'],
      [11, 'slip'],
      [23, 'slip'],
      [40, 'ready'],
    ]),
  },
  open: {
    finish: 102,
    sample: sequence([
      [0, 'release'],
      [15, 'open'],
      [45, 'open'],
      [102, 'ready'],
    ]),
  },
  hurt: {
    finish: 95,
    sample: sequence([
      [0, 'ready'],
      [11, 'hurt'],
      [33, 'hurt'],
      [95, 'ready'],
    ]),
  },
  recoil: {
    finish: 47,
    sample: sequence([
      [0, 'cut'],
      [9, 'shook'],
      [47, 'ready'],
    ]),
  },
  salute: {
    finish: 160,
    sample: sequence([
      [0, 'ready'],
      [58, 'salute'],
      [129, 'salute'],
      [160, 'ready'],
    ]),
  },
  bow: {
    finish: 152,
    sample: sequence([
      [0, 'ready'],
      [52, 'bow'],
      [152, 'bow'],
    ]),
  },
}
export function pointAt(root, pose) {
  const h = upper(pose)
  const q = new Quaternion().setFromAxisAngle(up, root.yaw)
  const p = h.grip.applyQuaternion(q).add(new Vector3(root.x, 0, root.z))
  return { p, q: q.multiply(h.hand) }
}
// A successful training touch meets resistance. Keep attack age and
// recovery rules, but take the hand off the struck surface before resetting.
export function checkStroke(f, move, age, normal, firm) {
  const touch = f.frame.pose
  const held = actions[move].sample(Math.max(0, age - 3))
  const first = mixPose(touch, held, 0.138)
  if (normal) {
    const c = Math.cos(f.frame.yaw),
      s = Math.sin(f.frame.yaw)
    first[8] += 0.054 * (normal[0] * c - normal[2] * s)
    first[9] += 0.054 * normal[1]
    first[10] += 0.054 * (normal[0] * s + normal[2] * c)
  }
  first[10] -= firm && move === 'counter' ? 0.057 : 0.025
  const second = mixPose(touch, held, 0.62)
  second[9] += 0.043
  second[10] -= 0.091
  second[12] += 0.13
  const back = mixPose(second, move === 'high' ? 'gather' : 'ready', 0.416)
  back[10] -= 0.041
  const length = Math.min(58, actions[f.action].finish - f.age)
  const destination = actions[f.action].sample(f.age + length)
  f.returning = {
    at: f.age,
    length,
    sample: sequence([
      [0, touch],
      [2, first],
      [9, second],
      [19, back],
      [length, destination],
    ]),
  }
}
export function poseAt(fighter, tick) {
  const back = fighter.returning
  if (back && tick >= back.at && tick < back.at + back.length) return back.sample(tick - back.at)
  const p = actions[fighter.action]?.sample(tick)
  if (!p) return poses.ready
  const length = fighter.blend
  if (!length || tick >= length) return p
  return mixPose(fighter.from, p, smooth(tick / length))
}
