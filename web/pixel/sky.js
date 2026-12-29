import { paper, ink, dice, blend } from './paint.js'
import { height } from './route.mjs'

export function sunset(w) {
  const image = paper(w, height),
    g = image.getContext('2d')
  const { box, disk, dot, stroke, glow } = ink(g),
    r = dice(331201)
  const stops = [
    [0, '#131736'],
    [17, '#273267'],
    [49, '#675596'],
    [77, '#d77a9a'],
    [98, '#ffb477'],
    [112, '#ffd38c'],
    [142, '#ee7291'],
    [180, '#6e4977'],
  ]
  for (let j = 1; j < stops.length; j++) {
    const [a, c] = stops[j - 1],
      [b, d] = stops[j]
    for (let y = a; y < b; y++) box(0, y, w, 1, blend(c, d, Math.round(((y - a) / (b - a)) * 10) / 10))
  }
  const colors = ['#b1aae7', '#fff0bf', '#9186ce', '#bac2ec', '#8478ac']
  for (let i = 0; i < w * 0.32; i++) {
    const x = r(0, w),
      y = r(2, 68),
      b = colors[r(0, 4)]
    dot(x, y, b)
    if (i % 12 === 3) {
      box(x - 1, y, 3, 1, '#ffe2ce88')
      box(x, y - 1, 1, 3, '#ffefddbb')
      dot(x, y, '#fff7e7')
    }
  }
  const cx = Math.floor(w * 0.716),
    cy = 44
  glow(cx, cy, 61, '#ffd6aec7')
  disk(cx, cy, 21, 21, '#ffccad20')
  disk(cx, cy, 18, 18, '#fff4bc')
  disk(cx - 1, cy - 1, 17, 17, '#fff6d7')
  for (const [a, b, x, y] of [
    [-10, -6, 3, 2],
    [-12, 2, 2, 1],
    [-6, 8, 3, 3],
    [-3, 11, 2, 1],
    [8, -9, 2, 2],
    [6, -6, 1, 1],
    [10, 7, 2, 3],
  ]) {
    disk(cx + a, cy + b, x, y, '#ffe9bd')
  }
  stroke(cx - 10, cy - 11, cx - 5, cy - 15, '#fffdf0')
  glow(cx, cy, 36, '#fff59d47')
  return image
}
export function cirrus() {
  const w = 1321,
    im = paper(w, height),
    g = im.getContext('2d'),
    r = dice(81211)
  const { box, disk } = ink(g)
  function wing(x, y, rx, ry, i) {
    const colours = [
      ['#252454', '#41376c', '#b66896'],
      ['#52417c', '#955888', '#f38a9e'],
      ['#aa5f87', '#f17e91', '#ffb68f'],
    ]
    const [a, b, c] = colours[i]
    for (let j = 0; j < 8; j++) {
      const t = r(-rx + 4, rx - 3),
        m = Math.round(ry * (1 - (t / rx) ** 2))
      const n = r(2, Math.max(2, m))
      disk(x + t, y - n, r(8, 21), n, a)
    }
    box(x - rx - 3, y - 3, rx * 2, 3, a)
    for (let j = 0; j < 6; j++) {
      const p = r(-rx, rx)
      box(x + p, y - r(1, 4), r(4, 26), r(1, 3), b)
      box(x + p, y + r(1, 4), r(2, 22), 1, c)
    }
    box(x - rx, y, rx * 2, 1, b)
    box(x - rx + 9, y + 1, Math.floor(1.52 * rx), 1, c)
  }
  for (let i = 0; i < 12; i++) {
    const x = 115 * i
    wing(x + 28, r(66, 85), r(23, 50), r(3, 9), 2)
    wing(x + 42, r(83, 99), 49, r(1, 4), 2)
  }
  for (const [x, y, rx, ry] of [
    [12, 32, 48, 11],
    [68, 38, 32, 6],
    [29, 41, 67, 4],
    [128, 58, 39, 4],
    [286, 58, 49, 7],
    [221, 52, 19, 1],
    [438, 29, 54, 13],
    [567, 40, 26, 3],
    [650, 62, 36, 9],
    [745, 48, 26, 5],
    [891, 46, 61, 8],
    [1108, 54, 46, 9],
    [1290, 27, 69, 14],
  ]) {
    wing(x, y, rx, ry, y < 40 ? 0 : 1)
  }
  for (let j = 0; j < 82; j++) {
    const x = r(0, w),
      y = r(45, 94)
    box(x, y, r(6, 30), 1, y < 65 ? '#d583ae' : '#ffb59b')
  }
  return im
}
function tower(g, x, y, shade, light, floors) {
  const { box, dot, stroke } = ink(g)
  const h = floors * 10
  box(x - 2, y - h - 17, 2, h + 29, shade)
  for (let i = 0; i < 4; i++) box(x - (i % 2) - 2, y - h - 17 + 3 * i, i % 2 ? 4 : 3, 1, light)
  for (let j = 0; j < floors; j++) {
    const base = y - 10 * j,
      w = 12 - j
    box(x - w / 2, base - 4, w, 10, shade)
    for (let k = -1; k <= 1; k++) box(x - 1 + k * 3, base + 1, 2, 3, light)
    for (let k = 0; k < 6; k++) {
      const d = Math.floor((w + 1) * (1 - (k / 6) ** 0.71))
      box(x - d - 1, base - k, 2 * d + 2, 2, shade)
    }
    for (const sign of [-1, 1]) {
      stroke(x, base - 6, x + sign * (w - 1), base - 1, shade)
      stroke(x + sign * 3, base - 1, x + sign * (w + 3), base, shade)
      stroke(x + sign * w, base - 1, x + sign * (w + 3), base - 2, shade)
      dot(x + sign * (w + 3), base - 3, shade)
    }
  }
}
export function hills() {
  const w = 928,
    im = paper(w, height),
    g = im.getContext('2d'),
    r = dice(151799)
  const { box, disk, dot, stroke } = ink(g)
  const h = (x, y) =>
    y +
    9 * Math.cos((x * Math.PI * 6) / w) +
    4 * Math.sin((x * Math.PI * 10) / w) +
    2 * Math.cos((x * Math.PI * 32) / w)
  function mountain(x, span, y, c, s) {
    for (let i = -span; i <= span; i++) {
      const a = Math.abs(i / span)
      const n =
        Math.round(y + a ** 0.8 * 32 + 2 * Math.sin(i / 6) + 1.2 * Math.sin(i * 0.158)) + r(-1, 0)
      box(x + i, n, 1, 42, c)
      if (a < 0.27) {
        const q = Math.max(0, Math.floor(9 - a * 25 + 1.42 * Math.sin(i * 0.52)))
        if (q) box(x + i, n, 1, q, s)
      }
    }
  }
  mountain(164, 111, 69, '#aa6689', '#ffb391')
  mountain(525, 145, 65, '#ac6889', '#ffb391')
  for (let x = 0; x < w; x++) {
    const y = Math.floor(h(x, 98)) + r(-1, 1)
    box(x, y, 1, 56, '#845287')
    if (r(0, 100) < 8) disk(x, y, r(3, 8), r(3, 5), '#845287')
  }
  for (let j = 0; j < 2; j++) {
    const c = j ? '#523f78' : '#684d82'
    for (let x = 0; x < w; ) {
      const span = r(4, 18),
        y = Math.round(h(x, 104 + j * 9)) - r(-6, 9)
      box(x, y, span, 72, c)
      box(x + 2, y - 2, r(2, 7), 4, c)
      if (r(0, 3) === 1) stroke(x + 4, y - 7, x + 4, y, c)
      if (r(0, 3) === 0) {
        for (let p = 0; p < 3; p++) box(x + span / 2 - p * 2 - 1, y - 4 + p, 4 + p * 4, 3, c)
      }
      for (let i = 2; i < span - 1; i += 3)
        for (let l = 3; l < 31; l += 4)
          if (r(0, 3) < 2) box(x + i, y + l, 2, 1, r(0, 6) === 1 ? '#ffd690' : '#ea9197')
      x += span
    }
    if (!j) for (const x of [58, 309, 568, 817]) tower(g, x, 103, '#694a79', '#ee9894', r(2, 4))
  }
  return im
}
export function market() {
  const w = 1168,
    im = paper(w, height),
    g = im.getContext('2d'),
    r = dice(1418447)
  const { box, disk, dot, stroke, cord, glow } = ink(g)
  const wall = '#302a54',
    roof = '#251f47',
    lit = '#fbb77a'
  // Distant tiled street and shop lights.
  for (let x = -18; x < w; ) {
    const span = r(19, 58),
      y = r(112, 144)
    box(x, y, span, 75, wall)
    if (span > 36) {
      box(x + 9, y - r(7, 16), 5, 16, roof)
      box(x + 1, y + 13, span - 2, 1, '#63436a')
    }
    for (let p = 3; p < span - 6; p += 8) {
      box(x + p, y + 3, 6, 8, roof)
      if (r(0, 5) !== 5) {
        const warm = r(0, 4) < 2
        box(x + p + 1, y + 4, 4, 6, warm ? lit : '#dc7d75')
        box(x + p + 3, y + 4, 1, 6, wall)
        box(x + p + 1, y + 6, 4, 1, wall)
        if (warm) glow(x + p + 1, y + 6, 9, '#ff9a5126')
      }
    }
    for (let i = 0; i < 7; i++) box(x - 3 + i, y - i, span + 6 - 2 * i, 2, roof)
    stroke(x + 4, y - 6, x + span - 6, y - 6, '#85577b')
    box(x - 2, y + 1, span + 6, 1, '#644674')
    x += span - 1
  }
  // Towers, TV aerials and overhead wires.
  const stations = [
    [14, 71],
    [158, 86],
    [311, 55],
    [433, 76],
    [607, 89],
    [793, 74],
    [969, 89],
    [1182, 71],
  ]
  for (let i = 0; i < stations.length - 1; i++) {
    const [x, y] = stations[i],
      [a, b] = stations[i + 1],
      c = '#383265'
    cord(x, y + 8, a, b + 8, 13, c)
    cord(x, y + 12, a, b + 12, 17, c)
    box(x - 1, y, 3, 155 - y, c)
    box(x - 1, y, 1, 138 - y, '#794f76')
    box(x - 7, y + 6, 15, 2, c)
    box(x - 4, y + 13, 11, 1, c)
    for (let j of [-5, -2, 4]) box(x + j, y + 4, 1, 3, c)
    stroke(x - 6, y + 8, x, y + 14, c)
    box(x + 3, y + 14, 4, 8, c)
    box(x + 4, y + 14, 2, 1, lit)
    if (i === 2 || i === 6) {
      stroke(x, y + 9, x, y - 15, c)
      box(x - 7, y - 12, 16, 1, c)
      for (let j = -5; j < 8; j += 4) box(x + j, y - 14, 1, 6, c)
    }
  }
  for (const x of [0, 103, 276, 349, 488, 696, 893, 997, 1097]) {
    for (let j = 0; j < 48; j++) {
      const a = r(-22, 22),
        y = r(100, 141) + Math.round(Math.abs(a) * 0.45)
      const rx = r(3, 11),
        ry = r(5, 14)
      disk(x + a, y, rx, ry, '#352951')
      dot(x + a, y - ry - 2, '#45325b')
    }
  }
  return im
}
