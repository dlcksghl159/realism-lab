import { circle, clamp, dot, fill, linear, pose, radial, ring, segment, smooth, stroke, surface } from './paint.mjs'

const diameter = 24
const flange = 8.5
const silk = 10.95
const label = 6.95

// A turned bobbin with a wider foot. The visible shoulder of the winding
// sits just below the upper cap. Lathe lines and wound silk are concentric.
// The window reflection and the bevel light are fixed in room coordinates.
function endGrain(c, r) {
  dot(c, 0, 0, r, linear(c, -r, -r * .6, r, r * .6,
    '#ffe3a4', '#c88141', '#914926', '#692c17', '#853716'))
  ring(c, r - .11, .13, linear(c, -r, -.5 * r, r, .5 * r,
    '#fffbce', '#ebb563', '#732a0c', '#43191b'))
  dot(c, 0, 0, r - .3, linear(c, -r, -r * .8, r, r * .8,
    '#ffc67d', '#fff0c9', '#f1ad5b', '#b75b20', '#d88232'))
  dot(c, 0, 0, r - .67, linear(c, -.9 * r, -.3 * r, .6 * r, r,
    '#ffe0a3', '#edb166', '#cd753b'))
  for (let i = 0; i < 9; i++) {
    ring(c, r - .49 - i * .16, .04 + .014 * (i % 3), i % 2 ? '#8a42143c' : '#fff1bd56')
  }
  ring(c, r - .94, .11, '#812e1266')
  ring(c, r - 1.04, .09, '#ffe8aeab')
}

function bobbin() {
  const c = surface(520, 520)
  c.setTransform(20, 0, 0, 20, 260, 260)
  endGrain(c, diameter / 2)
  ring(c, silk + .17, .76, radial(c, 0, 0, silk + .55,
    '#5c2119', [.94, '#492018'], '#73231200'))
  dot(c, 0, 0, silk, '#073339')
  const thread = linear(c, -10, -4, 10, 4,
    '#4bbab0', '#16968f', '#086963', '#249e90', '#096868', '#0b7b81', '#14686e')
  const shimmer = linear(c, -5, 10, 5, -10,
    '#63cfc5aa', '#62d5cd66', '#b8ffebed', '#76d4ca4d', '#e0ffeda1')
  for (let i = 0; i < 10; ++i) {
    const r = silk - i * .246 - .14 + .016 * Math.sin(i * 2.91)
    ring(c, r, i % 3 ? .216 : .231, thread)
    ring(c, r + .014, i % 4 ? .072 : .091, shimmer)
  }
  ring(c, 9.65, 2.6, radial(c, 0, 0, 11,
    '#101323eb', [.77, '#130d1ede'], [.84, '#1b0a1d58'], [.94, '#07172400'], '#09313c7d'))
  dot(c, .26, .13, flange + .64, radial(c, .26, .13, flange + .64,
    '#2c0d0c', [.84, '#2c0d0c'], '#230d0a00'))

  endGrain(c, flange)
  ring(c, label + .04, .2, '#94431e')
  dot(c, 0, 0, label, linear(c, -5, -6, 6, 5, '#fff4d1', '#ffe7bc', '#f3c282'))
  ring(c, label - .08, .1, '#fff7d7')
  ring(c, 6.45, .09, '#b2623a')
  ring(c, 6.17, .24, '#88321f')
  ring(c, 5.83, .06, '#b9753f')
  ring(c, 2.92, .09, '#b26536')
  ring(c, 2.72, .11, '#b26536')
  dot(c, 0, 0, 2.34, '#873811')
  dot(c, 0, 0, 2.23, linear(c, -2, -.7, 1, 1,
    '#ffdf99', '#eab064', '#b45b21', '#803215'))
  ring(c, 1.79, .48, linear(c, -1.55, -.8, 1.7, .9,
    '#5a2112', '#aa4b1b', '#fda955', '#ffe0a1'))
  dot(c, 0, 0, 1.5, radial(c, -.45, -.35, 2.06,
    '#11090e', '#1d0c0d', '#311311', '#793615'))
  return c.canvas
}

// Only the tie moves under yaw. Its fold and edge light follow the window.
function marker(c, yaw, tie) {
  pose(c, 0, 0, -yaw)
  c.clip(circle(0, 0, silk))
  const dx = Math.cos(yaw) - .5 * Math.sin(yaw)
  const dz = Math.sin(yaw) + .5 * Math.cos(yaw)
  pose(c, dx * .21, dz * .21)
  stroke(c, tie, '#4d120b99', .31)
  fill(c, tie, '#351315c9')
  c.restore()

  fill(c, tie, linear(c, 3, 0, 11, 0,
    '#df221d', '#ff4530', '#fd3320', [.60, '#eb200f'], [.64, '#ff6c41'],
    [.695, '#92101a'], [.75, '#b31718'], [.96, '#f63018'], '#ad1221'))
  c.clip(tie)
  fill(c, tie, linear(c, 0, -2.18, 0, 2.19,
    '#9d1018b8', [.12, '#ffcca95c'], [.48, '#ff632415'], [.57, '#7e071338'],
    [.76, '#f74e1e19'], [.9, '#ffb47444'], '#770014dc'))
  fill(c, tie, linear(c, 7 - dx * 5, -dz * 5, 7 + dx * 5, dz * 5,
    '#ffdc976e', '#ffcd9e00', '#52061d70'))
  for (let i = -12; i <= 12; ++i) {
    segment(c, 3, i * .125, 11, i * .125 + .14, i % 2 ? '#ffde8c3b' : '#92010f3b', .055)
  }
  c.lineCap = 'round'
  for (const sign of [-1, 1]) {
    for (let x = 3.78; x < 10.76; x += 1.06) {
      const y = sign * 1.65
      segment(c, x, y, x + .58, y, '#951711b8', .27)
      segment(c, x, y - .035, x + .54, y - .035, '#ffe199', .13)
    }
  }
  c.restore()
}

// The projected cylinder is a capsule whose axis is the projection of the
// centre line. Precompute distance and caster height for the nearest point.
// Moving the base changes only the penumbra and the offset of this texture.
function projection() {
  const w = 272, h = 232
  const c = surface(w, h)
  const pixels = c.createImageData(w, h)
  const distance = new Float32Array(w * h)
  const softness = new Float32Array(w * h)
  for (let i = 0; i < distance.length; ++i) {
    const x = (i % w + .5) / 4 - 24
    const z = (Math.floor(i / w) + .5) / 4 - 24
    const y = clamp((x * .72 + z * .36) / ((.72 ** 2 + .36 ** 2) * 26)) * 26
    distance[i] = 12 - Math.hypot(x - .72 * y, z - .36 * y)
    softness[i] = .42 + y * .17
    pixels.data[4 * i] = 17
    pixels.data[4 * i + 1] = 9
    pixels.data[4 * i + 2] = 19
  }
  let previous
  return (ctx, altitude) => {
    if (altitude !== previous) {
      const darkness = 141 - .74 * altitude
      for (let i = 0; i < distance.length; ++i) {
        const halfWidth = softness[i] + .17 * altitude
        pixels.data[i * 4 + 3] = darkness * smooth(.5 + .5 * distance[i] / halfWidth)
      }
      c.putImageData(pixels, 0, 0)
      previous = altitude
    }
    ctx.drawImage(c.canvas, .72 * altitude - 24, .36 * altitude - 24, w / 4, h / 4)
  }
}

export function makeReel() {
  // Downsample in 2:1 steps. This keeps the close-spaced windings smooth
  // on small displays even when the browser only uses bilinear filtering.
  const levels = [bobbin()]
  for (const size of [260, 130, 65]) {
    const smaller = surface(size, size)
    smaller.drawImage(levels.at(-1), 0, 0, size, size)
    levels.push(smaller.canvas)
  }
  const tie = new Path2D('M3.1 -2.08 Q5.8 -2.18 8.36 -2.02 L11.1 -2.1 V2.04 L8.46 2.12 Q5.7 1.99 3.12 2.14 L4.06 .12 Z')
  const shadow = projection()
  const contact = surface(420, 420)
  dot(contact, 210, 210, 210, radial(contact, 210, 210, 210,
    '#1a0910bf', [12 / 14, '#18080fbf'], [12.3 / 14, '#1a091072'],
    [12.9 / 14, '#1a091027'], '#1a091000'))

  return function drawReel(c, { x = 0, z = 0, h = 0, yaw = 0, marked = true,
    cast = true, castH = h, contact: grounded = true, contactH = h }, scale) {
    pose(c, x, z)
    if (cast) shadow(c, castH)
    if (grounded && contactH < 3) {
      c.globalAlpha = 1 - smooth(contactH / 3)
      c.drawImage(contact.canvas, -14, -14, 28, 28)
      c.globalAlpha = 1
    }
    const level = Math.min(3, Math.max(0, Math.floor(Math.log2(20 / scale) + .21)))
    c.drawImage(levels[level], -13, -13, 26, 26)
    if (marked) marker(c, yaw, tie)
    c.restore()
  }
}
