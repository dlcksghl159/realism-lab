/** Original ink and fibers for the shade. Canvas origin at the seam, V goes down from the fixed ring. */
export function paintedPaper(size = 2048, paint = true, seed = 417) {
  const c = document.createElement('canvas'),
    w = (c.width = size),
    h = (c.height = size / 2)
  const b = c.getContext('2d', { willReadFrequently: true })
  let z = seed >>> 0
  const rnd = (a = 0, d = 1) => {
    z = (Math.imul(1664525, z) + 1013904223) >>> 0
    return a + (z / 4294967296) * (d - a)
  }
  const one = (arr) => arr[Math.floor(rnd(0, arr.length))]
  const tau = 2 * Math.PI
  const at = (x, y, r, s, draw) => {
    b.save()
    b.translate(x, y)
    b.rotate(r)
    b.scale(s, s)
    draw()
    b.restore()
  }
  const path = (data, fill, stroke, width = 1) => {
    const p = new Path2D(data)
    if (fill) {
      b.fillStyle = fill
      b.fill(p)
    }
    if (stroke) {
      b.strokeStyle = stroke
      b.lineWidth = width
      b.stroke(p)
    }
    return p
  }
  const ink = (data, col, width = 1) => path(data, null, col, width)
  const dot = (x, y, r, col, ry = r, angle = 0) => {
    b.fillStyle = col
    b.beginPath()
    b.ellipse(x, y, r, ry, angle, 0, tau)
    b.fill()
  }
  const grad = (x, y, X, Y, ...list) => {
    const g = b.createLinearGradient(x, y, X, Y)
    list.forEach((v, i) => g.addColorStop(i / (list.length - 1), v))
    return g
  }
  b.scale(w / 2048, h / 1024)
  b.translate(1024, 0)
  b.lineJoin = b.lineCap = 'round'
  b.fillStyle = '#ffedc8'
  b.fillRect(-1024, 0, 2048, 1024)
  for (let i = 0; i < 415; i++) {
    const x = rnd(-1024, 1024),
      y = rnd(0, 1024),
      r = rnd(20, 120)
    const g = b.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, one(['#d7995018', '#fbe9ba66', '#fffdf451', '#eed29754', '#ddc28744']))
    g.addColorStop(1, '#f8dc9a00')
    dot(x, y, r, g)
  }
  function leaf(x, y, r, s, dark = false) {
    at(x, y, r, s, () => {
      const e = rnd(-19, 25),
        u = rnd(145, 191),
        v = rnd(-31, 30),
        a = rnd(39, 51)
      const shape = `M0 0Q23 ${e - 6} 41 ${e - 19} C95 ${e - a} 97 ${v + 3 - a} ${u} ${v} C${u - 43} ${v + 4} 75 ${a + e + 12} 29 ${e + 11}Q12 ${e + 4} 0 0Z`
      const g = dark
        ? grad(0, 0, u, v, '#141f26', '#1e3c3d', '#32524a', '#41624a')
        : grad(0, 0, u, v, '#1d3d3e', '#376351', one(['#54805b', '#447156', '#36675b']), '#a9984b')
      const p = path(shape, g, '#18282a', 1.35)
      b.save()
      b.clip(p)
      path(`M-4 8 Q45 ${e - 14} 99 ${e * 0.55 + v * 0.37} L${u} ${v}L220 -100 -30 -100Z`, '#101b2f38')
      for (let i = 0; i < 118; i++) {
        const h = rnd(-1, 1),
          q = rnd(0, u * 0.66)
        ink(
          `M${q} ${e + h * a * 0.5} Q${q + 20} ${e + (h > 0 ? 23 : -23) + h * a * 0.5} ${q + 68} ${h * a * 0.64 + e}`,
          one(['#e6d2821c', '#10151330', '#eee1ab18']),
          rnd(0.35, 2),
        )
      }
      const axis = `M-5 2C47 ${1.35 * e} ${u * 0.5} ${e * 0.7 + v * 0.44} ${u} ${v}`
      ink(axis, '#c19e59', 1.2)
      for (let i = 1; i <= 8; i++) {
        const t = 0.073 + i * 0.084
        const l = u * t,
          q = 3 * (1 - t) ** 2 * t * e * 1.35 + 3 * (1 - t) * t * t * (e * 0.7 + v * 0.44) + v * t ** 3
        for (const dir of [-1, 1]) {
          const tip = q + dir * rnd(8, 27)
          ink(`M${l} ${q} Q${l + 21} ${tip} ${l + 45} ${tip + v * 0.05}`, '#ebd49167', rnd(0.5, 1.3))
        }
      }
      for (let i = 0; i < 135; i++)
        dot(rnd(0, u), rnd(e - a, e + a), rnd(0.1, 1.2), one(['#f1d58941', '#100e14a8']))
      b.restore()
    })
  }
  function camellia(x, y, r, s, depth = 1) {
    at(x, y, r, s, () => {
      b.scale(1, depth)
      for (let layer = 0; layer < 3; layer++) {
        const count = [8, 7, 6][layer],
          reach = [126, 89, 61][layer],
          start = rnd()
        for (let i = 0; i < count; i++) {
          at(0, 0, start + (i * tau) / count + rnd(-0.14, 0.14), (reach / 100) * rnd(0.8, 1.12), () => {
            const light = layer === 0 ? '#c03a21' : layer === 1 ? '#f24f20' : '#ff7c38'
            const gradient = grad(
              0,
              2,
              0,
              -109,
              '#621329',
              '#a12523',
              light,
              one(['#ffb05a', '#ff8355', '#ffcc94']),
            )
            const p = path(
              'M0 9 C-9 -16 -51 -30 -49 -70Q-43 -109 -14 -103Q-1 -98 4 -101Q19 -112 34 -99C63 -78 34 -26 0 9',
              gradient,
              '#9a211b',
              1.15,
            )
            b.save()
            b.clip(p)
            for (let k = 0; k < 88; k++) {
              const u = rnd(-54, 56)
              ink(
                `M${u * 0.2} -15 Q${u * 1.27} -66 ${u * 0.95} ${rnd(-79, -116)}`,
                one(['#ffee8323', '#6119242d', '#be252a42', '#ffeeed21']),
                rnd(0.24, 1.35),
              )
            }
            path('M47 -86 C40 -50 17 -32 0 1Q38 -14 64 -8L85 -117Z', '#6a052946')
            ink('M-45 -78Q-33 -110 -17 -100 Q-4 -94 8 -100 Q19 -110 32 -99', '#ffd48a', 1.85)
            for (let n = 0; n < 23; n++)
              dot(rnd(-46, 46), rnd(-108, -10), rnd(0.2, 1), one(['#ffffef69', '#6b18198f']))
            b.restore()
          })
        }
      }
      dot(0, 0, 24, '#722126')
      for (let i = 0; i < 74; i++) {
        const a = rnd(0, tau),
          v = rnd(6, 39),
          x = Math.cos(a) * v,
          y = Math.sin(a) * v - 4
        ink(`M0 4 Q${0.7 * x} ${y + 0.6 * v} ${x} ${y}`, '#ed9c3c', 1.4)
        dot(x, y, rnd(1.8, 3.6), one(['#fcd452', '#fff0a3', '#fcc34f', '#d48321']), 2.05, a)
      }
    })
  }

  function bud(x, y, r, s) {
    at(x, y, r, s, () => {
      path(
        'M-4 5C-12 3 -51 -16 -38 -52Q-28 -80 -3 -86Q25 -84 36 -62C51 -20 17 -7 -4 5',
        grad(-21, -2, 18, -94, '#751726', '#9b1421', '#e53914', '#ec6652', '#ffd26a'),
        '#8e2517',
        1.3,
      )
      path(
        'M-26 -71Q-25 -51 -6 -12Q-18 -51 17 -79C6 -89 -13 -84 -26 -71',
        grad(0, -13, -12, -80, '#9f1926', '#f83514', '#ff902c'),
        '#7d1120',
        1,
      )
      ink('M31 -62Q6 -42 0 -11 M10 -76Q-25 -65 -8 -17 M-26 -63Q-19 -48 -16 -38', '#ffb96b', 1.3)
      for (let i = 0; i < 22; i++) {
        ink(`M${rnd(-9, 10)} -15 Q${rnd(-38, 38)} -49 ${rnd(-22, 30)} -69`, '#ffd6992f', rnd(0.3, 1.4))
      }
      path(
        'M-5 7Q-24 7 -39 -33Q-11 -30 -4 -4Q9 -32 40 -46Q29 0 -5 7',
        grad(0, 0, 29, -38, '#162d2f', '#335549', '#787340'),
        '#19222b',
        1.2,
      )
      ink('M-6 5Q12 -14 37 -39 M-8 2L-33 -28', '#d2a566', 0.95)
    })
  }
  function twig(data, w) {
    ink(data, '#221e23', w)
    ink(data, '#594032', w * 0.68)
    ink(data, '#151e24', w * 0.24)
    b.save()
    b.translate(-w * 0.28, -1.3)
    b.setLineDash([2, 5, 10, 8, 5, 16, 13, 17, 19, 10])
    ink(data, '#c18d50', w * 0.12 + 0.22)
    b.restore()
  }
  function branch() {
    path(
      'M507 1044L485 1002L449 954Q366 910 340 877L266 841L206 799Q150 797 121 760C59 715 40 691 41 621L24 567L-8 536L-42 445L-7 497L11 536L43 564L57 610C54 664 82 695 134 739L202 773L247 780L290 811L358 840L391 881L480 921L541 981L529 1044Z',
      grad(144, 680, 390, 926, '#1e2225', '#52342e', '#1b2125', '#342629', '#493633'),
    )
    twig('M457 939L355 866L281 825L214 792L134 752L92 712L46 650L44 617L33 566L-20 509L-42 413', 8)
    twig('M97 725Q15 707 -32 694L-161 622L-212 613L-317 566L-458 566', 13)
    twig('M-190 619Q-249 562 -308 535L-346 489L-456 468', 4)
    twig('M-32 694L-136 710Q-195 720 -202 752L-292 799', 6)
    twig('M112 738Q110 704 152 672L149 606L198 548L221 490L272 444L300 431', 7)
    twig('M-35 490Q-11 420 40 390L64 337L133 298L159 225L185 184', 8)
    twig('M44 383Q38 326 19 312L-2 211L-41 138L-134 107', 4)
    twig('M159 250L265 238L335 166L457 123', 6)
    twig('M-93 387C-119 389 -154 333 -153 273L-210 205L-237 144L-286 106', 5)
    twig('M-285 113L-367 121L-396 139', 3)
    for (const [x, y, r] of [
      [-397, 141, 0.96],
      [-294, 801, -0.12],
      [-475, 569, 0.64],
      [177, 214, 1.1],
      [270, 229, 0.45],
      [207, 778, 1.2],
      [108, 743, -0.27],
      [-158, 625, -0.3],
      [-342, 500, -0.97],
      [367, 879, -0.5],
      [225, 490, -0.52],
      [-36, 153, -0.63],
      [-162, 280, -0.4],
      [-130, 104, 0.52],
      [25, 571, 0.33],
    ]) {
      at(x, y, r, 1, () => {
        dot(0, 0, 8, '#292124', 5)
        for (let i = 0; i < 10; i++)
          dot(
            rnd(-10, 10),
            rnd(-8, 5),
            rnd(0.7, 2.9),
            one(['#e4c987', '#bd8444', '#9f8356', '#141f25']),
          )
      })
    }
    leaf(351, 862, 0.17, 1.46, true)
    leaf(293, 824, 1.08, 1.36)
    leaf(332, 855, -0.53, 1.05)
    leaf(197, 785, 1.67, 0.88, true)
    leaf(102, 729, 2.14, 1.22)
    leaf(57, 700, 2.73, 1.07, true)
    leaf(-153, 624, -2.59, 1.28, true)
    leaf(-169, 622, 3.14, 0.86)
    leaf(-303, 571, 2.47, 0.72, true)
    leaf(-349, 492, -1.74, 0.74)
    leaf(-187, 311, -2.49, 0.8)
    leaf(-2, 215, -0.7, 0.56)
    leaf(71, 331, -1.86, 0.83, true)
    leaf(140, 284, -0.38, 1.06, true)
    leaf(140, 286, 0.27, 0.73)
    leaf(298, 206, 0.48, 1.14)
    leaf(191, 547, -0.56, 1.12)
    leaf(207, 538, 0.12, 0.85, true)
    leaf(148, 629, 0.76, 0.85)
    leaf(164, 640, 0.14, 0.66)
    leaf(148, 636, 2.75, 0.82, true)
    leaf(-70, 444, 1.34, 0.98)
    leaf(-117, 415, 2.28, 1.27)
    leaf(-95, 396, -2.97, 1.42, true)
    leaf(-84, 415, -1.93, 1.09)
    leaf(-95, 404, -1.25, 1.12, true)
    leaf(-77, 411, -0.21, 1.19, true)
    leaf(-27, 423, 0.77, 0.86)
    bud(-423, 562, -0.8, 0.68)
    bud(-200, 753, -2.56, 0.42)
    bud(171, 216, 0.37, 0.86)
    bud(296, 434, 1.24, 0.37)
    bud(-457, 465, -1.35, 0.33)
    bud(-36, 147, -0.77, 0.26)
    camellia(-93, 391, -0.12, 1.07, 0.93)
    camellia(133, 600, 0.31, 0.69, 0.89)
  }
  if (paint) {
    dot(137, 386, 209, '#c38a331c')
    dot(137, 386, 205, '#d1ac5621')
    for (let i = 0; i < 710; i++) {
      const r = rnd(200, 211),
        a = rnd(0, tau)
      dot(137 + Math.cos(a) * r, 386 + Math.sin(a) * r, rnd(0.2, 1.7), '#d0922b6b')
    }
    branch()
    // Reverse motif. Leave an unprinted strip at the glued seam.
    at(758, 120, 0.14, 0.62, () => {
      twig('M268 1420L210 1211L188 1100L73 920L-76 601L-128 542L-162 429L-230 392L-291 308', 22)
      twig('M-121 565L54 404L72 323L128 250', 9)
      twig('M68 920L38 839L88 742L246 634', 13)
      for (const [x, y, r, s] of [
        [73, 932, 2.36, 1.31],
        [161, 1060, 0.5, 1.1],
        [-91, 567, 0.23, 1.27],
        [-121, 533, 2.68, 1.28],
        [-131, 476, -2.96, 1.1],
        [35, 411, 0.08, 1.36],
        [35, 411, -1.88, 0.99],
        [106, 739, 1.22, 1.12],
        [150, 693, -1.62, 1.4],
      ])
        leaf(x, y, r, s, rnd() > 0.44)
      camellia(-102, 580, 0.16, 1.44, 0.99)
      camellia(211, 659, 0.35, 0.73, 0.82)
      bud(124, 246, 0.22, 1.32)
    })
    at(-785, 174, -0.24, 0.83, () => {
      twig('M-144 1030L-121 920L-158 790L-99 687L-108 609L-93 420L-66 198L5 112', 12)
      twig('M-109 572L-193 421L-243 385', 6)
      leaf(-102, 661, -0.3, 1.12, true)
      leaf(-113, 614, 1.15, 0.92)
      leaf(-100, 421, 2.88, 0.86, true)
      leaf(-61, 204, -2.8, 0.86)
      leaf(-78, 284, -0.28, 1.3)
      leaf(-78, 304, 0.86, 0.84, true)
      bud(-235, 393, -0.64, 0.76)
      bud(4, 117, 0.43, 0.91)
      camellia(-93, 437, 0.24, 1.04, 0.93)
    })
    for (let i = 0; i < 340; i++) {
      const a = rnd(0, tau),
        r = rnd(142, 346)
      dot(
        -31 + r * Math.cos(a),
        413 + r * Math.sin(a),
        rnd(0.3, 3.52),
        one(['#b48b447a', '#e7ba5a74', '#b1322131', '#35332354']),
        rnd(0.1, 1.77),
        a,
      )
    }
    for (const [y, width, color] of [
      [24, 13, '#642523'],
      [36, 1.2, '#803d28'],
      [41, 2, '#c19345'],
      [979, 1.7, '#8e4b33'],
      [985, 2.3, '#cb903a'],
      [997, 10, '#75201a'],
    ]) {
      for (let x = -1024; x < 1024; x += 2) {
        b.fillStyle = color
        b.fillRect(
          x,
          y - width * 0.5 + Math.sin(x / 14) * 0.46 + rnd(-0.34, 0.34),
          2.6,
          width + rnd(-0.36, 0.28),
        )
      }
    }
  }
  // Threads, stray brush hairs and the little dark inclusions in the pulp.
  z = seed * 127 + 47
  for (let i = 0; i < 42000; i++) {
    at(rnd(-1024, 1024), rnd(0, 1024), rnd(0, tau), 1, () => {
      const len = 1 + Math.pow(rnd(), 6) * 32
      ink(
        `M0 0 Q${len * 0.57} ${rnd(-0.15, 0.15) * len} ${len} 0`,
        one(['#71361a48', '#faf5d185', '#e9bd8239', '#eed9af9c', '#64281824', '#faf8dcbb']),
        rnd(0.24, 1.15),
      )
    })
  }
  for (let i = 0; i < 2900; i++) {
    dot(
      rnd(-1024, 1024),
      rnd(0, 1024),
      rnd(0.18, 1.71),
      one(['#79411f42', '#853d2830', '#d0a149b8', '#3917054d']),
      rnd(0.2, 0.59),
      rnd(0, tau),
    )
  }
  const pixels = b.getImageData(0, 0, w, h),
    colors = pixels.data
  for (let i = 0; i < colors.length; i += 4) {
    const v = (rnd() + rnd() + rnd() - 1.5) * 11
    for (let p = 0; p < 3; p++) colors[i + p] += v
  }
  b.putImageData(pixels, 0, 0)
  return c
}
