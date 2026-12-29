import { mix, sample, smooth, clamp, TAU, rad } from './form.mjs'

export const LOOP = 11.2
export const RELEASE = 7.55
export const TOUCH = 2.19
export const WATER = -195
export const BEAT = 16
export const wrap = (t, length = LOOP) => (t >= 0 ? t % length : ((t % length) + length) % length)

// Seconds from release, body center in mm, body inclination, bill pitch,
// roll, spread. Head and body do not have the same angle during a flare.
const waypoints = [
  [0, -32 * Math.sin(14 * rad), 32 * Math.cos(14 * rad), 0, 14, 19, 0, 0.29],
  [0.032, -27, 45, 4, 35, 11, 1, 0.78],
  [0.082, -105, 34, 23, 82, 24, 3, 1],
  [0.125, -180, -31, 51, 116, 49, 1, 0.27],
  [0.166, -242, -110, 76, 129, 58, 0, 0.014],
  [0.215, -312, -203, 90, 127, 51, 1, 0],
  [0.261, -386, -261, 80, 98, 26, 0, 0],
  [0.303, -428, -269, 72, 65, -9, -2, 0],
  [0.35, -499, -205, 40, 28, -46, -8, 0.03],
  [0.418, -554, -95, -2, 19, -49, -17, 0.83],
  [0.488, -596, 27, -99, 36, -34, -26, 1],
  [0.64, -594, 113, -362, 59, -7, -39, 0.95],
  [0.818, -385, 146, -662, 65, -1, -34, 0.98],
  [1.03, 42, 115, -747, 73, 6, -20, 1],
  [1.21, 430, 127, -693, 63, -5, -32, 1],
  [1.41, 676, 151, -372, 67, -2, -42, 0.94],
  [1.6, 650, 190, 0, 65, -7, -39, 0.99],
  [1.78, 424, 207, 103, 71, 7, -22, 1],
  [1.93, 216, 138, 74, 70, 14, -4, 1],
  [2.04, 95, 77, 36, 53, 6, 4, 1],
  [2.095, 55, 54, 18, 36, -7, 5, 0.99],
  [2.141, 19, 45, 3, 19, -8, 2, 1],
  [TOUCH, 0, 32, 0, 0, -3, 0, 0.84],
]

const blink = (t) => 1 - smooth(0.008, 0.056, Math.abs(t))
const scan = [
  [0, 8, 0, 4.6],
  [0.56, 7.6, 0.4, 4.8],
  [0.74, 31, 3, 5.1],
  [1.6, 30.5, 3.4, 5.42],
  [1.8, 22, -9, 4.9],
  [2.42, 23, -8, 4.75],
  [2.6, 5, -1.5, 5],
  [3.12, 5.5, -1, 5.03],
  [3.29, -19, 18, 7.6],
  [4.18, -18, 20, 9.4],
  [4.45, -7, 25, 10.8],
  [4.91, 6, 4, 6.2],
  [5.16, 6.4, 4, 5.8],
  [5.4, 39, 1, 5.2],
  [6.02, 38.8, 1.65, 5.7],
  [6.17, 17, 16, 9],
  [6.41, 16.6, 16.9, 9.3],
  [6.54, 12, 22, 11.3],
  [7.3, 11, 24, 13.1],
  [RELEASE, 10, 19, 14],
]

function approach(t) {
  const [x, y, z, tilt, pitch, bank, extent] = sample(waypoints, t)
  const [x1, , z1] = sample(waypoints, t + 0.001),
    [x0, , z0] = sample(waypoints, t - 0.001)
  const heading = Math.atan2(z1 - z0, x0 - x1) / rad
  const turn = smooth(0, 0.065, t) * (1 - smooth(2.111, TOUCH, t))
  const yaw = heading * turn
  const spread = clamp(extent)
  const pulse = BEAT * (t - TOUCH) + 0.105
  const sway =
    Math.sin(pulse * TAU - 1.3) * 1.55 * spread * smooth(0.018, 0.1, t) * (1 - smooth(2.11, TOUCH, t))
  const flare = smooth(1.89, 2.14, t)
  return {
    x,
    y: y + sway + 4.25 * (1 - smooth(0, 0.055, t) + smooth(2.084, TOUCH, t)),
    z,
    tilt,
    pitch,
    bank,
    yaw,
    turn: mix(10, 0, smooth(0, 0.06, t)),
    pulse,
    spread,
    flare,
    fan: 0.17 * spread + 0.8 * flare,
    flick: 1.55 * spread + 3.4 * flare,
    release: smooth(0, 0.012, t) * (1 - smooth(2.178, TOUCH, t)),
    tuck: smooth(0.036, 0.091, t) * (1 - smooth(2.049, 2.145, t)),
    lift: smooth(0.019, 0.046, t) * (1 - smooth(2.144, 2.171, t)),
    blink: Math.max(blink(t - 0.22), smooth(0.13, 0.185, t) * (1 - smooth(0.342, 0.383, t))),
    action:
      t < 0.162 ? 'launch' : t < 0.368 ? 'dive' : t < 0.56 ? 'rise' : t < 2.0 ? 'flight' : 'landing',
  }
}
export function behavior(seconds) {
  const clock = wrap(seconds),
    t = clock - RELEASE
  const rest = t - TOUCH
  if (t > 0 && rest < 0) return { ...approach(t), clock, t, grounded: false }
  const spring = smooth(-0.15, -0.015, t) * (1 - smooth(-0.03, 0, t))
  const bow = smooth(-0.1, 0, t)
  const returning = rest >= 0
  let [turn, pitch, tilt] = sample(scan, clock)
  let sink = -1.42 * spring,
    spread = 0.29 * bow,
    fan = 0.17 * spread,
    flare = 0,
    flick = 1.55 * spread
  const pulse = BEAT * (t - TOUCH) + 0.105
  if (returning) {
    const settle = smooth(0.04, LOOP - RELEASE - TOUCH, rest)
    const { sin, exp } = Math
    const rebound = sin(32 * rest) * exp(-11 * rest)
    turn = 8 * settle + 14 * smooth(0.23, 0.36, rest) * (1 - smooth(0.83, 1.22, rest))
    pitch = -3 * (1 - settle) + rebound * 7
    tilt = 4.6 * settle + rebound * 6.8
    sink = -1.12 * rebound
    spread = 0.84 * (1 - smooth(0.005, 0.162, rest))
    flare = 1 - smooth(0, 0.211, rest)
    fan = (0.84 * 0.17 + 0.8) * (1 - smooth(0.041, 0.38, rest))
    flick = (1.55 * 0.84 + 3.4) * (1 - smooth(0, 0.42, rest)) + 7 * sin(29 * rest) * exp(-6 * rest)
  }
  const breath =
    Math.sin((clock / LOOP) * TAU * 19) *
    (returning ? smooth(0.24, 0.54, rest) : 1 - smooth(6.88, RELEASE, clock))
  const nod = Math.sin((clock / LOOP) * TAU * 6)
  tilt += 0.21 * breath
  pitch += 0.31 * breath
  flick += 1.43 * nod * (returning ? smooth(0.2, 0.95, rest) : 1 - smooth(6.2, RELEASE, clock))
  const eye = Math.max(
    blink(clock - 1.74),
    blink(clock - 3.27),
    blink(clock - 5.22),
    blink(clock - 9.97),
  )
  return {
    clock,
    t,
    grounded: true,
    x: -32 * Math.sin(tilt * rad),
    y: 32 * Math.cos(tilt * rad) + 4.25 + sink + 0.194 * breath,
    z: 0,
    tilt,
    pitch,
    bank: 0,
    yaw: 0,
    turn,
    pulse,
    spread,
    fan,
    flick,
    release: 0,
    tuck: 0,
    lift: 0,
    blink: eye,
    flare,
    action: returning && rest < 0.62 ? 'landing' : !returning && t > -0.71 ? 'ready' : 'watch',
  }
}
