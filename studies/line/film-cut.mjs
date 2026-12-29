/** Timings are in final frames at 60 Hz. Distances are model millimetres. */
import { consist } from '../../web/line/tour.mjs'
import { S } from '../../web/line/rail.mjs'
import { soften } from '../../web/line/drive.mjs'
export const fps = 60
export const timeline = [
  ['crossing', 210, 40],
  ['crank', 166, 48],
  ['cargo', 146, 52],
  ['fork', 181, 36],
  ['game', 540],
  ['contact', 259, 40, 'Contact shadows'],
  ['shade', 252, 56, 'Sun shadows'],
  ['current', 266, 48, 'Water reflections'],
  ['room', 270, 64, 'Workshop light'],
  ['mill', 171, 48],
  ['station', 189, 44],
  ['valley', 222, 44],
  ['title', 288, 56],
]
export const edits = timeline.map(([name, frames, samples, caption], i) => ({
  name,
  frames,
  samples,
  caption,
  start: timeline.slice(0, i).reduce((n, k) => n + k[1], 0),
}))
export const duration = edits.at(-1).start + edits.at(-1).frames
export function hold(f, n) {
  const a = f / n
  // Stop smoothly through the wipe. Both passes get an identical shutter.
  const before = (v) =>
    v < 0.19 ? v : v < 0.27 ? 0.19 + 0.08 * ((v - 0.19) / 0.08 - 0.5 * ((v - 0.19) / 0.08) ** 2) : 0.23
  return n * (a < 0.5 ? 0.27 + before(a) : 0.73 - before(1 - a))
}
export function change(f, n) {
  const sweep = soften((f / n - 0.256) / 0.462)
  return sweep * 1.117 - 0.058
}
export function lens(edit, f, on = true) {
  const { frames, name, start, caption } = edit
  if (caption) f = hold(f, frames)
  const u = f / frames,
    r = soften(u),
    t = f / fps
  let lane = 0,
    load = 'af',
    x
  let at,
    az,
    el,
    width,
    aperture,
    focus = 0,
    fov = 21
  const time = (start + f) / fps + 1.13
  const params = { time, density: 0.886, exposure: 1.075, steam: 0.96, sun: [-0.881, 1.03, -0.311] }
  switch (name) {
    case 'crossing':
      x = (time) => -273 - time * 30.89
      at = [x(t) + 32 - 13 * r, 27 - 3 * r, -3]
      az = -0.902 + 0.149 * r
      el = 0.408 - 0.071 * u
      width = 203 - 30 * r
      fov = 23
      aperture = 1.852
      focus = 4
      break
    case 'crank':
      lane = 1
      x = (time) => 208 - 78.6 * time
      at = [x(t) + 9 - 15 * u, 12.6, 14 + 2 * r]
      az = 0.234 - 0.487 * u
      el = 0.125 - 0.029 * r
      width = 96 - 7 * r
      fov = 32
      aperture = 0.93
      focus = -1.1
      break
    case 'cargo':
      x = (time) => -361 - 30 * time
      at = [x(t) + 76 + 14 * u, 25 + 7 * u, -2]
      az = -0.972 + 0.317 * u
      el = 0.343 + 0.12 * r
      width = 85 - 4 * u
      aperture = 1.28
      focus = 3 - 7 * r
      break
    case 'fork': {
      x = (time) => -23 - time * 94
      const [a, b] = S(0).point(x(t) + 59)
      at = [a, 19, b]
      az = -0.361 + 0.393 * r
      el = 1.053 - 0.224 * r
      width = 356 + 51 * r
      aperture = 3.344
      break
    }
    case 'contact':
      lane = 1
      x = (time) => 244 - 46 * time
      at = [x(t) + 4, 5.3, 9]
      az = -0.27 + 0.44 * u
      el = 0.312 + 0.081 * u
      width = 101 - 8 * r
      fov = 35
      aperture = 0.652
      params.contact = +on
      break
    case 'shade':
      lane = 0
      x = (time) => 222 - 27.25 * time
      at = [233 - 22 * u, 22.3, 215]
      az = 0.503 - 0.351 * r
      el = 0.465 - 0.13 * u
      width = 163 - 26 * r
      aperture = 1.336
      params.shadow = +on
      break
    case 'current':
      x = (time) => -294 - time * 34.1
      at = [-358, -17, 9]
      az = 0.048 + 0.081 * r
      el = 0.289 - 0.036 * r
      fov = 20
      width = 219 - 24 * r
      aperture = 0.49
      params.mirror = +on
      break
    case 'room':
      lane = 2
      x = (time) => 64 - time * 10.2
      at = [x(t) - 16, 32, 77]
      az = -0.837 + 0.538 * u
      el = 0.206 - 0.11 * r
      fov = 25
      width = 164 - 21 * r
      aperture = 0.721
      params.environment = +on
      break
    case 'mill':
      x = (time) => 176
      at = [-369 + 28 * r, 9 + 24 * r, -144 - 9 * u]
      az = -0.508 + 0.212 * r
      el = 0.298 + 0.116 * u
      fov = 26
      width = 117 + 99 * r
      aperture = 1.448
      load = ''
      break
    case 'station':
      x = (time) => 301 - time * 42
      at = [x(t) + 14, 25, -133]
      az = -0.434 + 0.594 * u
      el = 0.277 - 0.108 * u
      width = 214 - 29 * r
      aperture = 1.82
      break
    case 'valley':
      x = (time) => 169 - time * 147
      at = [79 - 80 * r, 1, 0]
      az = 0.194 - 0.273 * r
      el = 0.628 + 0.265 * r
      width = 642 + 738 * r
      fov = 24
      aperture = 7.138
      break
    case 'title':
      x = (time) => -341 - 39 * soften(time / 3.89)
      at = [x(t) - 26, 23.8, -20]
      az = -0.887 + 0.179 * r
      el = 0.37 + 0.015 * u
      width = 213 - 14 * r
      fov = 22.6
      aperture = 2.012
      params.steam = 1.113
      break
    default:
      throw Error(name)
  }
  const distance = width / ((16 / 9) * 2 * Math.tan((fov * Math.PI) / 360))
  params.frame = { at, az, el, width, fov, depth: distance + focus }
  const sample = (s) => {
    const shot = consist(lane, x(s), load)
    shot.v = (x(s + 0.0001) - x(s - 0.0001)) * 5000
    shot.speed = Math.abs(shot.v)
    return shot
  }
  params.shot = sample(t)
  params.history = (age) => sample(t - age)
  params.aperture = aperture
  return params
}
