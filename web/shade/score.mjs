/** The folded height and screen reveal have different controls. Time is in seconds. */
import { bands, pitch, rad, top } from './profile.mjs'
export const rate = 24
export const cuts = [0, 84, 168, 306, 364, 480]
export const count = cuts[cuts.length - 1]
export const duration = count / rate

const sat = (x) => Math.min(1, Math.max(0, x))
const mix = (x, y, u) => x + (y - x) * u
function eased(s) {
  const x = sat(s)
  return x * x * x * (10 + x * (-15 + 6 * x))
}
export function pose(seconds) {
  if (!Number.isFinite(seconds)) throw RangeError('Enter a finite time')
  const t = sat(seconds / duration) * duration
  const ease = (a, b) => eased((t - a) / (b - a))
  // Hinge angles, independent of the camera cut.
  const fold =
    29 -
    19 * ease(3.73, 6.76) +
    48 * ease(7.71, 11.56) -
    39 * ease(13.05, 17.91) +
    10 * ease(17.88, 19.93)
  const turn =
    -14 + 11 * ease(0.5, 5.8) - 4 * ease(5.84, 8.2) + 23 * ease(7.83, 13.4) - 30 * ease(13.62, 19.1)
  const lift = top - bands * pitch * Math.cos(rad(fold))
  const center = (top + lift) * 0.5
  const glow = ease(0.33, 2.52)
  const lamp = (0.008 + 0.792 * glow) * (1 - 0.19 * ease(8, 11) + 0.19 * ease(13.2, 17))
  return { time: t, fold, turn, center, bottom: lift, lamp }
}

export function photograph(frame) {
  if (!Number.isInteger(frame) || frame < 0 || frame >= count) throw RangeError('Invalid frame index')
  const t = (frame + 0.5) / rate
  const item = pose(t)
  const shot = cuts.findLastIndex((v) => frame >= v)
  const s = (t * rate - cuts[shot]) / (cuts[shot + 1] - cuts[shot])
  const q = 0.56 * s + 0.44 * eased(s)
  const v = (a, b) => a.map((x, i) => mix(x, b[i], q))
  const x = item.center
  const edge = item.bottom
  const bloom = x + (top - edge) * 0.115
  // Blender X, Y, Z in mm. Y looks into the room. Focus points sit on the near side of the paper.
  const flower = rad(item.turn - 16.34)
  const bud = rad(item.turn + 29.7)
  const near = (a, z, r = 98) => [r * Math.sin(a), -r * Math.cos(a), z]
  const onFlower = near(flower, bloom)
  const onBud = near(bud, x + (top - edge) * 0.29)
  let eye, look, lens, fstop, focus
  if (shot === 0) {
    eye = v([-411, -1340, 19], [-254, -1200, -32])
    look = v([-120, 0, -8], [-67, 0, -14])
    focus = onFlower
    lens = 55
    fstop = 2.5
  } else if (shot === 1) {
    eye = v([-312, -502, 131], [-143, -510, 67])
    look = v([24, -70, bloom + 46], [-38, -89, bloom - 5])
    focus = v(onBud, onFlower)
    // Follow a curved surface as focus travels across it.
    focus[1] = -Math.sqrt(97 ** 2 - focus[0] ** 2)
    fstop = 6.5
    lens = 72
  } else if (shot === 2) {
    eye = v([129, -1223, -85], [379, -964, -68])
    look = v([61, 0, -15], [58, 0, 47])
    focus = near(rad(item.turn), x)
    fstop = 3.45
    lens = 52
  } else if (shot === 3) {
    eye = v([291, -482, 121], [174, -506, 183])
    look = v([28, -57, 99], [36, -40, 106])
    focus = onBud
    lens = 78
    fstop = 6.4
  } else {
    eye = v([-25, -1063, -54], [-327, -1250, -29])
    look = v([-15, 0, x - 21], [-75, 0, -18])
    focus = onFlower
    fstop = 2.56
    lens = mix(52, 56, q)
  }
  return { ...item, frame, shot, eye, look, focus, lens, fstop }
}
