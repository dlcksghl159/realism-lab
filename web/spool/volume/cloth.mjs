// Soft furnishings for the tailor's table. All dimensions include the selvage.
import { finish as f, seeded, turn } from './form.mjs'

const brass = 0xd8994f
const honey = 0xd6924c
const flax = 0xf5c67d
const denim = 0x28395a
const twill = 0x154245

// A soft rolled edge and an uneven, slightly puffed face inside it. For the
// top layer return a surface on which to place narrow raised stitches.
function swatch(m, x, y, z, width, depth, weight, color, phase, fold = .12) {
  const rx = width * .5
  const rz = depth * .5
  const radius = Math.min(.51, weight * .42)
  m.block([x, y - weight * .5, z], [width, weight, depth], radius, color, f.cloth)
  const sample = (u, v) => {
    const a = x + u * (rx - radius * .7)
    const b = z + v * (rz - radius * .7)
    const border = Math.min((1 - Math.abs(u)) * rx, (1 - Math.abs(v)) * rz)
    const hem = Math.exp(-(((border - 1.63) / .48) ** 2))
    const ripple = .94 + .44 * Math.cos(.73 * a + .176 * b + phase)
      + .37 * Math.sin(b * .49 - .27 * a + phase)
    const lip = Math.min(1, border / 1.25)
    const rise = -.069 + lip * (.114 + fold * ripple + .066 * (1 - hem))
    return [a, y + rise, b, .91 - .21 * hem + .074 * ripple]
  }
  const cols = Math.ceil(width / 1.44)
  const rows = Math.ceil(depth / 1.44)
  m.grid(cols + 1, rows + 1, false, color, f.cloth,
    (i, j) => sample(i * 2 / cols - 1, j * 2 / rows - 1))
  return (inset, yarn, pitch = 2.64, thread = .127) => {
    for (const side of [-1, 1]) {
      const sx = 1 - inset / rx
      const sz = 1 - inset / rz
      for (const dir of [0, 1]) {
        const count = Math.round(((dir ? depth : width) - 2 * inset) / pitch)
        const point = t => dir ? sample(sx * side, t * sz) : sample(t * sx, sz * side)
        for (let i = 0; i < count; i++) {
          const a = point(2 * (i + .11) / count - 1)
          const b = point(2 * (i + .81) / count - 1)
          a[1] += .043
          b[1] += .043
          m.rod(a, b, thread, yarn, f.cord)
        }
      }
    }
  }
}

function grommet(m, x, y, z) {
  const center = [x, y, z]
  m.lathe([[1.81, -.21, .26], [1.77, .04], [1.57, .31], [1.36, .36],
    [1.29, .343, .53], [1.23, .364], [1.1, .38], [.97, .24], [.88, .03, .34]],
    brass, f.brass, 32, center)
  m.lathe([[1.04, .09], [.003, .09]], 0x2d1711, f.ink, 24, center)
}

function sampler(m) {
  m.at(-72, 0, -82, .171)
  m.block([0, 1.32, 0], [75, 2.64, 62], .72, 0x753c25, f.wood)
  m.block([0, 2.38, 0], [74.6, .66, 61.5], .22, honey, f.wood)
  const thread = swatch(m, 0, 4.14, 0, 73.2, 60.5, 1.46, twill, .1)
  thread(1.6, flax)
  for (const s of [-1, 1]) {
    const edging = swatch(m, s * 16.57, 5.05, 0, 31.54, 53, .76, denim, s * 3.3)
    edging(1.23, 0x62758a, 1.86, .091)
    m.rod([s * 1.09, 5.26, -25.7], [s * 1.09, 5.26, 25.7],
      .28, 0x142e45, f.cord, 9)
    for (let i = 0; i < 4; i++) grommet(m, s * 6.21, 5.33, i * 13.38 - 20)
  }
  // Pull one lace through each eye, allowing the second diagonal to rise
  // above the first. One end escapes over the bound edge onto the table.
  const lace = (points, r = .57) => m.braid(points, r, honey)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const z = i * 13.38 - 20
      const lift = s === 1 ? 7.21 : 5.98
      lace([[s * 6.21, 5.29, z], [s * 5.87, 6.11, z + .39],
        [s * 3.94, 6.32, z + 2.22], [-s * .07, lift, z + 6.43],
        [-s * 4.11, 6.36, z + 11.04], [-s * 5.89, 6.08, z + 12.81],
        [-s * 6.21, 5.28, z + 13.38]])
    }
  }
  lace([[-6.21,5.33,-20],[-6.02,6.31,-20.67],[-4.31,6.24,-20.6],
    [0,6.11,-20.53],[4.07,6.08,-20.97],[5.93,6.23,-20.87],[6.21,5.34,-20]])
  lace([[6.21,5.36,20.14],[6.16,6.21,21.12],[7.53,6.19,22.86],
    [12.08,5.88,25.94],[15.07,5.31,28.12],[18.47,4.79,30.34],
    [22.98,2.1,34.83],[27.68,.56,37.14],[32.74,.56,36.22],
    [36.72,.56,33.61],[39.15,.56,32.23]], .514)
  for (let i = 0; i < 9; i++) {
    const edge = i / 8 - .5
    m.rod([38.97, .57, 32.21 + edge * .76], [40.1 - .18 * (i % 3),
      .39 + .21 * Math.sin(i * 2.4), 31.88 + edge * 1.3], .149, flax, f.cord, 4, .034)
  }
}

// Eight channels lightly cinch the plush. Matching paths carry actual thread,
// and the short tips around the silhouette catch the raking window.
function tomato(m) {
  m.at(65, 1.61, -64.1, -.19)
  const rand = seeded(5072)
  const flesh = 0xb6402a
  const put = (a, t, offset = 0) => {
    const latitude = t * Math.PI * .5
    const lobe = Math.sin(4 * a)
    const split = Math.exp(-29.7 * lobe * lobe)
    const radial = Math.max(.0001, Math.cos(latitude)) ** .8
    const phi = a + .078 * Math.sin(2 * latitude)
    const variation = .79 * lobe * lobe + .24 * Math.cos(3 * a) - 1.02 * split
    const r = (17.82 + variation + offset) * radial
    const s = Math.sin(latitude)
    const h = 10.57 + (10.57 + offset) * s - 2.83 * Math.pow(Math.max(0,s),12)
      + (.44 * variation + .071 * Math.sin(a * 5)) * radial * s
    const shade = .77 + .24 * s + .09 * Math.sin(a * 7 + 3 * t) - .29 * split
    const compressed = Math.max(.055, h - .43 * Math.max(0, 6.22 - h))
    return [r * Math.cos(phi), compressed, r * Math.sin(phi), shade]
  }
  m.grid(160, 41, true, flesh, f.felt, (i, j) => put(i * turn / 160, j / 20 - 1))
  for (let i = 0; i < 8; i++) {
    const seam = Array.from({length:29}, (_, j) => put(i * turn / 8, j / 16 - .88, .176))
    m.line(seam, .198, 0x772c23, f.cord, false, 36)
  }
  for (let i = 0; i < 780; i++) {
    const t = rand() * 1.43 - .62
    const a = turn * rand()
    const s = put(a, t, -.089)
    const v = put(a + .065 * (rand() - .5), t + .061 * (rand() - .5), rand() * .73)
    m.rod(s, v, .057, i % 4 ? 0xb64431 : 0xf99766, f.felt, 4, .012)
  }
  // A slightly cupped six-leaf calyx of blue-green felt.
  for (let i = 0; i < 6; i++) {
    const petal = (u, v) => {
      const angle = i * turn / 6 + .41 + v * .12
      const reach = 7.08 + .82 * Math.sin(3.1 * i + 1.13)
      const r = .42 + reach * v
      const w = u * (1.94 * Math.sin(v * Math.PI) ** .72 + .09)
      const h = 19.17 + .31 * Math.sin(v * Math.PI) + .41 * v ** 2
        + .42 * u * u - .17 * Math.abs(u) + .31 * Math.sin(2.3 * i) * v
      return [r * Math.cos(angle) - w * Math.sin(angle), h,
        r * Math.sin(angle) + w * Math.cos(angle), .82 + .21 * v]
    }
    m.grid(9, 11, false, i % 2 ? 0x254e4b : 0x32675c, f.felt,
      (j, k) => petal(j / 4 - 1, k / 10), true)
    m.line([.06,.3,.63,.91].map(t => petal(0,t)), .084, 0x112e2e, f.cord)
  }
  m.bead([0,19.54,0],[1.86,1.23,1.86],brass,f.brass)
  const pins = [
    [-11, 1, -16.3, 28.9, 1.5, 0xf7dfb0], [-7, -6, -8.6, 27.11, -9, 0x288e8d],
    [-5, 10, -6.16, 26.7, 13, 0x38aba6], [5, 10, 5.4, 30.2, 15.5, 0xf1a543],
    [10, -5, 14.7, 24.9, -7.2, 0xbe3d28], [9, 6, 14.3, 27.1, 9.6, 0xffddb1],
    [.8, -10, 3.2, 25.46, -14.4, 0xfcbd6b]
  ]
  for (const [x, z, a, h, b, head] of pins) {
    m.rod([x * .82, 12, z * .82], [a,h,b], .164, 0xc9dce4, f.steel, 9)
    m.bead([a, h - 1.31, b], [.42,.46,.42], brass, f.brass, 12)
    m.bead([a, h, b], [1.48,1.51,1.48], head, f.enamel)
  }
}

export function fabrics(m) {
  sampler(m)
  m.at(71, 0, -67.8, -.162)
  const edge = swatch(m, 0, 1.59, 0, 62, 47, 1.58, 0x154b51, 1.3, .069)
  edge(1.64, 0xc69456, 2.4)
  tomato(m)

  m.at(-61, 0, 70, -.193)
  const trim = swatch(m, 0, .88, 0, 78, 45, .85, 0x305f60, 6.5)
  trim(1.82, 0xf7c482)
  m.at(-63, .99, 72, .152)
  const hem = swatch(m, 0, 1.04, 0, 67, 41, .94, 0x263657, .36)
  hem(1.51, 0x95aebd, 2.34, .11)
}
