/** A reproducible shot. The fragment never contains an image, visit history or other user data. */
import flights from '../../studies/presets/sky.json' with { type: 'json' }
import { shoot, firstTick, lastTick, camera, project, pick, manualTurn, fits } from './rig.mjs'
import { coastline } from './hills.mjs'

export const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
export const initial = () => ({
  flight: 0,
  word: '1100',
  edit: 'blend',
  roof: false,
  delay: 21,
  yaw: 0,
  pitch: 0,
  tick: 21,
  guides: true,
})
export const underCover = () => ({ ...initial(), flight: 1, word: '1001', roof: true })
export function restore(hash, languages) {
  const [id, f, b, edit, r, d, x, y, t, g] = hash.replace(/^#/, '').split('/')
  const lang = languages.includes(id) ? id : 'en'
  const defaults = initial()
  const integer = (value, lo, hi, other = 0) =>
    /^-?[0-9]{1,4}$/.test(value) && +value >= lo && +value <= hi ? Number(value) : other
  const delay = ['12', '21', '30'].includes(d) ? Number(d) : defaults.delay
  return {
    lang,
    settings: {
      flight: integer(f, 0, 2),
      word: /^[01]{4}$/.test(b) ? b : defaults.word,
      edit: edit === 'reserve' || edit === 'manual' ? edit : 'blend',
      roof: r === '1',
      delay,
      yaw: edit === 'manual' ? integer(x, -380, 420) / 10 : 0,
      pitch: edit === 'manual' ? integer(y, -320, 320) / 10 : 0,
      tick: integer(t, firstTick, lastTick, delay),
      guides: g !== '0',
    },
  }
}

export function share(lang, settings) {
  const { flight, word, edit, roof, delay, yaw, pitch, tick, guides } = settings
  return (
    '#' +
    [
      lang,
      flight,
      word,
      edit,
      +roof,
      delay,
      Math.round(yaw * 10),
      Math.round(pitch * 10),
      tick,
      +guides,
    ].join('/')
  )
}

// Hand-held shots never hand steering back to the tracker. The path arrives at the
// selected bearing at the end of the same initial pan. From there on the tram moves
// under a fixed orientation. This separate mode is outside the two-camera study.
function manual(scene, word, yaw, pitch, delay) {
  const raw = shoot(scene, word, 'blend', { shutter: delay, mark: false })
  const atZero = raw.frames[-firstTick]
  const markView = camera(atZero.view.eye, yaw, pitch)
  const target = pick(markView, atZero.points, word[1] === '1')
  let lost = 0
  const frames = raw.frames.map((f) => {
    const a = manualTurn(f.tick)
    const u = 1 + a / 60
    const view = camera(f.view.eye, a + yaw * u, pitch * u)
    const projected = f.points.map((p) => project(view, p))
    const visible = projected.slice(0, 3).filter((p) => fits(p)).length
    const tagged = f.tick >= 0 && f.tick <= delay
    if (tagged && !visible) lost++
    return {
      ...f,
      held: true,
      view,
      projected,
      visible,
      live: tagged && target >= 0,
      target: f.tick < 0 ? -1 : target,
    }
  })
  const photo = frames[delay - firstTick]
  const p = photo.projected[target]
  return {
    frames,
    photo,
    shutter: delay,
    releaseTick: null,
    gate: 1 / 3,
    result: {
      target,
      hit: fits(p, 1 / 3),
      sx: p?.x ?? null,
      sy: p?.y ?? null,
      lost,
      yaw,
      pitch,
      endYaw: yaw,
      endPitch: pitch,
      first: 0,
      reversed: false,
    },
  }
}

export function solve(settings) {
  const { flight, word, edit, delay, yaw, pitch } = settings
  const trace =
    edit === 'manual'
      ? manual(flights[flight], word, yaw, pitch, delay)
      : shoot(flights[flight], word, edit, { shutter: delay })
  const at = (tick) => trace.frames[tick - firstTick]
  const absent = trace.frames.filter((f) => f.tick >= 0 && f.tick <= delay).map((f) => !f.visible)
  return { ...trace, at, absent }
}

// Only the line to the printed center counts here. Do not infer the visible area.
// Use a conservative box around the short time window and drop decorative geometry
// outside the sight lines. Positions come from the moving scene at the actual exposure.
const boxes = new Map()
function faces(long) {
  if (boxes.has(long)) return boxes.get(long)
  const v = coastline(long),
    tri = []
  for (let j = 0; j < v.length; j += 18) {
    const a = v[j],
      b = v[j + 1],
      c = v[j + 2],
      d = v[j + 6],
      e = v[j + 7],
      f = v[j + 8],
      g = v[j + 12],
      h = v[j + 13],
      i = v[j + 14]
    if (
      Math.min(a, d, g) > 10 ||
      Math.max(a, d, g) < -12 ||
      Math.min(b, e, h) > 11 ||
      Math.max(b, e, h) < 1 ||
      Math.min(c, f, i) > 26 ||
      Math.max(c, f, i) < 0
    )
      continue
    tri.push([a, b, c, d - a, e - b, f - c, g - a, h - b, i - c])
  }
  boxes.set(long, tri)
  return tri
}
export function occluded(eye, p, long) {
  if (!p) return false
  if ([eye, p].some(([x, y, z]) => x < -12 || x > 10 || y < 1 || y > 11 || z < 0 || z > 26))
    throw RangeError('Exposure out of range')
  const x = p[0] - eye[0],
    y = p[1] - eye[1],
    z = p[2] - eye[2]
  for (const [a, b, c, d, e, f, g, h, i] of faces(long)) {
    const mx = y * i - z * h,
      my = z * g - x * i,
      mz = x * h - y * g
    const det = d * mx + e * my + f * mz
    if (det === 0) continue
    const ax = eye[0] - a,
      ay = eye[1] - b,
      az = eye[2] - c
    const u = (ax * mx + ay * my + az * mz) / det
    if (u < 0 || u > 1) continue
    const qx = ay * f - az * e,
      qy = az * d - ax * f,
      qz = ax * e - ay * d
    const v = (qx * x + qy * y + qz * z) / det
    if (v < 0 || u + v > 1) continue
    const t = (qx * g + qy * h + qz * i) / det
    if (t > 0 && t < 1) return true
  }
  return false
}
export function photoStatus(trace, long) {
  const { result, photo } = trace
  const { target, hit, sx, sy } = result
  if (target < 0) return 'empty'
  if (sx === null || sy === null || sx < 0 || sx > 1 || sy < 0 || sy > 1) return 'offscreen'
  if (occluded(photo.view.eye, photo.points[target], long)) return 'hiddenCenter'
  return hit ? 'center' : 'miss'
}
