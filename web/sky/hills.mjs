import { rail } from './rail.mjs'
import { terraces } from './town.mjs'
import { beacon } from './beacon.mjs'
import { seed, paper, tint, mix } from './paper.mjs'
const rad = Math.PI / 180
const sea = -16
// Radius, base relief in degrees, top pigment, the line where sea and land meet,
// then the longitude, rise and width of each group of peaks.
const ridges = [
  [
    3500,
    1.1,
    'd18b91',
    'f7bc99',
    [-88, 15, 23],
    [-52, 8, 18],
    [-35, 13, 10],
    [-10, 6, 16],
    [0, 4, 9],
    [23, 4, 9],
    [35, 10, 15],
    [55, 5, 11],
    [75, 11, 14],
  ],
  [
    1470,
    0.7,
    'b76f83',
    'df9994',
    [-106, 10, 30],
    [-74, 7, 18],
    [-53, 9, 13],
    [-25, 9, 15],
    [-12, 6, 9],
    [1, 3, 6],
    [26, 5, 11],
    [45, 7, 14],
    [65, 13, 12],
  ],
  [
    730,
    0.35,
    '845d85',
    'bd8690',
    [-95, 10, 18],
    [-59, 11, 13],
    [-43, 7, 18],
    [-15, 7, 12],
    [-5, 4, 5],
    [23, 2.7, 6],
    [39, 6, 13],
    [58, 9, 10],
    [79, 7, 21],
  ],
  [
    410,
    -0.7,
    '574672',
    'a77a88',
    [-96, 14, 26],
    [-65, 9, 26],
    [-35, 5, 13],
    [-23, 6, 9],
    [-10, 5, 7],
    [7, 2.1, 5],
    [32, 6, 12],
    [46, 7, 10],
    [68, 6, 17],
  ],
  [
    226,
    -2.8,
    '3a365c',
    '715877',
    [-95, 11, 26],
    [-61, 8, 18],
    [-29, 7, 20],
    [-8, 3.5, 6],
    [34, 5.2, 14],
    [50, 9, 14],
    [76, 14, 13],
  ],
  [
    139,
    -6,
    '302d51',
    '473e63',
    [-87, 18, 22],
    [-64, 14, 19],
    [-48, 6, 9],
    [-28, 10, 14],
    [-12, 6, 9],
    [51, 11, 12],
    [66, 15, 19],
  ],
]

function islands({ tri, quad }) {
  const rng = seed(90)
  for (const [radius, base, top, foot, ...peaks] of ridges) {
    let before
    const phase = rng(-4, 4)
    const step = radius > 500 ? 0.22 : 0.13
    for (let a = -120; a <= 90; a += step) {
      let h =
        base +
        0.34 * Math.sin(a * 0.86 + phase) +
        0.59 * Math.sin(a * 0.4 - phase) +
        0.17 * Math.cos(a * 2.7 - phase) +
        0.08 * Math.sin(9 * a) +
        rng(-0.11, 0.12)
      for (const [p, r, w] of peaks) h += r * Math.exp(-(((p - a) / w) ** 2))
      const slope = Math.min(1, Math.abs(a - 12.75) / 65)
      const col = mix(top, '494d80', slope * 0.34)
      const r = radius * (1 + 0.021 * Math.cos(a * 1.32) + 0.097 * Math.sin(0.23 * a + phase))
      const pt = (theta, q, l) => [Math.sin(theta * rad) * q, sea + l, Math.cos(theta * rad) * q]
      const high = Math.max(0, r * Math.tan(h * rad))
      const edge = pt(a, r, high)
      const skirt = pt(a, r * 0.86, 0)
      const mid = pt(a, r * 0.925, high * (0.59 + 0.058 * Math.sin(a * 0.42 + phase) + 0.014 * rng()))
      const rim = tint(col, 0.98 + 0.024 * Math.cos(0.32 * a) + rng(-0.017, 0.017))
      const face = mix(
        col,
        foot,
        0.32 + 0.07 * Math.sin(0.43 * a) + 0.02 * Math.cos(a * 1.33) + rng(-0.009, 0.009),
      )
      if (before && (high > 0 || before.high > 0)) {
        quad(before.edge, edge, mid, before.mid, before.rim, rim, face, before.face)
        quad(before.mid, mid, skirt, before.skirt, before.face, face, foot, foot)
      }
      before = { edge, mid, skirt, face, rim, high }
    }
  }
}

function boats({ quad, tri, brick }) {
  const rng = seed(333)
  for (const [x, z, s] of [
    [34, 89, 0.95],
    [18, 114, 0.61],
    [29, 115, 0.76],
    [53, 121, 0.8],
    [36, 166, 1.1],
    [29, 171, 1],
    [15, 159, 0.62],
    [28, 54, 0.6],
    [55, 77, 0.8],
    [67, 61, 0.86],
    [-19, 116, 0.8],
    [-38, 103, 1.12],
    [44, 48, 0.67],
  ]) {
    const p = (a, b, k = 0) => [x + s * a, sea + b * s, z + s * k]
    const blue = rng() < 0.24
    const c = blue ? 'e88558' : 'ffdbad'
    const k = blue ? 'ad4560' : 'f7a268'
    quad(p(-2, 0), p(-3, 0.83), p(3, 0.77), p(2, 0), '282745')
    quad(p(-2.94, 0.62), p(-3, 0.83), p(3, 0.77), p(2.78, 0.55), k)
    brick(x, sea + 0.44 * s, z, 0.1 * s, 8 * s, 0.08, '56344b')
    tri(p(-0.15, 8.25), p(-0.08, 1.25), p(-2.98, 1.36), c, k, c)
    tri(p(0.18, 6.17), p(0.16, 1.46), p(2.6, 1.66), 'fff3ca', c, 'f7bc7d')
    tri(p(0.17, 8.57), p(1.67, 8.44), p(0.17, 8.07), 'ea574f')
    quad(p(-2, 0.07), p(-8, 0.06, -1.6), p(-3, 0.065, -0.95), p(0.6, 0.06, -0.8), 'c3ccbc')
    for (let i = 0; i < 18; i++) {
      const a = rng(-2, 2),
        b = rng(-5, -0.2)
      tri(
        p(a, 0, b),
        p(a + rng(0.6, 2.75), 0, b - 0.08),
        p(a + 0.6, 0, b - 0.19),
        rng() < 0.55 ? '546882' : 'e69a72',
      )
    }
  }
}

export function coastline(full = true) {
  const m = paper()
  islands(m)
  boats(m)
  beacon(m)
  terraces(m)
  rail(m, full)
  return m.finish()
}
