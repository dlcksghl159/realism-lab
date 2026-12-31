import {
  brass, circle, clamp, dot, fill, linear, noiseField, pose, radial, random, ring, screw,
  segment, smooth, stroke, surface, tau
} from './paint.mjs'

// Wavy fibres follow a succession of growth layers. Curl the layers around
// the denser heart of each plank before adding the fine open pores.
function cherry(c, scale, noise) {
  const w = c.canvas.width / scale, h = c.canvas.height / scale
  // Pores and scratches are finer than the wood figure. Paint the latter
  // at its own sampling rate to keep the cost of setting up the room low.
  const density = 6
  const width = w * density, height = h * density
  const slab = surface(width, height)
  const image = slab.createImageData(width, height)
  const data = image.data
  const rand = random(207)
  const boards = [
    [-53, -23, 1.07, .18], [-26.5, 48, .93, -.3],
    [26.5, -7, 1, .15], [52, 75, 1.06, -.24], [Infinity, -44, .94, .11]
  ]
  let plank = 0
  for (let j = 0, k = 0; j < height; ++j) {
    const z = (j + .5 - height * .5) / density
    while (z > boards[plank][0]) ++plank
    const [, centre, gain, slope] = boards[plank]
    const dz = z + [61, 39, -11, -35, -58][plank]
    const v = z + 74 * plank
    for (let i = 0; i < width; ++i) {
      const x = (i + .5 - width * .5) / density
      const dx = x - centre
      const heart = 1 / (1 + dx * dx * .0024 + dz * dz * .037)
      const broad = noise(x * .031, v * .084)
      const curl = noise(x * .08, v * .21)
      const grain = v + .9 * broad + .19 * curl + slope * x * .114
                    + (dz * .92 + 1.26) * heart
      const early = noise(x * .019, grain * .77)
      const late = noise(x * .051, grain * 2.85)
      const pore = noise(x * .25, grain * 4.8)
      const ripple = Math.sin(grain * 2.93 + 1.05 * early + .42 * late)
      const tooth = noise(x * 1.9, v * 3.5)
      const dark = clamp((.22 - pore) * 1.21 - .5)
      const value = (9 * broad + curl * 6 + 11 * early + 11 * late + 8 * pore
         - 32 * dark * dark + 7 * ripple - 14 * Math.max(0, ripple - .77) * 6
         + tooth * 8 + noise(x * 4.95, z * 5) * 7 - 27 * heart) * gain
      const beam = smooth((100 - Math.abs(x - z * .64 + 4)) * .025)
      const gloss = 1 / (1 + .00085 * ((x + z * .35 + 16) ** 2) + .00064 * (z + 17) ** 2)
      const light = beam * .41 + gloss * .68 + gain - 1
      data[k++] = 108 + light * 86 + value
      data[k++] = 51 + light * 61 + value * .78
      data[k++] = 32 + light * 42 + value * .51
      data[k++] = 255
    }
  }
  slab.putImageData(image, 0, 0)
  c.drawImage(slab.canvas, -w / 2, -h / 2, w, h)

  // Fine scratches left by needles, and short pores with one polished edge.
  c.lineCap = 'round'
  for (let i = 0; i < 5900; ++i) {
    const x = rand() * 226 - 113, z = rand() * 138 - 69
    const length = .1 + 1.3 * rand() ** 2
    const y = z + .07 * Math.sin(.15 * x + z)
    segment(c, x, z, x + length, y, '#491b184b', .03 + rand() * .11)
    if (rand() < .34) segment(c, x, z + .1, x + length, y + .1, '#ffcb8f53', .06)
  }
  for (let i = 0; i < 288; ++i) {
    const x = rand() * 220 - 110, z = rand() * 130 - 65
    const dx = (rand() - .5) * 13, dz = (rand() - .5) * 7
    segment(c, x, z, x + dx, z + dz, '#571f192d', .064)
    segment(c, x, z + .086, x + dx, z + dz + .1, '#ffdfa838', .068)
  }
  for (const z of [-53, -26.5, 26.5, 52]) {
    const half = w / 2
    segment(c, -half, z, half, z, '#6025154d', 1.05)
    segment(c, -half, z, half, z, '#481b14', .47)
    segment(c, -half, z + .32, half, z + .32, '#f9b96ca3', .19)
    segment(c, -half, z - .21, half, z - .21, '#3710139c', .16)
  }
}

function lacquer(c, scale, seed, noise) {
  const rand = random(seed)
  const radius = 18.4
  dot(c, 0, 0, radius, linear(c, -10, -16, 13, 14,
    '#548c81', '#356965', '#2e5c59', '#1e464b', '#204d53'))
  c.save()
  c.clip(circle(0, 0, radius))
  const n = Math.ceil(2 * radius * scale)
  const tint = c.createImageData(n, n)
  for (let j = 0, k = 0; j < n; ++j) {
    for (let i = 0; i < n; ++i) {
      const x = seed + i / scale, y = j / scale
      const value = .45 * noise(.25 * x, .27 * y) + .25 * noise(x, y) +
        .33 * noise(2 * x, 2 * y) + .79 * (rand() - .5)
      tint.data[k++] = value > 0 ? 245 : 7
      tint.data[k++] = value > 0 ? 220 : 15
      tint.data[k++] = value > 0 ? 163 : 18
      tint.data[k++] = Math.abs(value) * 40
    }
  }
  const temp = surface(n, n)
  temp.putImageData(tint, 0, 0)
  c.drawImage(temp.canvas, -radius, -radius, radius * 2, radius * 2)
  for (let i = 0; i < 440; i++) {
    const r = rand() * 18.4, a = rand() * tau
    const p = new Path2D()
    p.arc(0, 0, r, a, a + rand() * 1.42)
    stroke(c, p, rand() < .5 ? '#062d3038' : '#ffe9bd23', .025 + rand() * .06)
  }
  dot(c, 0, 0, radius, radial(c, 0, 0, radius, '#13141700',
    [.68, '#26141a00'], [.93, '#0916212d'], '#13112077'))
  c.restore()
}

function border(c, seed) {
  const rand = random(seed)
  const gilt = brass(c)
  // The edge is a flush metal inlay with cut lines, no raised rim or
  // exterior cast shadow. Reflections break up across its bevels.
  ring(c, 20.91, .4, linear(c, -20, -9, 19, 10, '#1e0e0e', '#461e11', '#edb36b'))
  ring(c, 20.64, .43, linear(c, -17, -8, 17, 10, '#ffd580', '#b87530', '#542c20'))
  ring(c, 19.62, 2.01, gilt)
  ring(c, 20.35, .1, '#fece758c')
  ring(c, 20.21, .12, '#441f17b9')
  ring(c, 18.96, .1, '#512b13a1')
  ring(c, 18.85, .11, '#ffcf78ad')
  ring(c, 18.56, .37, linear(c, -17, -9, 17, 9, '#613520', '#bc8145', '#f2b75f'))
  ring(c, 18.34, .15, '#291c19')
  for (let i = 0; i < 930; ++i) {
    const theta = rand() * tau, r = 18.5 + rand() * 2.22
    const x = Math.cos(theta) * r, z = Math.sin(theta) * r
    dot(c, x, z, rand() ** 2 * .14 + .02, rand() > .33 ? '#26150f50' : '#ffe49d6e')
  }
  for (let i = 0; i < 4; ++i) {
    const a = tau * i / 4
    screw(c, 19.58 * Math.cos(a), 19.58 * Math.sin(a), .86, rand() * tau)
  }
}

function engraving(c) {
  const gilt = linear(c, -10, -17, 12, 17, '#e6bf7d', '#c99052', '#875438', '#cc9358')
  for (const [r, w] of [[17.45, .14], [17.1, .068], [12.4, .2], [11.95, .068], [2.65, .7]]) {
    ring(c, r + .07, w + .085, '#261d16af')
    ring(c, r, w, gilt)
  }
  ring(c, 2.69, .64, brass(c))
  ring(c, 2.95, .082, '#fff3bdad')
  dot(c, 0, 0, 2.31, linear(c, -2, -1, 2, 1, '#29524f', '#214747', '#1d3e41'))
  ring(c, 2.34, .09, '#dfae68')
  // Two pairs of hand-cut sprays follow the rim. A small gap between the
  // leaves is deliberately left clear of the bobbin's footprint.
  for (const side of [-1, 1]) {
    c.save()
    c.scale(1, side)
    for (const mirror of [-1, 1]) {
      c.save()
      c.scale(mirror, 1)
      const stem = new Path2D()
      stem.arc(0, 0, 14.76, -Math.PI / 2, -.37)
      stroke(c, stem, gilt, .127)
      for (let j = 0; j < 8; ++j) {
        const a = .147 * j + .109
        pose(c, Math.sin(a) * 14.76, -Math.cos(a) * 14.76, a)
        for (const sign of [-1, 1]) {
          c.save()
          c.scale(1, sign)
          const leaf = new Path2D('M0 0 Q.47 1.36 2.14 1.43 Q1.48 .37 0 0')
          stroke(c, leaf, '#27160d70', .13)
          fill(c, leaf, gilt)
          segment(c, 0, 0, 1.46, .99, '#29322e90', .1)
          c.restore()
        }
        c.restore()
      }
      dot(c, 14.1, -4.35, .36, gilt)
      c.restore()
    }
    const bud = new Path2D('M0 -16.54 L1.13 -14.73 L0 -12.97 L-1.14 -14.73 Z')
    fill(c, bud, linear(c, -.7, -15.82, .65, -13.4, '#eac188', '#bd8046', '#9b692e'))
    dot(c, 0, -14.73, .37, '#45332b')
    c.restore()
  }
  for (const x of [-14.74, 14.74]) {
    stroke(c, circle(x, 0, 1.08), gilt, .16)
    dot(c, x, 0, .45, gilt)
    for (const sign of [-1, 1]) dot(c, x * .987, 2.36 * sign, .215, gilt)
  }
}

function wear(c, seed) {
  const rand = random(seed)
  // A few exposed flecks of metal near the wear line, and polishing marks
  // across both the foil border and the enamel.
  for (let i = 0; i < 310; ++i) {
    const r = i < 158 ? 11.96 + rand() * .67 : 13.15 + rand() * 5.35
    const a = rand() * tau
    const p = new Path2D()
    p.arc(0, 0, r, a, a + rand() * .024)
    stroke(c, p, rand() > .35 ? '#10171867' : '#ffd37980', rand() * .154 + .04)
  }
  const reflection = linear(c, -12, -12, 16, 16, '#ffd69e00', [.1, '#ffe0a814'],
    [.14, '#ffe0a802'], [.69, '#5e929f00'], [.8, '#62a7c114'], '#539da200')
  dot(c, 0, 0, 20.68, reflection)
}

export function bench(c, scale) {
  const noise = noiseField(91)
  cherry(c, scale, noise)
  for (const x of [-42, 42]) {
    pose(c, x, 0)
    dot(c, 0, 0, 21, '#421f14')
    lacquer(c, scale, 740 + x, noise)
    engraving(c)
    border(c, 682 + x)
    wear(c, 181 + x)
    c.restore()
  }
}
