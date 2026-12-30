import { paint, copyInGray, random } from './paint.mjs'
import { landscape } from './vale.mjs'

// A row is a six-bit mask. Keep landscaping and fruit state on independent streams.
export const plants = [3, -2, 2, -3, 1, -1].map((v, i) => ({ x: 42 + 60 * i, y: 145 + v }))
export const unripe = [0x23402c, 0x437541, 0x70a63e, 0xbbd953]
export const matched = [0x7b2535, 0xe14832, 0xff7c3e, 0xffc272]
export const sunny = [0x993337, 0xfb5838, 0xff9861, 0xffd797]
export const policies = ['hue', 'shape', 'edge', 'star']
export const ink = 0x162e38,
  sun = 0xfff2b9
const leaf = [0x163641, 0x1f4c44, 0x2e6344, 0x54823c, 0x8eaa42, 0xc6c646, 0xfbd262]
const patch = [
  [-15, -1, 10, 9],
  [15, 4, 11, 10],
  [-6, -7, 13, 13],
  [6, -11, 12, 11],
  [-1, -1, 16, 14],
  [-13, 7, 10, 9],
  [4, 10, 12, 9],
  [14, 9, 7, 7],
  [-1, 6, 11, 10],
]
export function shrub(p, i) {
  const { line, oval, rule, dot } = p
  const { x, y } = plants[i],
    r = random(50 + i * 104)
  oval(x - 3, 172, 27, 5, 0x384c39)
  oval(x, 171, 23, 4, 0x273639)
  line(x - 1, 172, x + 3, 151, 0x452e3b, 4)
  line(x, 171, x + 4, 154, 0x92604c, 2)
  for (const [dx, dy] of [
    [-10, 13],
    [9, 10],
  ]) {
    line(x, 169, x + dx, y + dy, 0x4c3142, 3)
    line(x + 3, 169, x + dx + 1, y + dy, 0x7f5642)
  }
  for (const [dx, dy, a, b] of patch) oval(x + dx, y + dy, a + 1, b + 1, leaf[0])
  for (const [dx, dy, a, b] of patch) {
    const u = x + dx,
      v = y + dy + r(-1, 2)
    oval(u, v, a, b, leaf[1])
    oval(u + 1, v - 2, a - 1, b - 1, leaf[2])
    oval(u + 2, v - 4, a - 3, b - 4, leaf[3])
    for (let j = 0; j < 32; j++) {
      let h = r(-b, b - 1),
        w = r(-a, a)
      if ((h * h) / (b * b) + (w * w) / (a * a) > 1.22) continue
      let t = h < -(b >> 1) ? 4 : h < 0 ? 3 : h < 3 ? 2 : 1
      if (dy > 5) t--
      t = Math.min(5, Math.max(1, t + r(-1, 1)))
      const left = u + w,
        top = v + h,
        len = r(2, 4),
        s = j % 2 ? 1 : -1
      rule(left, top + 1, len, leaf[t - 1])
      rule(left, top, len, leaf[t])
      rule(left + s, top - 1, len - 1, leaf[t])
      if (r(0, 2) === 0) rule(left + s, top - 2, len - 1, leaf[t + 1])
    }
  }
  // A warm edge on the upper leaves.
  for (let j = 0; j < 20; j++) {
    const u = r(-14, 13),
      v = y - 18 + r(-2, 2) + Math.floor(0.033 * u * u)
    const h = u > 0 ? 1 : -1
    rule(x + u, v, 3, leaf[4])
    rule(x + u + h, v - 1, 3, leaf[5])
    rule(x + u + 2 * h, v - 2, 2, leaf[6])
  }
  for (let j = 0; j < 6; j++) {
    const u = x + r(16, 24) * (j % 2 ? 1 : -1),
      v = y + r(-5, 6)
    rule(u, v, 2, leaf[4])
    dot(u + 1, v - 1, leaf[5])
  }
  for (let j = 0; j < 35; j++) {
    const a = x + r(-26, 26),
      b = 174 + r(-2, 3)
    line(a, b, a + r(-3, 3), b - r(1, 7), leaf[r(1, 4)])
    if (j % 9 === 0) rule(a, b - 6, 2, 0xffb655)
    if (j % 11 === 0) rule(a, b - 7, 3, sun)
  }
}

const stampFruit = `
..000..
.02220.
0223220
0122110
0111110
.01110.
..000..`
const clusters = [
  [-4, -4],
  [4, -4],
  [0, 2],
]
const long = [
  [-5, -6],
  [4, -6],
  [-4, 1],
  [4, 1],
  [0, 7],
]
const star = `
......##......
.....#ss#.....
.....#ss#.....
....#ssss#....
...#ssggss#...
.##ssggggss##.
#sssggggggsss#
#sssggggggsss#
.##ssggggss##.
...#ssggss#...
....#ssss#....
.....#ss#.....
.....#ss#.....
......##......`
export function fruit(p, i, ready, policy, normal = false) {
  const { x, y } = plants[i]
  const c = !ready ? unripe : normal ? sunny : matched
  const paint = ready ? policy : 'hue'
  const pattern = paint === 'shape' ? long : clusters
  p.line(x - 5, y - 9, x, y - 6, 0x23402c, 2)
  p.line(x, y - 6, x + 3, y - 11, 0x23402c, 2)
  if (paint === 'edge') {
    for (const [a, b] of pattern) p.oval(x + a, y + b, 4, 4, sun)
  }
  for (const [a, b] of pattern) p.stamp(x + a - 3, y + b - 3, stampFruit, c)
  if (paint === 'star') {
    p.stamp(x + 3, y - 21, star, { '#': ink, s: sun, g: 0xffc946 })
  }
}

// A separate tag points to a chosen plant. Change draw order to challenge both messages.
export function chosen(p, i) {
  const { x, y } = plants[i]
  p.stamp(
    x - 5,
    y - 22,
    `
.###########.
#wwwwwwwwwww#
#wwwwwwwwwww#
#wwbbbbbbbww#
#wwbbbbbbbww#
#wwwwwwwwwww#
.##wwwwwww##.
...#wwwww#...
....#www#....
.....#w#.....
......#......`,
    { '#': ink, w: 0xffeed1, b: 0x217b98 },
  )
}
export function cover(p, i, wind = 0, reverse = false) {
  const { x, y } = plants[i]
  const { line, rule } = p
  const s = (i % 2 ? 1 : -1) * (reverse ? -1 : 1)
  const r = random(37 + 13 * i)
  const end = x + s * (14 - wind * 5),
    top = y + 16 - wind * 6 + r(-1, 2)
  line(x + 20 * s, 170, end, top, leaf[0], 2)
  line(x + 20 * s, 170, end, top, leaf[4])
  for (let j = 0; j < 4; j++) {
    const a = end + Math.round(((x + 20 * s - end) * j) / 5),
      b = top + Math.round(((170 - top) * j) / 5),
      t = s * (j % 2 ? -1 : 1)
    for (const [k, z, l] of [
      [-1, 3, 8],
      [1, 2, 7],
    ]) {
      const h = (j % 2 ? z : z + 1) + r(0, 2)
      const u = a + t * k * (l - r(0, 2))
      line(a, b, u, b - h, leaf[0], 2)
      line(a, b - 1, u, b - h - 1, leaf[2], 2)
      line(a, b - 2, u, b - h - 2, leaf[4], 2)
      rule(u, b - h - 2, 3, leaf[5])
    }
  }
}

const glyph = [
  '010 110 010 010 111',
  '110 001 010 100 111',
  '110 001 010 001 110',
  '101 101 111 001 001',
  '111 100 110 001 110',
  '011 100 111 101 111',
]
function stake(p, i) {
  const { x } = plants[i]
  const { dot, box, rule, oval } = p
  const y = 187
  oval(x - 3, y + 12, 13, 2, 0xaf5c40)
  box(x - 2, y - 6, 5, 18, 0x5c3640)
  box(x + 1, y - 6, 1, 18, 0xb05b36)
  box(x - 10, y - 7, 21, 15, 0x482d3f)
  box(x - 9, y - 8, 19, 17, 0x482d3f)
  box(x - 9, y - 7, 19, 13, 0x9b5032)
  box(x - 8, y - 6, 17, 12, 0x6a3a33)
  rule(x - 9, y - 7, 19, 0xffc768)
  rule(x - 9, y + 5, 19, 0xb36b40)
  for (const k of [-7, 7]) dot(x + k, y - 1, 0xffbe69)
  glyph[i].split(' ').forEach((bits, j) => {
    for (let k = 0; k < 3; k++) if (bits[k] === '1') box(x - 3 + k * 2, y - 5 + j * 2, 2, 2, sun)
  })
}

let garden
export function base() {
  if (!garden) {
    const p = landscape()
    for (let i = 0; i < 6; i++) shrub(p, i)
    for (let i = 0; i < 6; i++) stake(p, i)
    garden = p.pixels
  }
  return new Uint32Array(garden)
}
export function render({
  ripe = 42,
  policy = 'star',
  normal = false,
  marks = 0,
  wind = 0,
  reverse = false,
  late = true,
  bw = false,
} = {}) {
  const p = paint(base())
  plants.forEach((plant, i) => {
    const marked = marks & (1 << i)
    if (marked && !late) chosen(p, i)
    fruit(p, i, Boolean(ripe & (1 << i)), policy, normal)
    cover(p, i, wind, reverse)
    if (marked && late) chosen(p, i)
  })
  return bw ? copyInGray(p.pixels) : p.pixels
}
