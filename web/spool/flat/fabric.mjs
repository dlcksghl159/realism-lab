import {
  brass, circle, dot, fill, linear, noiseField, pose, radial, random, ring, segment,
  shade, stroke, surface, tau
} from './paint.mjs'

// A small repeat of interlaced warp and weft. Keep the tiny crossing strands
// separate from the larger strokes for hems, stitches, folds and loose fibres.
function cloth(c, felt) {
  const n = 240
  const swatch = surface(n, n)
  const image = swatch.createImageData(n, n)
  const noise = noiseField(815)
  const rand = random(565)
  for (let y = 0, i = 0; y < n; ++y) {
    for (let x = 0; x < n; ++x) {
      const warp = ((x / 3 | 0) + (y / 3 | 0)) % 2
      const fibre = [1, .2, -.95][(warp ? x : y) % 3]
      const nap = .55 * noise(x * .085, y * .085) + .6 * noise(x * .38, y * .38)
      const v = (felt ? 0 : fibre * .43) + nap + (rand() - .49) * 1.75
      image.data[i++] = v > 0 ? 255 : 26
      image.data[i++] = v > 0 ? 229 : 8
      image.data[i++] = v > 0 ? 177 : 22
      image.data[i++] = Math.abs(v) * (felt ? 49 : 42)
    }
  }
  swatch.putImageData(image, 0, 0)
  return c.createPattern(swatch.canvas, 'repeat')
}

function texture(c, shape, fabric) {
  c.save()
  c.clip(shape)
  c.scale(.125, .125)
  c.fillStyle = fabric
  c.fillRect(-1080, -720, 2160, 1440)
  c.restore()
}

function stitches(c, p, thread) {
  c.save()
  c.setLineDash([1.14, .76])
  c.lineCap = 'round'
  stroke(c, p, '#130d14c7', .52)
  c.translate(-.06, -.08)
  stroke(c, p, thread, .31)
  c.translate(-.025, -.04)
  stroke(c, p, '#fff6bf9c', .09)
  c.restore()
}

function cord(c, p, width) {
  c.save()
  c.lineCap = 'round'
  shade(c, p, .84, .52, .28, '#1f1214ac', width)
  stroke(c, p, '#9b5c2c', width)
  c.translate(-.08, -.06)
  stroke(c, p, '#ebae5b', width * .84)
  c.translate(-.06, -.06)
  stroke(c, p, '#ffe3a0', width * .54)
  c.setLineDash([.16, .17])
  stroke(c, p, '#a4572436', width * .8)
  c.restore()
}

function needleBook(c, weave) {
  pose(c, -62, -51, -.171)
  const book = new Path2D()
  book.roundRect(-31, -21, 62, 41, 1.48)
  shade(c, book, 3.8, 4.5, 2.26)
  shade(c, book, 1.5, 1.5, .75)
  fill(c, book, '#392018')
  stroke(c, book, linear(c, -18, -6, 0, 18, '#912f1f', '#b7592a', '#572315'), 1.35)
  for (let i = 0; i < 3; ++i) {
    c.translate(-.18, -.33)
    fill(c, book, ['#bc7546', '#f3bc79', '#dfa362'][i])
  }
  c.translate(-.38, -.43)
  fill(c, book, linear(c, -28, 12, 19, -16, '#123036', '#216062', '#173d44'))
  stroke(c, book, linear(c, -30, 12, 30, 5, '#49867a', '#396669', '#15363b'), .7)
  const cover = new Path2D()
  cover.roundRect(-27.7, -18.7, 55.2, 35.5, 1.25)
  fill(c, cover, linear(c, -27, 7, 19, 0, '#1d2b47', '#36537d', '#4c6282', '#334363'))
  stroke(c, cover, '#141b2bad', .63)
  texture(c, book, weave)
  const hem = new Path2D()
  hem.roundRect(-29.5, -19.6, 59, 38.2, 1.1)
  stitches(c, hem, '#e4bb77')

  // The two reinforced edges sit just apart so that the join stays dark.
  const fold = new Path2D('M3.7 -18.22 Q4.3 -3.2 3.1 16.5')
  stroke(c, fold, '#10172db5', 2)
  stroke(c, fold, '#0d1422', .65)
  c.save()
  c.translate(-1.45, 0)
  stroke(c, fold, '#7b8ca9', .17)
  c.translate(2.74, 0)
  stroke(c, fold, '#192338', .33)
  c.restore()
  for (let row = 0; row < 4; ++row) {
    const y = 12.57 - row * 7.12
    for (const x of [-1.4, 8.34]) {
      pose(c, x, y)
      dot(c, 0, 0, 1.65, '#1c1421')
      ring(c, 1.11, .76, brass(c, -.171))
      ring(c, 1.44, .13, '#edbc6a')
      c.restore()
    }
    if (row) {
      for (const sign of [-1, 1]) {
        const p = new Path2D()
        p.moveTo(3.47 + sign * 4.87, y + .12)
        p.quadraticCurveTo(4.8, y + 3.63, 3.47 - sign * 4.87, y + 6.98)
        cord(c, p, .99)
      }
    }
  }
  cord(c, new Path2D('M-1.46 12.39 C-.8 11.1 .8 11.82 4.7 12.48 Q8.31 13.34 8.31 12.55'), 1.01)
  cord(c, new Path2D('M8.47 12.41 C15.2 8.1 9.04 21.1 19.5 21.37 S32 17.16 34.63 19.8'), .78)
  c.restore()
}

function foldedCloth(c, weave) {
  pose(c, 81, 54.5, -.186)
  const fold = new Path2D('M-49 -25 Q-42 -26 -22 -25.85 Q-1 -25.2 12 -27 L55 -25 L55 41 L-51 41 Q-53 21.1 -50 -4 Z')
  shade(c, fold, 2.3, 1.4, .7, '#190e17ad')
  shade(c, fold, 1.3, -.6, -.31, '#15101a91')
  fill(c, fold, linear(c, -48, -8, 21, -4,
    '#337474', '#205b58', '#164342', '#397976', '#225860', '#2c6469', '#19303a'))
  texture(c, fold, weave)
  stroke(c, fold, '#31726b', .29)
  const hem = new Path2D('M-48.5 17 Q-48.5 -2 -46.9 -22.8 Q-35 -23.8 -18 -23.52 Q2 -23.2 22 -25 L51 -23.4')
  stitches(c, hem, '#d7ad6d')
  const pleat = new Path2D('M-47 -3 C-23 10 -9 -1 14 -16 L14 15 L-46 20 Z')
  fill(c, pleat, linear(c, -2, -7, 6, 8, '#0d373c00', '#0413219d', '#08323b00'))
  c.restore()
}

// The wider crops reveal the ends of the supplies beyond the central board.
function scraps(c, weave) {
  pose(c, -111, -5, -.18)
  const sample = new Path2D('M-18 -56 L23 -46 Q20 -25 22 0 T20.4 33 Q9 37 -18 39 Z')
  shade(c, sample, 1.98, 2.46, 1.23)
  fill(c, sample, linear(c, -2, 28, 14, -21,
    '#18615f', '#42877c', '#1b5954', '#2a776f', '#164a48'))
  texture(c, sample, weave)
  c.translate(-2.1, -4.6)
  c.rotate(.27)
  shade(c, sample, 1.42, 1.36, .68)
  fill(c, sample, linear(c, -2, -26, 22, 18,
    '#87343a', '#a64842', '#88283a', '#66233b', '#994040', '#742334'))
  texture(c, sample, weave)
  stitches(c, new Path2D('M19 -39 Q17 -24 20 3 T18.4 31 Q6 35 -18 36.5'), '#d59263')
  c.restore()
}

function tape(c, weave) {
  const x = z => 101 + Math.cos((z + 8) * .084) * 4.75
  const strip = new Path2D()
  for (let z = -82; z <= 48; ++z) strip.lineTo(x(z) - 7.26, z)
  for (let z = 48; z >= -82; --z) strip.lineTo(x(z) + 7.26, z)
  strip.closePath()
  shade(c, strip, 1.66, 1.6, .8)
  fill(c, strip, linear(c, 101, -52, 95, 41,
    '#bb7a39', '#f9da90', '#bf8348', '#f0c57b', '#d49b5c'))
  texture(c, strip, weave)
  for (let z = -76; z <= 40; ++z) {
    const slope = (x(z + 1) - x(z - 1)) / 2
    const length = z % 10 === 0 ? 5.5 : z % 5 === 0 ? 4.1 : 2.33
    segment(c, x(z) - 6.64, z, x(z) - 6.64 + length, z - length * slope, '#773021', z % 5 ? .137 : .31)
    segment(c, x(z) + 5.21, z, x(z + 1) + 5.21, z + 1, '#9d3a26', .34)
  }
}

function pin(c, x, y, u, v, light, color, rim) {
  const stem = new Path2D()
  stem.moveTo(x, y)
  stem.lineTo(u, v)
  dot(c, x, y, .52, '#4f1b17bd')
  shade(c, stem, 1.4, 2.4, 1.2, '#24111d8c', .33)
  stroke(c, stem, '#29202a', .4)
  c.save()
  c.translate(-.08, -.04)
  stroke(c, stem, linear(c, x, y, u, v, '#ae7568', '#f6d7ae', '#fffcde', '#8c8c93', '#fff5d1'), .28)
  c.restore()
  const r = 1.71
  pose(c, u, v)
  shade(c, circle(0, 0, r), 2.05, 4.7, 2.33, '#270e16aa')
  dot(c, 0, 0, r, radial(c, -.57, -.61, 2.48, light, [.52, color], [.79, rim], light))
  dot(c, -.64, -.76, .37, '#fff9d4ed')
  dot(c, -.03, -.89, .14, '#fffcebbd')
  c.restore()
}

function pincushion(c, felt) {
  pose(c, 59.5, 46.5)
  const rand = random(736)
  const cut = new Path2D()
  const sections = 7
  const step = tau / sections
  const petal = new Path2D()
  petal.moveTo(0, 0)
  petal.bezierCurveTo(6.37, -2.8, 11.8, -6.3, 14.46, -6.96)
  petal.bezierCurveTo(17.77, -6, 17.77, 6, 14.46, 6.96)
  petal.bezierCurveTo(10.14, 5.22, 6.42, 4, 0, 0)
  const angle = -.26
  for (let i = 0; i < sections; ++i) {
    const a = angle + step * i
    const x = Math.cos(a), y = Math.sin(a)
    cut.addPath(petal, new DOMMatrix([x, y, -y, x, 0, 0]))
  }
  shade(c, cut, 5.6, 7.5, 3.75)
  shade(c, cut, 2.37, 1.51, .74, '#17080dcd')
  dot(c, 0, 0, 16.07, '#65241d')
  for (let i = 0; i < sections; ++i) {
    const a = angle + step * i
    pose(c, 0, 0, a)
    fill(c, petal, linear(c, 0, -6.98, -.57, 6.98,
      '#762218', '#d0462b', '#db4b30', '#d73f23', '#bc3420', '#71201c'))
    stroke(c, petal, '#5e241ab9', .25)
    c.restore()
  }
  fill(c, cut, radial(c, -4.34, -6.2, 22.74, '#ffd6928e', [.37, '#ff906329'],
    [.71, '#73070938'], [.9, '#500c1597'], '#3b0e11'))
  texture(c, cut, felt)
  for (let i = 0; i < 1340; ++i) {
    const a = rand() * tau, r = 16.44 * Math.sqrt(rand())
    const x = Math.cos(a) * r, y = Math.sin(a) * r
    const dx = (rand() - .46) * 1.78, dy = (rand() - .57) * 1.74
    segment(c, x, y, x + dx, y + dy, rand() < .64 ? '#ffe4ad42' : '#6307105b', rand() * .105)
  }
  const cap = new Path2D()
  for (let i = 0; i < sections; ++i) {
    const a = angle + step * i
    const x = Math.cos(a), y = Math.sin(a)
    cap.addPath(new Path2D('M-.25 0 Q1 -2.69 5.46 -.54 Q3.7 1.96 -.25 0'),
      new DOMMatrix([x, y, -y, x, 0, 0]))
  }
  shade(c, cap, 1.28, 1.35, .68, '#390e11bb')
  fill(c, cap, linear(c, -3.5, -3, 2.8, 3, '#60978b', '#347269', '#164541'))
  texture(c, cap, felt)
  dot(c, 0, 0, 1.31, radial(c, -.5, -.46, 2.04, '#ffe096', '#b56226', '#481114'))
  pin(c, -9.1, -5.93, -13.76, -11.71, '#fff7ca', '#ebcd95', '#793c22')
  pin(c, 4.5, -6.15, 6.12, -14.2, '#ffbaa0', '#c02316', '#740a18')
  pin(c, 8.42, -3.94, 13.14, -9.4, '#a5f7da', '#2da79f', '#054454')
  pin(c, -3.62, -7.1, -3.33, -16.54, '#fffbdd', '#e6cd9f', '#a7654a')
  c.restore()
}

export function textiles(c) {
  const weave = cloth(c, false)
  scraps(c, weave)
  tape(c, weave)
  needleBook(c, weave)
  foldedCloth(c, weave)
  pincushion(c, cloth(c, true))
}
