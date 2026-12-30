import { nearest, clamp } from '../../../web/glass/motion.mjs'
export const fps = 30,
  frames = 26 * fps
export const attempts = [37, 38].map((ticks) => ({
  ticks,
  press: -ticks / 60,
  ...nearest(-ticks / 60),
}))
export const cuts = [0, 60, 126, 207, 276, 372, 510, 594, 672, 780]
export const names = [
  'tread',
  'load',
  'order',
  'edge',
  'overhead',
  'comparison',
  'again',
  'through',
  'arrival',
]
const mix = (a, b, t) => a + (b - a) * t
export const ease = (t) => t * t * (3 - 2 * t)
export function pose(frame) {
  const i = cuts.findIndex((n) => n > frame) - 1
  if (i < 0) throw RangeError(frame)
  const lo = cuts[i],
    hi = cuts[i + 1],
    u = (frame - lo) / (hi - lo)
  const m = (a, b) => mix(a, b, u)
  const state = { i, lo, hi, name: names[i], u, frame, press: attempts[Number(i >= 6)].press }
  function lens(t, eye, aim, fov, radius, shutter = 0.42, focus) {
    return { ...state, t, eye, aim, fov, radius, shutter, focus }
  }
  // Camera positions use the renderer's coordinates. Travel is toward -Z.
  switch (i) {
    case 0: {
      const t = m(-2.5, -1.95)
      return lens(
        t,
        [m(1.133, 1.027), m(0.146, 0.195), -t + m(0.381, 0.81)],
        [0.315, m(0.172, 0.215), -t + 0.189],
        56,
        0.0043,
        0.56,
      )
    }
    case 1: {
      const t = m(-1.95, -1.46)
      return lens(
        t,
        [m(-0.72, -0.41), m(1.33, 1.26), -t + m(0.54, 0.685)],
        [m(-0.184, -0.024), 1.038, -t + 0.012],
        47,
        0.006,
        0.44,
      )
    }
    case 2: {
      const t = m(-1.46, -0.38)
      return lens(
        t,
        [m(0.245, 0.034), m(1.59, 1.5), -t + m(2.58, 2.33)],
        [0, m(0.745, 0.678), -t - 0.02],
        m(69, 64),
        0.003,
      )
    }
    case 3: {
      const t = m(-0.38, -0.134)
      return lens(
        t,
        [m(-0.28, -0.39), m(1.48, 1.534), m(0.407, 0.25)],
        [m(-0.515, -0.56), 1.024, m(0.095, 0.016)],
        47,
        0.0031,
      )
    }
    case 4:
      return { ...state, t: mix(-0.91, attempts[0].at, ease(Math.min(1, u * 1.32))) }
    case 5:
      return state
    case 6:
      return { ...state, t: m(-0.92, 0.138) }
    case 7: {
      const t = m(0.138, 1.38)
      return lens(
        t,
        [m(-0.156, 0.02), m(1.25, 1.503), -t + m(1.861, 2.36)],
        [0, m(0.606, 0.653), -t],
        m(72, 63),
        0.0029,
      )
    }
    case 8: {
      const t = m(1.38, 3)
      return lens(
        t,
        [m(0.06, 0.631), m(1.56, 2.211), -t + m(2.231, 2.546)],
        [m(-0.02, -0.926), m(0.652, 0.758), -t - 0.18],
        m(76, 74),
        0.003,
      )
    }
  }
}

// Center a finite exposure in the frame. Never borrow across an edit.
export function at(f, i, samples) {
  const p = pose(f + 0.5)
  const q = (i + 0.5) / samples
  const time = clamp(f + 0.5 + (q - 0.5) * p.shutter, p.lo, p.hi - 1e-9)
  const s = pose(time)
  // Pair intervals from opposite halves of the shutter with alternating
  // radii on the disk. Keep the pattern stable on stationary surfaces.
  const k = i % 2 === 0 ? i / 2 : samples - 1 - (i - 1) / 2
  const r = samples === 1 ? 0 : s.radius * Math.sqrt((k + 0.5) / samples)
  const a = k * 2.399963229728653
  return { ...s, i, samples, dx: r * Math.cos(a), dy: r * Math.sin(a) }
}
