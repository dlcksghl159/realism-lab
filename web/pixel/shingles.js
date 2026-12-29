import { roofs, height } from './route.mjs'
import { paper, ink, dice, letter } from './paint.js'
const inkBlue = '#101127',
  shade = '#191935',
  purple = '#342c56',
  teal = '#607698',
  rim = '#ffcf8f',
  glowGold = '#ff9a60'

function tree(g, x, y, h, r) {
  const { box, stroke, disk, dot } = ink(g)
  box(x - 1, y - 13, 3, 12, inkBlue)
  for (const side of [-1, 1]) {
    stroke(x, y - 3, x + side * 7, y - h * 0.71, inkBlue, 2)
    stroke(x + side * 3, y - h * 0.53, x + side * 15, y - h * 0.8, inkBlue)
  }
  for (let i = 0; i < 21; i++) {
    const dx = r(-h, h),
      u = Math.round(y - h + Math.abs(dx) * 0.48 + r(-6, 5))
    const a = r(4, 9),
      b = r(4, 8)
    disk(x + dx, u, a, b, '#191831')
    disk(x + dx, u - 2, a - 1, b - 1, '#253058')
    for (let j = 0; j < 6; j++) {
      const k = r(-a + 1, a - 1),
        q = u - b - 1 + Math.round(k * k * 0.067) + r(-2, 2)
      box(x + dx + k, q, 2, 2, '#273c5d')
      dot(x + dx + k, q - 1, r(0, 3) ? '#495480' : '#996581')
    }
  }
}
function plant(g, x, y, r) {
  const { stroke, dot, box } = ink(g)
  const n = r(2, 5)
  box(x - n, y - 4, 2 * n, 4, shade)
  box(x - n - 1, y - 5, 2 * n + 2, 1, '#9e4c57')
  box(x - n + 1, y - 4, 1, 3, '#be6354')
  box(x - n + 2, y - 4, 2 * n - 3, 3, '#87424c')
  for (let j = 0; j < 10; j++) {
    const a = x + r(-n - 2, n + 2),
      b = y - r(6, 14)
    stroke(x, y - 5, a, b, '#214354')
    box(a, b, 2, 3, r(0, 4) ? '#357269' : '#91aa73')
    dot(a, b - 1, j % 3 ? '#5d9974' : '#fb9675')
  }
}
function lamp(g, x, y, bright) {
  const { glow, dot, stroke, box, disk } = ink(g)
  box(x - 2, y - 8, 5, 15, inkBlue)
  box(x, y - 14, 1, 10, inkBlue)
  disk(x, y, 5, 6, inkBlue)
  disk(x, y, 4, 5, bright ? '#c9443c' : '#9b374b')
  box(x - 2, y - 5, 5, 11, bright ? '#ff743e' : '#d55052')
  for (let i = -3; i < 4; i += 2) box(x - 4, y + i, 9, 1, '#ed544399')
  box(x - 2, y - 4, 1, 7, bright ? '#ffdc8a' : '#f48162')
  box(x - 2, y + 6, 5, 2, inkBlue)
  box(x, y + 8, 1, 3, '#d2584c')
  glow(x, y, 16, bright ? '#ffae4080' : '#ff6a3737')
}
function windowpane(g, x, y, w, r, warm) {
  const { box, dot, glow } = ink(g)
  const t = warm ? '#f09262' : '#41406b'
  const edge = warm ? '#ffbe69' : '#5a507b'
  box(x - 2, y - 1, w + 3, 24, inkBlue)
  box(x, y, w, 22, t)
  box(x, y, w, 6, warm ? '#ffd781' : '#624e74')
  box(x, y + 7, w, 2, edge)
  for (let j = 1; j < w - 3; j += 5) {
    const h = r(4, 10)
    box(x + j, y + 22 - h, 5, h, warm ? '#c86b51' : '#37345e')
    if (j % 2) box(x + j + 1, y + 17 - h, 2, 6, warm ? '#c86b51' : '#37345e')
  }
  for (let j = 3; j < w; j += 4) box(x + j, y, 1, 22, '#302038')
  box(x, y + 6, w, 1, '#3f2534')
  box(x, y + 13, w, 2, '#3f2534')
  box(x - 1, y + 22, w + 2, 1, '#904450')
  if (warm) {
    box(x + 1, y + 1, 2, 5, '#fff5ac')
    glow(x + w * 0.5, y + 8, 18, '#ec864429')
  }
}
function vent(g, x, y, h) {
  const { box, stroke } = ink(g)
  box(x - 4, y - h, 9, h, shade)
  box(x - 3, y - h, 2, h, '#714768')
  box(x - 5, y - h, 11, 3, inkBlue)
  box(x - 5, y - h, 11, 1, '#db815c')
  box(x - 3, y - h + 4, 6, 2, inkBlue)
  box(x + 1, y - h + 4, 1, 2, '#854e5a')
  box(x - 6, y - 3, 12, 3, inkBlue)
}
function tiles(g, roof, r) {
  const { x, end, y, index } = roof,
    w = end - x
  const { box, dot, stroke } = ink(g)
  const style = index % 3
  const top = ['#57567c', '#2c616b', '#aa5364'][style]
  const light = ['#9590a5', '#649592', '#ed8967'][style]
  const col = ['#373659', '#224358', '#773d56'][style]
  const dark = ['#242543', '#182c46', '#402644'][style]
  // The bright lip and the two outer caps are the exact collision limits.
  box(x + 4, y + 10, w - 8, height - y, shade)
  for (let j = x + 10; j < end - 28; j += 25) windowpane(g, j, y + 22, 17, r, r(0, 8) > 1)
  box(x + 4, y + 16, w - 8, 6, inkBlue)
  box(x + 4, y + 16, w - 8, 1, '#4c294a')
  box(x + 4, y + 22, w - 8, 2, '#120c23c0')
  for (let j = x + 5; j < end - 10; j += 25) {
    box(j, y + 14, 4, height - y, inkBlue)
    box(j, y + 21, 1, height - y, '#633953')
    box(j - 1, y + 19, 7, 3, inkBlue)
    box(j, y + 20, 4, 1, '#653656')
  }
  for (let v = y + 47; v < height; v += 9) {
    box(x + 6, v, w - 12, 1, '#3a2748')
    box(x + 6, v + 1, w - 12, 2, '#0e1024')
  }
  box(x + 6, y + 45, w - 12, 3, inkBlue)
  box(x + 5, y + 46, w - 10, 1, '#78435a')
  // Tile ribbing at an angle. Dark undersides keep the footing legible at dusk.
  box(x, y, w, 15, inkBlue)
  box(x + 1, y + 1, w - 2, 11, col)
  for (let j = x + 3; j < end - 6; j += 7) {
    stroke(j + 1, y + 2, j - 2, y + 11, dark, 4)
    stroke(j + 1, y + 2, j - 2, y + 10, top, 3)
    stroke(j + 1, y + 2, j - 1, y + 9, light)
    box(j + 2, y + 4, 3, 1, col)
    box(j, y + 8, 3, 1, col)
    box(j - 2, y + 11, 5, 3, dark)
    box(j - 1, y + 11, 3, 1, light)
    dot(j, y + 12, top)
  }
  box(x + 1, y + 1, w - 2, 1, '#c07368')
  box(x, y, w, 1, rim)
  for (let j = x + 3; j < end - 2; j += 6) box(j, y, r(1, 4), 1, '#ffab6e')
  for (let j = x + 2; j < end - 7; j += 12) {
    box(j, y + 15, 5, 3, inkBlue)
    box(j + 1, y + 15, 3, 1, '#8f5355')
  }
  for (const e of [x, end - 4]) {
    box(e, y, 4, 12, inkBlue)
    box(e, y, 4, 2, '#ffecad')
    box(e, y + 2, 4, 1, '#cc7660')
    box(e + 1, y + 3, 2, 5, top)
  }
  for (let j = x + 28; j < end - 13; j += 48) {
    if (r(0, 4)) lamp(g, j, y + 30, r(0, 1))
  }
  if (index === 0 || index % 3 === 0) {
    // Rain chain and a little shop curtain.
    const a = x + Math.floor(w * 0.48)
    box(a - 16, y + 21, 36, 2, inkBlue)
    for (let i = 0; i < 4; i++) {
      box(a - 14 + i * 8, y + 22, 7, 12, '#9c3145')
      box(a - 14 + i * 8, y + 23, 1, 11, '#c6444b')
      box(a - 13 + i * 8, y + 25, 4, 4, '#ef905b')
      box(a - 12 + i * 8, y + 26, 2, 2, '#9c3145')
    }
  }
  box(x + 6, y + 19, 2, height - y, inkBlue)
  box(end - 9, y + 20, 3, height - y, inkBlue)
  box(end - 8, y + 21, 1, height - y, '#754561')
  for (let j = y + 24; j < height; j += 12) box(end - 9, j, 4, 2, inkBlue)
}
function pole(g, x, y, h, w, lampOn = true) {
  const { box, stroke, dot, cord } = ink(g)
  const top = y - h
  box(x - 2, top, 5, h, inkBlue)
  box(x - 2, top, 1, h, '#995962')
  box(x - 1, top, 2, h, '#483253')
  box(x - 7, top + 3, w + 8, 3, inkBlue)
  box(x - 6, top + 3, w + 6, 1, '#be715c')
  stroke(x + 1, top + 12, x + 9, top + 5, inkBlue, 2)
  box(x - 4, top + 17, 9, 2, inkBlue)
  for (let k = 2; k < 16; k += 6) {
    box(x - 2, y - k, 5, 2, inkBlue)
    box(x - 2, y - k - 1, 4, 1, '#856076')
  }
  if (lampOn) lamp(g, x + w - 4, top + 17, true)
  else {
    for (let k = -4; k < w; k += 4) {
      box(x + k, top - 1, 2, 4, shade)
      box(x + k, top, 3, 1, '#dd8b64')
    }
  }
}
export function town() {
  const im = paper(roofs.at(-1).end, height),
    g = im.getContext('2d'),
    r = dice(3997)
  const { box, stroke, disk, cord, dot } = ink(g)
  for (const roof of roofs) {
    const { x, y, end, index: k, mail } = roof
    const w = end - x
    if (k % 3 === 0) {
      tree(g, x + (k === 0 ? 140 : w - 49), y, 25, r)
      pole(g, end - 32, y, 52, 19)
      cord(end - 32, y - 46, end + 102, y - 38, 13, '#241d41')
    }
    if (k % 3 === 1) {
      pole(g, x + 28, y, 39, 14, false)
      vent(g, x + 47, y, 19)
      box(x + 25, y - 47, 1, 11, shade)
      box(x + 23, y - 47, 5, 1, '#8a6285')
    }
    if (k % 3 === 2 && mail < 0) {
      tree(g, end - 39, y, 16, r)
      for (let a = x + 17; a < end - 18; a += 12) {
        box(a, y - 15, 2, 15, '#302345')
        box(a, y - 14, 1, 12, '#845478')
      }
      box(x + 13, y - 16, w - 23, 2, inkBlue)
      box(x + 15, y - 17, w - 27, 1, '#f69e69')
      box(x + 17, y - 8, w - 33, 1, purple)
    }
    if (k === 7) tree(g, x + 44, y, 17, r)
    if (k === 0) {
      pole(g, 33, y, 63, 22)
      cord(0, y - 66, 33, y - 59, 3, inkBlue)
      cord(33, y - 59, 164, y - 48, 13, inkBlue)
      cord(33, y - 54, 164, y - 46, 17, '#251d3a')
      for (let q = 0; q < 7; q++) {
        box(34 + q * 2, y - 60, 1, 3, '#221a37')
      }
      box(17, y - 21, 20, 12, inkBlue)
      box(18, y - 20, 18, 10, '#a73546')
      box(19, y - 19, 16, 8, '#eb5943')
      letter(g, 27, y - 15)
      box(20, y - 9, 2, 10, inkBlue)
      vent(g, 128, y, 12)
    }
    if (k === 12) {
      pole(g, end - 91, y, 50, 22)
      for (let a = 0; a < 4; a++) lamp(g, end - 79 + a * 21, y - 17 - a * 2, true)
    }
    const left = k === 0 ? 8 : x + 10
    for (let b = left; b < left + 11; b += 7) plant(g, b, y, r)
    if (k % 3 === 1 || k === 0) {
      plant(g, end - 16, y, r)
      plant(g, end - 24, y, r)
    }
    if (k % 3 !== 1 && k > 0 && mail < 0) vent(g, x + w * 0.45, y, 11)
    tiles(g, roof, r)
  }
  return im
}

export function post(g, x, y, delivered, t) {
  const { box, dot, glow, stroke } = ink(g)
  box(x - 4, y - 4, 9, 4, inkBlue)
  box(x - 2, y - 22, 5, 19, inkBlue)
  box(x - 1, y - 19, 2, 15, '#976363')
  box(x - 8, y - 24, 17, 14, inkBlue)
  box(x - 7, y - 25, 15, 15, inkBlue)
  box(x - 6, y - 26, 13, 2, inkBlue)
  const col = delivered ? '#349679' : '#e54844'
  box(x - 7, y - 22, 15, 10, col)
  box(x - 6, y - 24, 13, 4, col)
  box(x - 5, y - 25, 11, 1, '#ffd076')
  box(x - 6, y - 21, 13, 1, '#ffbc5a')
  box(x - 5, y - 19, 11, 3, inkBlue)
  box(x - 2, y - 15, 5, 2, '#ffdf8e')
  box(x + 6, y - 20, 1, 8, '#902c44')
  box(x - 8, y - 12, 17, 1, '#682742')
  box(x + 8, y - 31, 1, 13, inkBlue)
  box(x + 8, y - 31, 7, 5, inkBlue)
  box(x + 9, y - 30, 5, 3, delivered ? '#62dfbd' : '#ffbf64')
  const a = y - 38 + Math.round(Math.sin(t * 0.067) * 2)
  if (delivered) {
    box(x - 5, y - 41, 12, 9, inkBlue)
    stroke(x - 3, y - 37, x - 1, y - 35, '#86f9ca', 2, 1)
    stroke(x - 1, y - 35, x + 3, y - 39, '#86f9ca', 2, 1)
  } else {
    glow(x, a, 21, '#ffb348e0')
    letter(g, x, a)
    for (let i = -1; i <= 1; i++) box(x - 2 + i + 1, a + 8 + i, 3 - 2 * i, 1, '#ffdf73')
  }
}
