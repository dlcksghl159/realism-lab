/** First light over the valley. This layer stays fixed while a plant changes. */
import { paint, mix, random, W, H } from './paint.mjs'
const round = Math.round

function bank(p, r, x, y, size, high, low) {
  const { rule, oval } = p
  for (const [dx, h] of [
    [-34, 2],
    [-23, 3],
    [-11, 7],
    [7, 13],
    [20, 6],
    [30, 5],
    [36, 3],
  ]) {
    const cx = x + round((dx * size) / 10),
      top = round((h * size) / 10)
    oval(cx, y - top + 1, round(((h + 6) * size) / 10), top, high)
    oval(cx - 3, y - top + 3, round(((h + 6) * size) / 10), top, low)
  }
  for (let j = 0; j < 15; j++) {
    const xx = x + (r(-55, 28) * size) / 10
    rule(round(xx), y + r(-2, 4), r(6, 32), j % 4 === 0 ? high : low)
  }
}

function sky(p) {
  const { rule, oval, box, dot, inkPath } = p,
    r = random(499)
  const top = 0x549caa
  for (let y = 0; y < 98; y++) {
    const u = Math.min(1, y / 79)
    const c =
      u < 0.36
        ? mix(top, 0x9ac8bc, u / 0.36)
        : u < 0.72
          ? mix(0x9ac8bc, 0xffca91, (u - 0.36) / 0.36)
          : mix(0xffca91, 0xffab7e, (u - 0.72) / 0.28)
    rule(0, y, W, c)
  }
  for (let i = 0; i < 144; i++) {
    const x = r(0, W - 3),
      y = r(0, 71),
      a = p.pixels[y * W + x],
      v = r(1, 4)
    rule(x, y, r(1, 21), mix(a, 0xfff0b3, v / 55))
  }
  // Fuse the dawn into the surrounding sky before placing clouds.
  for (let y = 0; y < 90; y++)
    for (let x = 174; x < 339; x++) {
      const q = ((x - 256) / 79) ** 2 + ((y - 48) / 52) ** 2
      if (q < 1) dot(x, y, mix(p.pixels[y * W + x], 0xffdf9d, (1 - q) ** 3 * 0.8))
    }
  bank(p, r, 63, 31, 11, 0xffdfb9, 0xf4beb1)
  bank(p, r, 147, 41, 6, 0xffe4bb, 0xebc4ac)
  bank(p, r, 348, 35, 10, 0xffe0b0, 0xeab1a4)
  for (let i = 0; i < 26; i++) {
    const y = r(33, 74)
    rule(r(30, 334), y, r(2, 34), y < 50 ? 0xffe5b7 : 0xffde9e)
  }
  oval(256, 46, 25, 25, 0xffda96)
  oval(256, 46, 23, 23, 0xffeda7)
  oval(256, 46, 22, 22, 0xfff6c9)
  for (const [x, y, w] of [
    [209, 51, 35],
    [221, 49, 17],
    [228, 53, 43],
    [255, 59, 56],
    [254, 60, 35],
    [199, 62, 56],
    [222, 64, 74],
    [282, 44, 18],
  ])
    rule(x, y, w, 0xffd18c)
  bank(p, r, 182, 55, 6, 0xffecb6, 0xfab694)
  bank(p, r, 333, 60, 8, 0xffdd99, 0xf1a481)
  // A flight low enough to cross a band of cloud.
  for (const [x, y, d] of [
    [182, 23, 4],
    [194, 18, 3],
    [208, 20, 2],
    [217, 26, 2],
    [196, 28, 2],
  ]) {
    inkPath(0x3e6671, x - d, y - 2, x - 1, y - 1, x, y, x + 1, y - 1, x + d, y - 2)
    if (d === 4) box(x - 1, y - 1, 3, 1, 0x3e6671)
  }
}

function hills(p) {
  const r = random(1003)
  function ridge(knots, dark, light, fracture, trees) {
    for (let i = 2; i < knots.length; i += 2) {
      const [a, b, c, d] = knots.slice(i - 2, i + 2)
      const edge = c <= 256 ? b < d : b > d
      let step = 0
      for (let x = a; x < c; x++) {
        if (r(0, 4) === 0) step = r(-1, 1)
        const y = round(b + ((d - b) * (x - a)) / (c - a)) + step
        const span = edge
          ? round((0.5 + 0.25 * Math.sin(x / 4)) * (fracture + 5)) + r(-1, 2)
          : r(0, fracture >> 2)
        p.box(x, y, 1, 125 - y, dark)
        p.box(x, y, 1, span, light)
        if (trees && r(0, 2) === 1) {
          const h = r(1, trees)
          p.box(x, y - h, 1, h, edge ? light : dark)
          if (h > 3) p.box(x - 1, y - h + 3, 3, h - 2, dark)
        }
        if (edge && r(0, 8) === 0) p.line(x, y + 1, x + (c > 256 ? 4 : -4), y + span + 4, light, 2)
      }
    }
  }
  ridge(
    [
      0, 48, 48, 55, 89, 34, 136, 64, 171, 43, 197, 49, 215, 65, 247, 72, 267, 68, 281, 60, 301, 51,
      339, 65, 371, 48, 384, 50,
    ],
    0xca9294,
    0xffbb8d,
    9,
    0,
  )
  p.shape(0xffd5ac, 127, 51, 170, 42, 181, 46, 158, 47, 152, 53, 160, 49, 172, 47, 141, 48)
  ridge(
    [
      0, 65, 44, 37, 73, 57, 103, 61, 140, 42, 162, 55, 190, 71, 220, 78, 242, 83, 288, 73, 302, 66,
      322, 45, 337, 49, 373, 34, 384, 45,
    ],
    0xad8593,
    0xf5a788,
    13,
    2,
  )
  ridge(
    [
      0, 63, 78, 68, 130, 56, 172, 76, 222, 87, 238, 85, 264, 89, 299, 78, 325, 71, 339, 59, 351, 56,
      365, 53, 384, 40,
    ],
    0x817793,
    0xc88987,
    7,
    2,
  )
  ridge(
    [
      0, 81, 64, 71, 91, 48, 105, 54, 133, 74, 159, 80, 196, 88, 235, 91, 280, 91, 309, 84, 339, 74,
      384, 54,
    ],
    0x686b84,
    0xa07982,
    5,
    4,
  )
  // Draw water across the valley. Its two banks converge just below the sun.
  for (let j = 0; j < 36; j++) p.rule(0, 91 + j, W, mix(0xf2ab83, 0x559697, Math.min(1, j / 21)))
  for (let i = 0; i < 320; i++) {
    const x = r(28, 371),
      y = r(91, 119)
    const c =
      Math.abs(x - 254) < r(9, 44) ? [0xffdfa0, 0xffbd89, 0xffefb0] : [0xbc9c97, 0x82b6ad, 0xffc698]
    p.rule(x, y, r(1, 15), c[r(0, 2)])
  }
  for (let j = 0; j < 13; j++) p.rule(250 + r(-1 - j, 2 + j), 91 + j, r(4, 12), 0xffeda9)
  p.shape(0x486479, 302, 94, 354, 78, 384, 64, 384, 104, 284, 100, 267, 96)
  p.rule(265, 96, 60, 0x686b84)
  p.shape(0x446b7e, 0, 54, 70, 64, 160, 81, 214, 93, 136, 99, 0, 104)
  for (let i = 0; i < 98; i++) {
    let x = r(89, 196),
      y = round(76 + (x - 111) * 0.16)
    p.oval(x, y, r(1, 6), r(1, 4), r(0, 2) ? 0x4b687d : 0x667681)
  }
  for (const [x, y, a] of [
    [185, 95, 8],
    [213, 93, 6],
    [277, 91, 5],
    [286, 90, 5],
    [306, 90, 9],
    [321, 89, 14],
    [331, 87, 6],
  ]) {
    p.box(x, y - 2, a, 3, 0xffc885)
    p.box(x, y - 2, a >> 1, 3, 0xa97679)
    p.shape(0x704e62, x - 1, y - 2, x + 2, y - 4, x + a - 2, y - 4, x + a + 1, y - 2)
    p.box(x + 1, y - 1, 1, 1, 0x543e56)
  }
}

export function fir(p, x, y, h, shadow, lit, r) {
  p.box(x, y - h, 2, h, shadow)
  for (let j = 1; j < h - 2; j += 2) {
    const w = Math.max(1, Math.floor(j * 0.25) + r(-3, 3))
    p.line(x, y - h + j - 1, x + w, y - h + j + 2, x > 250 ? shadow : lit, 2)
    p.line(x, y - h + j - 1, x - w, y - h + j + 2, x > 250 ? lit : shadow, 2)
    p.line(x, y - h + j, x + 1, y - h + j + 3, shadow)
    if (w > 2 && r(0, 2)) p.rule(x - w, y - h + j + 3, w * 2, shadow)
    if (w > 3 && r(0, 2) === 1) p.box(x + (x > 250 ? -1 : 1) * w, y - h + j + 1, 2, 3, lit)
  }
}
export function landscape() {
  const p = paint()
  sky(p)
  hills(p)
  knoll(p, random(218))
  path(p, random(576))
  return p
}
function cottage(p, r) {
  const { box, rule, dot, line, oval, shape, inkPath } = p
  const ink = 0x2e364d,
    umber = 0x704650,
    gold = 0xfeaf62,
    eave = 0x253447
  for (const [x, y, a, b] of [
    [53, 50, 5, 3],
    [48, 44, 7, 4],
    [53, 39, 9, 5],
    [66, 36, 11, 4],
    [78, 33, 8, 3],
    [93, 31, 12, 1],
  ]) {
    oval(x, y, a, b, 0xf7d7b4)
    rule(x - 2, y + b, a + 5, 0xf6c7aa)
  }
  box(49, 49, 10, 32, 0x734c54)
  box(55, 49, 4, 28, 0xcf7a61)
  box(47, 48, 14, 3, ink)
  rule(48, 47, 12, 0xf4aa6c)
  for (let j of [53, 57, 62]) rule(50, j, 6, 0x503f50)
  box(47, 80, 82, 34, ink)
  box(50, 88, 79, 19, 0xd58154)
  box(62, 87, 36, 20, 0x79474c)
  for (let x = 50; x < 127; x += 3) box(x, 85, 1, 24, 0x9c5550)
  for (const x of [52, 69, 87, 101, 123]) {
    box(x - 2, 85, 5, 23, ink)
    box(x + 2, 85, 1, 21, 0xf39a55)
  }
  box(50, 83, 81, 9, 0x623b49)
  box(54, 106, 75, 3, 0x593c48)
  for (const [x, w] of [
    [55, 11],
    [72, 12],
    [90, 8],
    [105, 15],
  ]) {
    box(x - 1, 90, w + 2, 14, umber)
    box(x, 91, w, 11, ink)
    box(x + 1, 92, w - 2, 9, 0xfda450)
    box(x + 1, 94, w - 2, 6, 0xffda76)
    for (let dx = 3; dx < w - 1; dx += 3) box(x + dx, 92, 1, 9, umber)
    rule(x, 97, w, umber)
    rule(x - 1, 102, w + 2, 0xe2814e)
    rule(x - 1, 103, w + 2, ink)
  }
  // Center ridge and the warm plane of the gable.
  shape(umber, 42, 84, 67, 59, 113, 61, 137, 85)
  shape(0xda8258, 98, 84, 115, 63, 132, 84)
  for (const [x, y] of [
    [113, 71],
    [117, 74],
    [121, 78],
    [108, 78],
  ])
    box(x, y, 2, 84 - y, 0x7c4142)
  box(109, 75, 9, 8, ink)
  box(111, 76, 5, 6, 0xffb653)
  box(113, 75, 1, 7, 0x64414a)
  // The tile courses turn up at the ends.
  shape(eave, 29, 78, 46, 75, 63, 59, 115, 59, 106, 79, 102, 87, 46, 86, 36, 83)
  for (let j = 0; j < 22; j++) {
    const left = 63 - round(j * 1.19),
      right = 115 - round(j * 0.75)
    const c = j < 8 ? 0x62506a : j < 13 ? 0x4d445e : 0x3c4059
    rule(left, 60 + j, right - left, c)
  }
  for (let i = 0; i < 13; i++) {
    const x = round(63 + 4 * i)
    const end = round(40 + 4.55 * i)
    line(x, 61, end, 81, 0x363a52, 2)
    line(x + 1, 61, end + 1, 80, i % 3 ? 0x795b69 : 0x916769)
    dot(end, 83, 0xc87c56)
  }
  inkPath(0xc88362, 31, 78, 50, 82, 96, 82, 110, 78)
  inkPath(eave, 33, 80, 47, 84, 92, 84, 105, 82)
  line(59, 57, 115, 57, ink, 3)
  rule(60, 56, 57, 0xffae64)
  box(58, 54, 4, 5, ink)
  box(112, 54, 5, 5, ink)
  box(114, 54, 3, 2, 0xffbd6d)
  // Sun catches the edge of the second, smaller roof.
  shape(ink, 112, 58, 118, 58, 134, 76, 145, 80, 141, 85, 133, 82, 116, 63, 102, 83, 93, 84)
  inkPath(0xffbc69, 116, 57, 124, 66, 136, 76, 145, 79)
  inkPath(0x986064, 115, 59, 132, 79, 143, 82)
  inkPath(gold, 115, 65, 110, 74, 102, 82, 96, 83)
  shape(ink, 98, 83, 109, 84, 134, 82, 142, 79, 139, 86, 100, 88)
  rule(103, 84, 29, 0xb77855)
  for (let x = 70; x < 133; x += 6) box(x, 86, 3, 3, ink)
  // A lantern hangs on the sunward side.
  box(135, 84, 1, 10, ink)
  box(133, 89, 5, 10, ink)
  oval(135, 94, 4, 4, 0xa03b35)
  oval(136, 94, 3, 4, 0xf26033)
  box(135, 92, 2, 5, 0xffc05a)
  rule(133, 90, 5, ink)
  rule(133, 98, 5, ink)
  box(135, 99, 1, 3, 0xf4863c)
  for (let i = 0; i < 26; i++) {
    const x = r(27, 144)
    oval(x, r(109, 113), r(2, 7), r(1, 3), i % 2 ? 0x6d5962 : ink)
  }
}

function knoll(p, r) {
  const { box, rule, line, dot, oval, shape } = p
  const deep = 0x213947,
    medium = 0x286056
  shape(0x334d58, 0, 89, 78, 89, 185, 105, 236, 113, 297, 104, 384, 98, 384, 165, 0, 165)
  for (let j = 0; j < 91; j++) {
    const x = r(-8, 202),
      base = 104 + Math.abs(x - 80) * 0.07
    const h = Math.max(5, r(9, 27) + round((177 - x) / 13))
    fir(p, x, round(base), h, 0x36515b, 0x658067, r)
  }
  for (let j = 0; j < 41; j++) {
    const x = r(297, 395)
    const h = r(7, 19) + round((x - 297) * 0.24)
    fir(p, x, 105, h, 0x305158, 0x6c7d64, r)
  }
  cottage(p, r)
  for (const [x, y, h] of [
    [173, 113, 43],
    [157, 109, 60],
    [145, 115, 41],
    [39, 110, 52],
    [21, 111, 77],
    [346, 105, 57],
    [321, 114, 47],
    [358, 115, 55],
  ]) {
    fir(p, x, y, h, 0x20394a, 0x467564, r)
  }
  for (let i = 0; i < 85; i++) {
    let x = r(0, 384),
      y = 110 + round(4 * Math.sin(x * 0.019 - 2.9)) + (x > 167 && x < 303 ? 8 : 0)
    const a = x > 38 && x < 142 ? r(2, 6) : r(5, 11)
    oval(x, y, a, a, deep)
    oval(x + 2, y - 2, a - 1, Math.max(a - 2, 1), i % 2 ? medium : 0x3e7158)
    for (let k = 0; k < 11; k++) rule(x + r(-a, a), y - r(2, a + 2), r(1, 3), k % 4 ? medium : 0x7e974c)
    rule(x, y - a, 4, 0x839651)
  }
  // Narrow gaps between the rails let the sky fall through.
  for (let j = 0; j < 2; j++) {
    box(0, 108 + 8 * j, W, 4, 0x533945)
    rule(0, 108 + 8 * j, W, 0xde9350)
    for (let x = 1; x < W; x += r(12, 43)) rule(x, 109 + 8 * j, r(3, 16), 0x97504a)
  }
  for (let x = 12; x < W; x += 60) {
    box(x, 102, 6, 25, 0x412f3f)
    box(x + 3, 103, 3, 22, 0x96614b)
    box(x - 1, 102, 8, 3, 0x8b5141)
    rule(x - 1, 102, 8, 0xf5a14f)
  }
}
function path(p, r) {
  const { rule, dot, box, line, shape, oval } = p
  // Morning sun slants across the grass.
  for (let y = 122; y < H; y++) {
    const c =
      y < 136
        ? 0xc9b551
        : y < 150
          ? 0x899341
          : y < 163
            ? 0x507342
            : y < 174
              ? 0x748942
              : y < 182
                ? 0xbbb04b
                : y < 210
                  ? 0xd8934d
                  : 0x9b694c
    rule(0, y, W, c)
  }
  const green = [0x2a5046, 0x387052, 0x6b9445, 0x9d9f43, 0xe1c75b]
  for (let i = 0; i < 1780; i++) {
    const x = r(-3, 383),
      y = r(122, 185)
    const index = y < 136 ? 3 : r(0, 3)
    const c = green[index]
    if (i % 3 !== 0) {
      line(x, y + 1, x + r(-4, 3), y - r(1, 8), c, 1)
      if (i % 11 === 0) box(x, y - 4, 2, 3, green[4])
    } else rule(x, y, r(1, 8), c)
  }
  // Stone sill and shadow around the lower turn.
  for (let x = -3; x < W; ) {
    const w = r(5, 16),
      y = 177 + r(-2, 2)
    oval(x, y, w, 4, 0x70474b)
    oval(x, y - 1, w - 1, 3, 0xab735c)
    rule(x - w + 1, y - 2, w, 0xe4a260)
    x += w + 5
  }
  for (let i = 0; i < 260; i++) {
    const x = r(-5, 383),
      y = r(180, 215)
    rule(x, y, r(2, 17), [0xf3b75e, 0xe39b4d, 0xc67647, 0xfecc79, 0xbd7246][i % 5])
  }
  for (let i = 0; i < 35; i++) {
    const x = r(0, 383),
      y = r(183, 211)
    rule(x - 3, y, 6, 0xb76541)
    rule(x - 2, y - 1, 4, 0xeeaf69)
    rule(x, y - 2, 2, 0xffdb80)
  }
  const trunk = 0x352d43
  for (const [x, y, a] of [
    [7, 14, 7],
    [34, 5, 7],
    [362, 17, 7],
    [373, 47, 15],
  ]) {
    line(x, y, x - 7, y - 12, trunk, a)
  }
  // Two old trees frame the bright part of the valley.
  shape(trunk, 0, 0, 38, 0, 24, 10, 11, 30, 7, 46, 13, 81, 7, 146, 0, 150)
  shape(trunk, 384, 0, 343, 0, 363, 23, 378, 42, 369, 68, 364, 116, 378, 150, 384, 160)
  shape(0x6d4644, 373, 121, 366, 105, 373, 61, 378, 50, 372, 94)
  shape(0x6d4644, 0, 48, 9, 30, 5, 48, 10, 80, 6, 102)
  for (const [u, v, x, y] of [
    [2, 74, 24, 55],
    [371, 68, 344, 36],
    [374, 50, 378, 32],
    [367, 27, 300, 1],
    [7, 43, 43, 6],
    [25, 24, 87, 9],
  ]) {
    const a = round((u + x) / 2),
      b = round((v + y) / 2)
    line(u, v, a, b + 3, trunk, 4)
    line(a, b + 4, x, y, trunk, 2)
    line(a + 5, b + 4, x - 6, y - 7, trunk, 2)
  }
  const palette = [0x1d333d, 0x25483f, 0x36623c, 0x738e3d, 0xbbae4e, 0xf8c451]
  for (const [x, y, w, h] of [
    [9, 5, 48, 32],
    [63, 1, 30, 15],
    [99, -4, 49, 8],
    [5, 42, 13, 15],
    [379, 8, 32, 35],
    [339, 5, 29, 12],
    [310, -4, 27, 7],
    [360, 39, 14, 13],
  ]) {
    oval(x, y, w, h, palette[0])
    for (let i = 0; i < w * 3; i++) {
      const k = r(-w, w)
      const a = x + k,
        b = y + r(-3, 4) + round((h + 1) * Math.sqrt(1 - (k / (w + 1)) ** 2))
      const t = i > 2 * w ? 0 : r(0, 1)
      oval(a, b, r(3, 9), r(2, 7), palette[t])
      for (let j = 0; j < 5; j++) {
        const m = a + r(-7, 7),
          n = b + r(2, 11),
          z = r(0, j === 0 ? 4 : 2)
        rule(m, n, r(1, 4), palette[z])
        rule(m + 1, n - 1, r(2, 3), palette[z + 1])
      }
    }
  }
  for (let i = 0; i < 52; i++) {
    const x = r(0, W - 1),
      y = r(192, 216)
    if (x > 33 && x < 353 && y < 209) continue
    oval(x, y + 3, r(9, 20), r(3, 6), 0x684947)
    for (let j = 0; j < 15; j++) {
      const u = x + r(-8, 8)
      line(u, y + 2, u + r(-6, 6), y - r(1, 10), palette[r(1, 4)], 2)
    }
  }
}
