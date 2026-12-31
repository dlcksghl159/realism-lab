// The lower foot, upper cheek and paper are turned in millimetres. Leave a
// genuine bore for the pick ray and carry the thread around the exposed top.
import { finish as f, form, seeded, turn } from './form.mjs'

const maple = 0xd78a46
const silk = 0x10777a
const paper = 0xffeaca
const scarlet = 0xea3323

function wind(m) {
  const rand = seeded(9274)
  const divisions = 80
  const turns = 67
  const steps = 5
  const rings = turns * steps
  // Gently changing lay keeps whole runs in phase. The two ends land exactly
  // on the flanges. The scalar winding coordinate survives for pixel filtering.
  m.grid(divisions, rings + 1, true, silk, f.side, (i, j) => {
    const a = turn * i / divisions
    const u = j / rings
    const phase = j / steps
    const crown = Math.sin(Math.PI * (phase % 1))
    const drift = (.27 * Math.cos(a - u * 10.2) + .15 * Math.sin(2 * a + u * 5.1)
      + .084 * Math.sin(phase * .41 - a)) * Math.sin(u * Math.PI)
    const y = 2.2 + 21.5 * u + drift
    const radius = 10.708 + .167 * crown ** .61 + .014 * Math.sin(phase * .44 + a)
    const dye = .934 + .081 * Math.cos(phase * .71) + .049 * Math.sin(a + u * 32.)
    return [radius * Math.cos(a), y, radius * Math.sin(a), dye, phase]
  })

  // Nine concentric turns on the narrow shoulder beside the upper cheek.
  m.grid(divisions, 9 * steps + 1, true, silk, f.top, (i, j) => {
    const a = turn * i / divisions
    const phase = j / steps
    const r = 10.883 - phase / 9 * 2.44
    const h = 23.565 + .135 * Math.sin(Math.PI * (phase % 1)) ** .68
    return [r * Math.cos(a), h, r * Math.sin(a), .88 + .11 * Math.sin(a + phase), phase]
  })
  m.lathe([[10.68, 23.29], [10.887, 23.55], [10.77, 23.609], [8.5, 23.51],
    [8.02, 23.699, .51], [2.18, 23.699, .43]], silk, f.silk, divisions)

  // The last, looser passes cross the tightly wound silk. Each is a closed
  // tube with most of its section bedded into the layer beneath.
  for (let k = 0; k < 17; k++) {
    const twist = rand() * turn
    const spread = k < 10 ? 1.86 + rand() * 4.82 : .86
    const center = k < 10 ? 12.8 + (rand() - .5) * 6 : 3.8 + (k - 10) * 3.046
    const color = [0x116466, 0x148789, 0x238e89, 0x147072, 0x165558][k % 5]
    m.grid(7, divisions + 1, true, color, f.silk, (i, j) => {
      const a = turn * j / divisions
      const b = turn * i / 7
      const y = center + spread * Math.sin(a + twist) + .132 * Math.sin(b)
      const r = 10.82 + .13 * Math.cos(b)
      return [r * Math.cos(a), y, r * Math.sin(a), .94]
    }, true)
  }
}

export function spool() {
  const m = form()
  m.lathe([
    [1.5, 0, .26], [11.57, 0, .7], [11.79, .079, .83], [11.95, .26],
    [12, .42], [12, 1.19], [11.98, 1.28], [11.91, 1.34, .62],
    [11.985, 1.405], [12, 1.58], [11.946, 1.81], [11.8, 2.04],
    [11.61, 2.16], [11.43, 2.2, .89], [10.99, 2.2, .68], [10.7, 2.2, .33],
    [2.17, 2.2, .27], [2.17, 23.71, .24]
  ], maple, f.wood, 128)

  wind(m)

  m.lathe([
    [2.21, 23.7, .24], [7.94, 23.7, .48], [8.16, 23.74, .72],
    [8.37, 23.89], [8.48, 24.12], [8.5, 24.36], [8.5, 24.57],
    [8.43, 24.66, .69], [8.5, 24.73], [8.5, 25.21], [8.42, 25.53],
    [8.25, 25.76], [7.99, 25.91], [7.72, 25.98], [7.37, 26], [6.95, 26],
    [6.9, 25.91, .66]
  ], maple, f.wood, 112)
  m.lathe([[6.95, 25.91, .81], [6.95, 25.985], [6.92, 26], [2.26, 26],
    [2.25, 25.927, .82]], paper, f.paper, 112)
  m.lathe([[2.25, 25.92, .7], [2.24, 26], [1.72, 26], [1.57, 25.92, .83],
    [1.5, 25.81, .69]], maple, f.wood, 80)
  m.lathe([[1.5, 25.81, .93], [1.5, 25.38, .73], [1.5, 24.91, .24],
    [1.5, 23.1, .15], [1.5, 0, .074]], 0x69351d, f.wood, 80)
  return m.build()
}

export function tie() {
  const m = form()
  const fold = [
    [3.1, 26.036, .54], [3.12, 26.135, .88], [3.23, 26.21], [3.5, 26.25],
    [3.64, 26.146, .72], [4.3, 26.132], [6.44, 26.162], [7.53, 26.13],
    [7.99, 26.052], [8.29, 25.928], [8.52, 25.66], [8.637, 25.29],
    [8.65, 24.57, .93], [8.72, 24.11, .85], [8.91, 23.91, .69],
    [9.19, 23.822, .92], [10.02, 23.85], [10.45, 23.869],
    [10.73, 23.81, .86], [10.95, 23.7, .63]
  ]
  function point([r, y, light = 1], z, raise = 0) {
    const wrap = Math.max(0, Math.min(1, (r - 4.42) / 2.5))
    const x = r + wrap * (Math.sqrt(r * r - z * z) - r)
    const lift = .045 * Math.sin(2.26 * z + r * .63) + .024 * Math.cos(5.3 * z)
    const hem = Math.exp(-(((Math.abs(z) - 1.64) / .103) ** 2))
    return [x + (y < 25.93 && r < 8.95 ? lift + raise : 0), y + lift + raise,
      z, light * (1 - hem * .23)]
  }
  m.grid(31, fold.length, false, scarlet, f.ribbon,
    (i, j) => point(fold[j], -2.1 + 4.2 * i / 30), true)

  for (const sign of [-1, 1]) {
    const border = fold.map(([r, y]) => point([Math.min(r, 10.88), y], sign * 2.03))
    m.line(border, .067, 0xb62c1f, f.ribbon)
    const stitch = (row, x) => point([x, row], sign * 1.65, .044).slice(0, 3)
    for (let i = 0; i < 5; i++) {
      const x = 3.91 + i * .78
      m.line([stitch(26.14, x), stitch(26.15, x + .47)], .054, 0xffb174, f.cord, false, 3, 5)
    }
    for (let i = 0; i < 2; i++) {
      const x = 9.35 + .7 * i
      m.line([stitch(23.84, x), stitch(23.86, x + .41)], .054, 0xffb174, f.cord, false, 3, 5)
    }
  }
  return m.build()
}
