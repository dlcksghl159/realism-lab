import { V, smooth, mix } from './form.mjs'

// Local frame of the intact bark under the feet. Coordinates are in mm.
// s grows toward the near bank. Negative angles curl toward the bill.
const sweep = 0.808
const a = Math.cos(sweep),
  b = Math.sin(sweep)
const radius = 7.2
export function central(s, x = 0, y = 0) {
  return V(-s * b + x * a, y - radius, s * a + x * b)
}
export function surface(s, t, lift = 0) {
  const r = radius + lift
  return central(s, r * Math.sin(t), r * Math.cos(t))
}
export function clearance({ x, y, z }) {
  return Math.hypot(x * a + z * b, y + radius) - radius
}

// The geometric relief fades out under the toes. The fragment material
// continues to give that patch the same pore and grain pattern.
export function bark(s, t) {
  const d = Math.max(0, Math.abs(s) - 12.5),
    e = smooth(0, 33, d)
  const u = s < 0 ? -d : d
  const R = radius + d * (u < 0 ? 0.047 : 0.033)
  const knot = Math.exp(-Math.pow((s - 68) / 10.5, 2)) + 1.3 * Math.exp(-Math.pow((s + 85) / 15, 2))
  const twist = 0.072 * Math.sin(s * 0.048) + 0.12 * Math.sin(s * 0.021)
  const q = t + twist
  const relief =
    0.36 * Math.sin(q * 5 + s * 0.12) +
    0.24 * Math.sin(q * 9 - s * 0.044) +
    0.158 * Math.sin(q * 23 + s * 0.085) +
    0.14 * Math.sin(q * 38 - s * 0.14) +
    0.15 * Math.sin(s * 0.55 + t * 7)
  const r = R - 10.2*smooth(138,254,s) + (0.47 * Math.sin(t * 2 + s * 0.08) + 1.5 * knot + relief) * e
  const x = e * (0.037 * u + 3.6 * Math.sin(u * 0.045) + 1.52 * Math.sin(u * 0.096))
  const y = axialHeight(s)
  return central(s, x + r * Math.sin(t), y + r * Math.cos(t))
}

export function axialHeight(s) {
  const d = Math.max(0, Math.abs(s) - 12.5),
    e = smooth(0, 33, d)
  const u = s < 0 ? -d : d
  const fall = s < 0 ? 15.4 * smooth(0, 22, d) + 228*smooth(148,534,d) : 27.4 * smooth(8, 92, d)
  return e * (-0.103 * d + 5.2 * Math.sin(u * 0.038) + 0.6 * Math.sin(s * 0.15)) - fall
}
export function uncurl(p, alpha) {
  const x = p.x * a + p.z * b,
    dy = p.y + radius
  const theta = Math.atan2(x, dy),
    q = theta * (1 - 0.25 * alpha)
  const r = Math.hypot(x, dy) + alpha * (2.3 + 3.1 * Math.min(1, theta * theta))
  const offset = r * Math.sin(q) - x
  p.x += offset * a
  p.z += offset * b
  p.y = r * Math.cos(q) - radius + 5 * alpha * Math.abs(theta)
  return p
}
const row = (p, r) => [...p.toArray(), r]
export function toes(side) {
  const s = side * 8.25,
    paths = []
  for (let i = -1; i <= 2; i++) {
    const back = i === 2
    const start = back ? -0.2 : -0.286,
      end = back ? 1.23 : i === 0 ? -1.68 : -1.39
    const offset = (t) => s + (back ? 0.35 * side : i * (0.64 + 1.02 * t))
    const pad = Array.from({ length: 12 }, (_, j) => {
      const t = j / 11,
        h = mix(start, end, t)
      const w = (back ? 0.675 : 0.559) + Math.sin(4.6 * Math.PI * t) * 0.063 - 0.139 * t
      return row(surface(offset(t), h, w - 0.023), w)
    })
    const claw = Array.from({ length: 6 }, (_, j) => {
      const t = j / 5,
        h = end + (back ? 0.32 : -0.355) * t
      const w = mix(back ? 0.445 : 0.36, 0.025, t)
      return row(surface(offset(1) + 0.064 * side * t, h, w + 0.102 * Math.sin(Math.PI * t)), w)
    })
    paths.push({ pad, claw })
  }
  return paths
}
export function grip(f) {
  for (const s of [-1, 1]) {
    const anchor = surface(s * 8.25, -0.22, 0.842)
    const k = anchor.x
    f.tube(
      [
        [4.5, 10.4, s * 7.8, 1.5],
        [3.3 + k * 0.38, 6.25, s * 7.4, 1.29],
        [2.73 + k * 0.65, 4.55, s * 6.8, 1.38],
        [1.53 + k * 0.88, 1.74, s * 5.7, 1.07],
        row(anchor, 0.89),
      ],
      0xd44a14,
      13,
      22,
      7,
    )
    for (const { pad, claw } of toes(s)) {
      f.tube(pad, 0xf15c17, 10, 33, 7)
      f.tube(claw, 0x4a2b20, 9, 15, 6)
    }
  }
}
