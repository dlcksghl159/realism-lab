import {
  brass, circle, dot, fill, linear, pose, radial, random, ring, screw, segment,
  shade, stroke, tau
} from './paint.mjs'

function blade(c, side) {
  c.save()
  c.scale(1, side)
  const handle = new Path2D(
    'M2 -1.8 Q-2.5 -3.1 -8 -1.04 L-13.32 .3 Q-14.5 -.33 -15.4 .75 ' +
    'Q-21.1 2.1 -24.1 2.25 C-27.9 -1.19 -39.35 -.65 -42.31 4.88 ' +
    'C-46.49 12.58 -37.39 18.34 -29.1 15.22 C-22.72 12.86 -23.07 7.29 -19.34 6.06 ' +
    'Q-16.31 4.37 -14.1 4.04 Q-12.89 4.64 -12.04 3.69 Q-6 2.42 -2.78 2.99 Q2 3.12 2 1.78 Z')
  handle.moveTo(-26.3, 7.26)
  handle.ellipse(-33.6, 8.14, 7.31, 5.46, -.12, 0, tau)
  const steel = new Path2D(
    'M-5.3 -1.86 Q-2.37 -3.38 1.89 -2.79 C14.44 -3.1 29.76 -3.55 46.75 -4.48 ' +
    'Q37.04 -1.43 4.3 2.59 Q-1.88 3.29 -4.91 2.14 Z')
  shade(c, handle, 2.1, 2.17, 1.09, '#260b0ebf')
  shade(c, steel, .89, .98, .49, '#1a0c11d9')
  fill(c, steel, linear(c, -2, 0, 46, -3.67,
    '#5b5760', '#f1daba', '#a4afb8', '#66798b', '#c5d1d2', '#eec8a4', '#907966'))
  stroke(c, steel, '#392622', .17)
  const facet = new Path2D('M2.3 1.1 Q34 -2.76 46.75 -4.48 Q37.04 -1.43 4.3 2.59 Z')
  fill(c, facet, linear(c, 0, 0, 39, -4, '#9b8168', '#d8d6c6', '#fffde1', '#85888d', '#ffefba'))
  const heel = new Path2D('M3.9 -2.78 Q30.36 -3.5 46.6 -4.48 Q23.47 -2.62 3.86 -1.47 Z')
  fill(c, heel, side > 0 ? '#fff8d3ad' : '#3341529e')
  stroke(c, new Path2D('M3.3 1 Q34 -2.76 46.75 -4.48'), '#4b3634a6', .1)
  const rand = random(83 + 12 * side)
  for (let i = 0; i < 130; ++i) {
    const x = 4 + 35 * rand(), y = 1 - .108 * x - rand() * 3.57 * (1 - x / 44)
    segment(c, x, y, x + 1.7, y - .17, i & 1 ? '#fff7ce56' : '#1b192725', .04)
  }
  const gilt = linear(c, -42, 12, 1.2, -.1, '#92511e', '#f1cb72', '#a06330',
    '#ecd293', '#9d5522', '#edb354', '#8c4f24', '#f0b44a', '#814126', '#ffd282', '#934722')
  fill(c, handle, gilt)
  stroke(c, handle, '#552516', .41)
  c.save()
  c.translate(-.16, -.23 * side)
  stroke(c, handle, '#ffe49bb8', .22)
  c.restore()
  const rim = new Path2D()
  rim.ellipse(-33.59, 8.14, 8.4, 6.6, -.12, 0, tau)
  stroke(c, rim, '#733714b0', .58)
  stroke(c, rim, brass(c, side * .2, -33.59, 8.14), .41)
  const flourish = new Path2D(
    'M-4.8 .37 Q-9.79 -.23 -19.36 3.44 C-25.16 5.09 -24.4 10.1 -27.3 11.54 ' +
    'M-20 3.68 C-15.85 3.77 -17.68 2.44 -13.01 2.24 Q-9.01 1.88 -7.6 .58')
  stroke(c, flourish, '#6e3118b8', .26)
  c.save()
  c.translate(-.1, -.19)
  stroke(c, flourish, '#ffe7a1af', .17)
  c.restore()
  for (let i = 0; i < 5; ++i) {
    const x = -11.3 - i * 2.52, y = .65 + i * .62
    dot(c, x, y, .4, '#6c391d')
    dot(c, x - .12, y - .11, .26, '#f7c871')
  }
  c.clip(handle)
  for (let i = 0; i < 430; ++i) {
    const x = -43 + rand() * 42, y = -.4 + rand() * (x < -23 ? 17 : 7)
    segment(c, x, y, x + rand() * .74, y - rand() * .21,
      rand() < .6 ? '#591b1047' : '#fff5ae77', rand() * .083 + .038)
  }
  c.restore()
}

function shears(c) {
  pose(c, -26, 40.48, -.101)
  blade(c, 1)
  blade(c, -1)
  dot(c, 0, 0, 3.11, '#482719')
  dot(c, 0, 0, 2.9, brass(c, -.101))
  ring(c, 2.44, .12, '#6a371a')
  screw(c, 0, 0, 1.89, -.63)
  c.restore()
}

function thimble(c) {
  pose(c, 58, -44, .39)
  const shell = new Path2D('M-10 -4.8 Q-9.98 -6.79 -8.55 -6.85 L9.14 -8.74 L9.14 8.74 L-8.55 6.85 Q-10 6.64 -10 4.8 Z')
  const metal = linear(c, -.86, -8.24, .73, 8.52, '#622d13', '#d48c37',
    '#f3c471', '#ffe5a0', '#df9e42', '#9d4c1c', '#b7752b', '#5e2c1a', '#cc8137')
  shade(c, shell, 4.61, 6.63, 3.31)
  shade(c, shell, 1.65, 1.38, .69)
  fill(c, shell, metal)
  stroke(c, shell, '#683219', .22)
  const base = new Path2D('M-8.5 -6.79 C-9.82 -5.61 -9.93 6.12 -8.5 6.81')
  stroke(c, base, '#e6a850', .61)
  stroke(c, base, '#733518', .18)
  // Dimple spacing compresses towards the tangent of the cylinder.
  c.save()
  c.clip(shell)
  for (let j = -6; j <= 6; ++j) {
    const a = j * .21
    for (let i = 0; i < 8; ++i) {
      const x = -7.37 + i * 1.62 + (j & 1) * .84 + .6 * Math.sin(a) ** 2
      const y = (7.71 + x * .09) * Math.sin(a)
      pose(c, x, y)
      c.scale(1, Math.cos(a))
      dot(c, 0, 0, .704, linear(c, -.54, -.4, .51, .43, '#8d4b13', '#fbd371', '#e7a43a'))
      dot(c, 0, 0, .599, radial(c, -.15, -.32, 1.02, '#5d2816', '#9b4a1a', '#e2973e', '#fff2af'))
      dot(c, .22, .28, .186, '#ffe9a384')
      c.restore()
    }
  }
  fill(c, shell, linear(c, 0, -8, 0, 8, '#6e2d1263', '#ffefa32f', '#f7dc7f03',
    '#33131d6d', '#46251bc1'))
  c.restore()
  for (const x of [5.82, 6.68, 8.2]) {
    const ridge = new Path2D()
    ridge.ellipse(x, 0, 1.3, 8.38, 0, Math.PI / 2, 1.5 * Math.PI)
    stroke(c, ridge, '#713112', .62)
    stroke(c, ridge, metal, .39)
  }
  const mouth = new Path2D()
  mouth.ellipse(9.12, 0, 2.02, 8.61, 0, 0, tau)
  fill(c, mouth, linear(c, 7.18, -1, 11.31, 1, '#1d1012', '#3d1a12', '#8c481e'))
  stroke(c, mouth, '#5c2614', 1.27)
  stroke(c, mouth, brass(c, .39, 9.12), .95)
  stroke(c, mouth, '#ffe8aa8f', .14)
  c.restore()
}

function button(c, x, y, r, angle, colors) {
  pose(c, x, y)
  const [light, paint, dark, edge] = colors
  const disk = circle(0, 0, r)
  shade(c, disk, 1.25, 1.25, .63, '#251213bf')
  shade(c, disk, .49, .3, .15, '#20101799')
  fill(c, disk, radial(c, -r * .39, -r * .42, r * 1.65, light, paint, dark, edge))
  ring(c, r - .32, .29, linear(c, -r, -.46 * r, r, .42 * r, light, paint, edge))
  ring(c, r * .73, .61, linear(c, -r, -.64 * r, r, .73 * r, edge, dark, light))
  dot(c, 0, 0, r * .706, radial(c, .19 * r, .23 * r, 1.02 * r, paint, paint, dark))
  const rand = random(r * 741)
  c.save()
  c.clip(disk)
  for (let i = 0; i < 99; i++) {
    const u = rand() * r * 2 - r, v = rand() * r * 2 - r
    segment(c, u, v, u + rand() * .73, v + rand() * .56,
      rand() > .58 ? '#ffefd037' : '#53111519', rand() * .23)
  }
  c.rotate(angle + .63)
  fill(c, disk, linear(c, -r, 0, r, 0, '#fffbc100', [.14, '#ffffd530'],
    [.3, '#ffffff00'], [.61, '#fff7df0e'], [.73, '#fff7df00'], '#0e08151c'))
  c.restore()
  const gloss = new Path2D()
  gloss.arc(0, 0, .83 * r, -2.71, -1.75)
  stroke(c, gloss, '#fffbe889', .21)
  dot(c, -.66 * r, -.53 * r, .17, '#ffffc7cf')
  c.rotate(angle)
  for (const u of [-1, 1]) {
    for (const v of [-1, 1]) {
      dot(c, u * r * .224, v * r * .224, r * .13, edge)
      dot(c, u * r * .224, v * r * .224, r * .084, '#281516')
      const p = new Path2D()
      p.arc(u * r * .224, v * r * .224, .131 * r, -.06 - angle, 1.39 - angle)
      stroke(c, p, light, .14)
    }
  }
  c.restore()
}

function silk(c, path, color, glint) {
  c.save()
  c.lineCap = 'round'
  shade(c, path, .51, .32, .16, '#230c15af', .42)
  stroke(c, path, color, .43)
  c.translate(-.07, -.084)
  stroke(c, path, glint, .14)
  c.setLineDash([.12, .17])
  stroke(c, path, '#ffcea14f', .34)
  c.restore()
}

function needle(c) {
  pose(c, -16, -38.7, .197)
  const shape = new Path2D('M-5 -.44 C-5.95 -.33 -5.95 .33 -5 .44 L24 .2 L28 0 L24 -.2 Z')
  shade(c, shape, .53, .52, .26, '#2a11139d')
  fill(c, shape, linear(c, -5, 0, 28, 0, '#aa9280', '#ffedc2', '#949ca1', '#ffeecc', '#727381', '#ede4c6'))
  segment(c, -4.9, -.28, 24, -.134, '#fff7ce', .154)
  segment(c, -4.86, 0, -3.07, 0, '#673225', .34)
  const thread = new Path2D(
    'M-4.2 -.17 C-5.11 2.2 -1.13 2.03 3.44 5.22 S14.12 6.18 17.26 4.68 ' +
    'M-4.2 .18 C-6.5 -7.34 3.45 -6.62 10.97 -9.58 S18.62 -16.92 11.6 -16.82 ' +
    'C1.87 -16.6 6.85 -5.08 18.48 -6.8 S33 -13.54 41 -12.27')
  silk(c, thread, '#9d201a', '#ff8661')
  c.restore()
}

export function notions(c) {
  const pearl = ['#fff6d4', '#f2d2a4', '#b77c54', '#7f462b']
  const sea = ['#94dbbb', '#388881', '#155558', '#142f32']
  const berry = ['#f5a07b', '#be503a', '#76232c', '#4e1b1b']
  needle(c)
  thimble(c)
  button(c, 24, -37, 5.98, -.38, pearl)
  button(c, 35.47, -41.78, 4.64, .11, sea)
  button(c, 18.55, -49.57, 4.31, .68, berry)
  button(c, -76.74, 19.54, 5.23, -.17, sea)
  button(c, 87.4, -12.24, 4.66, .14, berry)
  const tail = new Path2D('M-9.54 54.13 C-6.3 47.79 10.32 51.05 9.2 43.34 S1.8 40.52 5.26 44.94 C10.62 51.39 17.62 42.64 25.18 45.23')
  silk(c, tail, '#145450', '#56bab0')
  shears(c)
}
