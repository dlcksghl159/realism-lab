import { p, field, rng, H, up } from './forge.mjs'
import { origin, target, trench, rails, floors, gates } from '../../web/route/floor.js'

export function paintFloor(k) {
  const { at, box, face, cylinder, mark, bar, zone, emitter } = k
  const white = field(0xe9dfc9, 0.57, 0.02),
    gold = field(0xe8a31e, 0.57, 0.03)
  const blue = field(0x4cbad1, 0.54, 0.03)
  const north = (z) => zone(z > 3.55 ? 'intake' : z < -9.25 ? 'dispatch' : 'transfer')
  const line = (m, x, z, w, h, angle = 0, y = 0.002) => face(m, x, y, z, w, h, [-H, 0, angle], 0.28)
  const stamp = (key, m, x, z, w, h, angle = 0) => mark(key, m, x, 0.005, z, w, h, [-H, 0, angle])
  function along(m, x, z, a, b, w) {
    line(m, (x + a) * 0.5, (z + b) * 0.5, w, Math.hypot(a - x, b - z), Math.atan2(x - a, z - b))
  }
  for (const { min: a, max: b, label } of floors) {
    const x = (a[0] + b[0]) / 2,
      z = (a[2] + b[2]) / 2,
      w = b[0] - a[0],
      d = b[2] - a[2]
    const bridge = label === 'bridge'
    north(z)
    // Shared UV origin avoids a jump at the expansion joint.
    const concrete = field(0xe2ded7, 0.395, 0.05, 0, 'slab', 4.7, a[0] / 4.7, -b[2] / 4.7)
    face(concrete, x, 0, z, w, d, up, 0.082)
    box(field(0xb1ada1, 0.69, 0, 0, 'cement', 1.88), x, -0.6, z, w, 1.19, d, 0, 0.3)
    const joint = field(0x4f5250, 0.63)
    for (let i = -6.4; i < 7.9; i += 3.2) if (i > a[0]) line(joint, i, z, 0.009, d)
    for (let j = -17.5; j < 13.7; j += 3.2) if (j > a[2] && j < b[2]) line(joint, x, j, w, 0.009)
    if (bridge) {
      for (let i = 0; i < 6; i++) box(p.plate, 3.61 + 0.6 * i, 0.008, z, 0.592, 0.019, 1.98, 0, 0.19)
      for (const x of [3.48, 6.7]) {
        line(blue, x, z, 0.15, d, 0, 0.021)
        for (let j = 0; j < 5; j++) cylinder(p.steel, x, 0.023, z + (j - 2) * 0.4, 0.031, 0.01, 1, 6)
      }
      for (let j = 0; j < 4; j++)
        mark('chevron', blue, 4.75, 0.024, z + (j - 1.5) * 0.46, 0.82, 0.26, up)
    }
  }
  function ship(pad, side) {
    const { x, z } = pad
    at(x, 0, z, [0, side === 1 ? Math.PI : 0, 0], () => {
      for (const s of [-1, 1]) {
        line(gold, -2.2, s * 0.851, 5.72, 0.084)
        line(gold, 0.922, s * 1.215, 0.83, 0.09, (-s * H) / 2)
      }
      line(gold, 1.215, 0, 0.085, 2.865)
      for (const s of [-1, 1])
        for (let j = 0; j < 10; j++) line(gold, -j * 0.38, s * 1.152, 0.157, 0.497, -s * 0.5)
      stamp('KEEP CLEAR', white, -0.68, 1.75, 1.89, 0.241)
      stamp('KEEP CLEAR', white, -0.68, -1.75, 1.89, 0.241, Math.PI)
    })
  }
  north(9)
  ship(origin, -1)
  // Unbroken intake lane, then a fork. Each branch has a different shape in addition to hue.
  for (const x of [-1.01, 1.31]) {
    line(white, x, 4.52, 0.078, 1.96)
    line(gold, x, 12.29, 0.08, 5.42)
  }
  for (const z of [4.23, 4.88, 5.53]) stamp('chevron', gold, 0.15, z, 0.82, 0.434)
  stamp('A', white, 0.15, 6.53, 0.46, 0.7)
  stamp('arrow', gold, -1.62, 9.49, 0.64, 1.02, 1.0)
  for (const z of [10.4, 13.46]) line(gold, 4.77, z, 6.19, 0.076)
  for (const z of [10.4, 13.46]) line(gold, -4.85, z, 6.19, 0.076)
  north(0)
  for (const x of [-1.01, 1.31]) line(white, x, 2.77, 0.078, 1.38)
  for (let j = 0; j < 6; j++) line(gold, -1.45, 1.64 - j * 0.76, 0.123, 0.5)
  for (let j = 0; j < 5; j++) line(gold, 1.14, 0.14 - j * 0.76, 0.123, 0.5)
  for (const x of [-1.01, 1.31]) line(white, x, 1.92, 0.078, 0.23)
  for (let j = 0; j < 3; j++) stamp('chevron', gold, -0.18, -2.15 - j * 0.36, 1.01, 0.25)
  stamp('arrow', white, -0.18, 0.27, 0.83, 0.98)
  stamp('JUMP', gold, -0.18, -1.054, 1.88, 0.68)
  // Guidance on the level route stays legible even without a jump binding.
  along(blue, 1.31, 2.09, 5.81, -0.92, 0.14)
  along(blue, 5.81, -0.92, 5.81, -3.57, 0.14)
  along(blue, 1.52, 0.73, 3.48, -0.715, 0.12)
  along(blue, 3.48, -0.715, 3.48, -3.57, 0.12)
  stamp('arrow', blue, 2.56, 0.61, 0.569, 0.96, -0.97)
  stamp('BRIDGE', blue, 4.654, -1.56, 1.83, 0.54)
  stamp('arrow', blue, 4.706, -2.66, 0.66, 1.2)
  stamp('arrow', blue, 4.45, -7.14, 0.598, 1.22, H)
  for (const z of [-6.62, -7.84]) line(blue, 2.02, z, 0.14 + 4.29, 0.08)
  stamp('arrow', blue, 1.69, -7.21, 0.56, 1.08, H)
  stamp('chevron', white, -2.17, -7.76, 1.02, 0.44)
  for (const x of [-3.33, -1.07]) line(white, x, -8.42, 0.079, 1.41)
  for (const z of [trench.front, trench.back]) {
    const s = z === trench.front ? 1 : -1
    box(p.iron, -2.48, -0.051, z, 10.991, 0.115, 0.18, 0, 0.21)
    box(p.gold, -2.48, 0.016, z + s * 0.119, 10.98, 0.034, 0.15, 0, 0.24)
    for (let i = 0; i < 37; i++) {
      const x = -7.756 + i * 0.292
      line(p.black, x, z + s * 0.115, 0.125, 0.159, s * 0.41, 0.036)
    }
    for (let i = 0; i < 15; i++) box(p.lamp, -7.525 + i * 0.741, -0.15, z - s * 0.05, 0.27, 0.05, 0.038)
  }
  function rail(l, r, z) {
    const n = Math.max(1, Math.round((r - l) / 1.18))
    for (let i = 0; i <= n; i++) {
      const x = l + 0.062 + ((r - l - 0.124) * i) / n
      box(p.iron, x, 0.057, z, 0.206, 0.111, 0.19, 0.014)
      cylinder(p.gold, x, 0.526, z, 0.05, 0.946)
      for (const y of [0.19, 0.824]) cylinder(p.black, x, y, z, 0.052, 0.134)
      for (const y of [0.51, 0.958]) cylinder(p.iron, x, y, z, 0.061, 0.121)
    }
    const x = (l + r) / 2
    for (const y of [0.505, 0.958]) cylinder(p.gold, x, y, z, 0.044, r - l, 0)
    box(p.edge, x, 0.138, z, 0.999 * (r - l), 0.16, 0.04)
    for (let j = 0; j < n; j++)
      cylinder(p.cream, l + ((j + 0.5) * (r - l)) / n, 0.958, z, 0.045, 0.13, 0)
  }
  for (const span of rails) rail(...span)
  at(3.17, 0, -4.605, [0, H, 0], () => rail(-1.34, 1.34, 0))
  for (const z of [-3.38, -5.8]) {
    box(p.iron, -5, 0.715, z, 1.04, 0.351, 0.04, 0.02)
    mark('caution', p.gold, -5, 0.725, z + 0.023, 0.355, 0.302)
  }
  // Moving freight pit has its own bed, end drums, lower lights and protective mesh.
  box(p.rubber, -2.55, -1.25, -4.6, 11.04, 0.33, 2.32, 0, 0.31)
  for (let i = 0; i <= 25; i++) {
    const x = -7.8 + i * 0.418
    cylinder(p.edge, x, -1.027, -4.6, 0.182, 1.87, 2, 10)
    for (const z of [-5.39, -3.81]) cylinder(p.iron, x, -1.027, z, 0.196, 0.172, 2, 10)
  }
  for (const x of [-7.9, -4.14, 0.19, 2.84]) {
    box(p.lamp, x, -0.59, -5.56, 0.95, 0.06, 0.08)
    emitter(x, -0.38, -5.43, 0.35, 0.42, 0xff4c23)
  }
  north(-11)
  ship(target, 1)
  for (const x of [-3.33, -1.07]) line(white, x, -10.12, 0.078, 1.75)
  for (let i = 0; i < 8; i++) {
    const x = -2.59 + i * 0.58,
      z = -11.18 - i * 0.37
    line(gold, x, z, 0.386, 0.094, -0.58)
    line(gold, x - 0.09, z - 1.51, 0.386, 0.094, -0.58)
  }
  stamp('arrow', white, 0.09, -13.64, 0.725, 1.23, -1.012)
  stamp('02', white, 1.54, -14.47, 1.01, 0.78, -1.01)
}
