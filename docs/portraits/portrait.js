// A Fleck of Gold. Original linework, scene and pigments for a 384 × 352 field.
const Portrait = (() => {
  const pi = Math.PI
  const ink = '#281827', cassis = '#482334', wine = '#773447', sun = '#ffdf98', ivory = '#fff3cc'
  const sea = '#173e48', turquoise = '#52ad9f'
  let c, harbor, tooth
  const C = (...p) => p.flat()
  const plus = ([x, y], u, v) => [x + u, y + v]
  const lerp = Pilot.mix
  function brush (data, close) {
    if (data instanceof Path2D) return data
    if (typeof data === 'string') return new Path2D(data)
    const p = new Path2D()
    p.moveTo(...data[0])
    for (let i = 1; i < data.length; i++) {
      const v = data[i]
      if (v.length === 2) p.lineTo(...v)
      else if (v.length === 4) p.quadraticCurveTo(...v)
      else p.bezierCurveTo(...v)
    }
    if (close) p.closePath()
    return p
  }
  function stain (color, data, edge, width = 1) {
    const p = brush(data, true)
    c.fillStyle = color
    c.fill(p)
    if (edge) stroke(edge, width, p)
    return p
  }
  function stroke (color, width, data) {
    const p = brush(data)
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke(p)
  }
  const wash = (gradient, colors) => {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color))
    return gradient
  }
  const linear = (x, y, u, v, ...colors) => wash(c.createLinearGradient(x, y, u, v), colors)
  const halo = (x, y, r, ...colors) => wash(c.createRadialGradient(x, y, 0, x, y, r), colors)
  const oval = (color, x, y, rx, ry = rx, rotation = 0, edge, w) => {
    const p = new Path2D()
    p.ellipse(x, y, rx, ry, rotation, 0, 2 * pi)
    return stain(color, p, edge, w)
  }
  const dot = (color, xy, radius) => oval(color, ...xy, radius)
  function local (x, y, angle, fn, sx = 1, sy = 1) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.scale(sx, sy)
    fn()
    c.restore()
  }
  const cut = (p, fn) => {
    c.save()
    c.clip(p)
    fn()
    c.restore()
  }
  function random (seed) {
    let v = seed
    return () => {
      v = Math.imul(v, 1664525) + 1013904223 | 0
      return (v >>> 0) / 4294967296
    }
  }
  // A brush loaded at its center, drawn from tip to tip.
  function flick (color, width, a, b, d) {
    const ang = Math.atan2(d[1] - a[1], d[0] - a[0])
    const x = -Math.sin(ang) * width, y = Math.cos(ang) * width
    stain(color, [a, C(plus(b, x, y), d), C(plus(b, -x, -y), a)])
  }
  function star (x, y, rx, ry, color) {
    stain(color, [[x - rx, y], [x, y, x, y - ry], [x, y, x + rx, y],
      [x, y, x, y + ry], [x, y, x - rx, y]])
  }
  function paper (w, h, draw) {
    const sheet = document.createElement('canvas')
    sheet.width = w
    sheet.height = h
    const prev = c
    c = sheet.getContext('2d')
    c.lineJoin = c.lineCap = 'round'
    draw()
    c = prev
    return sheet
  }
  function coast () {
    const rnd = random(7246)
    c.fillStyle = linear(0, 0, 0, 218, '#23586c', '#56909b', '#c6bca4', '#ffb876', '#ffe69d')
    c.fillRect(0, 0, 384, 352)
    oval(halo(310, 105, 132, '#ffefae', '#ffbb6170', '#ffbb6100'), 310, 105, 132)
    for (let i = 0; i < 108; i++) {
      const x = rnd() * 450 - 25, y = 12 + rnd() * 201
      const w = rnd() ** 2 * 61 + 3
      flick(i % 3 ? '#fff5bf28' : '#34578317', rnd() * 1.7 + .25,
        [x, y], [x + w * .53, y - rnd() * 2], [x + w, y - w * .015])
    }
    const clouds = [
      'M-4 128Q8 125 17 117Q31 112 35 115Q42 102 60 111Q68 104 72 102Q91 93 98 99L126 117L95 132Z',
      'M223 106Q257 105 270 100Q275 95 283 96Q291 90 302 97Q313 95 321 98Q341 88 345 82Q350 72 360 76Q377 67 388 72L388 111L282 112Z',
      'M275 125Q310 126 322 114Q328 109 335 111Q356 102 363 106L390 95V121Z'
    ]
    for (const p of clouds) stain('#ffdaa36b', p)
    oval(linear(304, 62, 314, 145, '#fff8c8', '#ffdf8b'), 310, 102, 39.8)
    oval('#ffffff00', 310, 102, 43.6, 43.6, 0, '#ffe8aa85', .65)
    for (const [x, y, w] of [[284, 116, 89], [333, 82, 42], [248, 96, 51], [250, 120, 93], [293, 132, 52]]) {
      flick('#fba976a8', 1.45, [x, y], [x + w * .6, y - 1], [x + w, y - 1])
    }
    stain('#92677377', 'M-1 152L22 139L37 142L88 127L125 161L226 179L273 162L281 165L324 144L336 145L395 127V225H-1Z')
    stain('#80596a', 'M-2 166L32 150L55 154L94 147L154 181L259 192L300 176L321 169L348 166L378 143L403 145V230H-2Z')
    stain('#614964', 'M-1 176L12 170L60 183L94 164L129 192L278 196L312 186L323 185L340 178L369 173L391 169V225H-1Z')
    // A lantern house and an iron railing on the breakwater.
    local(334, 153, -.032, () => {
      stain('#4a3848', 'M-7 39L-4 2H4L7 39Z')
      stain('#df9160', 'M-6 37L-3 3H2L3.5 37Z')
      stain(sun, 'M-6 37L-3 4H-2L-4 36Z')
      stain('#ae4342', 'M-4 13L2.5 9L3 15L-5 19Z')
      stain('#3b2b3b', 'M-7 -1H7V1L4 4H-4L-7 1Z M-5 -8H5V0H-5Z')
      stain(ivory, 'M-4 -7H2V-2H-4Z')
      stain('#4c3342', 'M-7 -8L-3 -10L0 -13L4 -10L7 -8Z M-1 24H1V29H-1Z')
      stroke(cassis, .6, 'M0 -11V-16 M-7 0V-4H7V0 M-2 -7V-2')
      stroke(sun, .4, 'M-7 -8L0 -13 M-8 -2H8')
      dot(ivory, [-2, -5], 1.5)
    })
    stain('#343348', 'M263 214L286 207L301 206L317 197L327 197L340 190L345 177L351 174L362 178L367 178L368 166L385 157L396 226H263Z')
    for (let i = 0; i < 30; i++) {
      const x = 312 + rnd() * 76, y = 204 - (x - 312) * .37
      const h = 3 + rnd() * 14
      c.fillStyle = ['#4c3448', '#684255', '#583747'][i % 3]
      c.fillRect(x, y - h, 4 + rnd() * 8, h + 4)
      c.fillStyle = rnd() < .4 ? sun : '#b87757'
      c.fillRect(x, y - h + 1, .7 + rnd(), .9)
    }
    for (const [x, y, w, a] of [[284, 58, 7, -.14], [302, 66, 5.6, .33], [271, 72, 4.3, -.34], [318, 59, 3.3, .1], [324, 72, 3, .2]]) {
      local(x, y, a, () => {
        stain('#432d43', [[-w, -w * .34], [-w * .6, -.55 * w, 0, -.4], [w * .5, -w * .58, w, -w * .29],
          [w * .44, -w * .39, 0, 1.4], [-w * .43, -w * .35, -w, -w * .34]])
      })
    }
    c.fillStyle = linear(0, 205, 0, 350, '#c88167', '#6d6777', '#275970', '#173e4d')
    c.fillRect(0, 210, 384, 142)
    for (let i = 0; i < 410; i++) {
      const x = rnd() * 419 - 25, y = 210 + rnd() * 142
      const w = (3 + rnd() * 17) * (y - 150) / 88
      const col = Math.abs(x - 298) < 4 + rnd() * (315 - y) * .5 ? '#ffda96' : i % 3 ? '#a3c0bb71' : '#26253867'
      flick(col, .25 + rnd() * 1.48, [x, y], [x + w * .35, y + .1 - rnd()], [x + w, y - .3])
    }
    for (const [x, y, s] of [[350, 247, 1], [39, 231, .76], [295, 225, .4]]) {
      local(x, y, -.06, () => {
        stain('#282334', 'M-14 0Q2 1 14 -2L9 3H-11Z')
        stroke('#342538', .85, 'M1 0V-31')
        stain('#f9c381', 'M0 -27Q-8 -17 -10 -3L0 -4Z')
        stain('#814055', 'M3 -23L12 -5H3Z')
        stroke(ivory, .38, 'M-12 -1L1 -30L14 -2')
      }, s, s)
    }
    // Ship rigging on the dark edge of the frame.
    stroke('#422434ad', 1.2, 'M-12 200L62 -10 M-12 136L65 -15 M-10 228L46 101L81 -6')
    stroke('#d2ad82', .55, 'M-12 201L63 -10')
    stroke(ink, 5.5, 'M9 383L25 224Q32 103 -49 98')
    stain('#173843', 'M0 301Q70 315 111 291L81 363H-2Z')
    for (let i = 0; i < 132; i++) {
      const x = rnd() * 384, y = rnd() * 208
      dot(i % 3 ? '#ffefc375' : '#1b275341', [x, y], .16 + rnd() ** 3 * .62)
    }
  }
  function coat (f) {
    const a = f.sa * 4
    const wool = linear(53, 246, 277, 382, '#2d5261', '#172838', '#152739', '#335365')
    stain(wool, 'M12 360Q24 322 49 310C75 299 84 294 95 276L96 249L78 231L93 223Q146 208 235 227L265 248L251 269Q264 291 295 304Q336 316 353 359Z', ink, 2)
    stain('#1a1d2e', 'M76 233Q120 194 219 212Q259 218 267 247L237 271L110 278Z', ink, 1.6)
    stroke('#c39263', 1.3, 'M79 231Q107 208 154 208 M238 218Q263 222 267 247')
    stain('#8e443d', [[133, 199], [207 + a, 181], [204 + a, 245, 226, 267, 246, 275],
      [218, 321], [162, 324], [104, 267], [138 + a, 256, 133, 199]], ink, 1.8)
    stain('#5b2933', [[133, 198], [207 + a, 179], [204 + a, 240, 218, 254], [181 + a, 271], [142, 255, 126, 226]])
    stain('#db7251', [[206 + a, 214], [205 + a, 249, 225, 266], [214, 270], [201 + a, 246, 206 + a, 214]])
    // Folded neckerchief and shoulder piping. The knot stays on the coat.
    stain(linear(114, 231, 172, 333, '#85293a', '#ec7841', '#922738', '#551827'),
      'M90 241Q135 263 164 256Q202 249 216 241Q225 259 249 268Q249 303 222 322L201 362H145L112 303Q93 284 90 241Z', ink, 1.5)
    stain('#ffba57', 'M92 244Q143 268 171 256Q154 268 171 272Q123 273 92 244 M216 245Q226 262 245 267Q221 286 207 288Q217 275 224 273Q207 274 197 280Q215 254 216 245')
    stain('#8b2333', 'M95 259Q129 277 172 276L201 263Q179 283 170 291Q126 286 95 259 M169 299Q197 298 221 275L209 301L190 317Z')
    stroke(sun, 1.9, 'M105 267Q152 300 202 280 M208 278Q231 271 238 264 M161 316L190 343')
    stroke('#f99955', .8, 'M106 270Q151 305 205 282 M209 283Q232 273 241 266')
    stain('#f07a3c', 'M180 301L201 287Q217 295 214 307L200 320Q177 319 180 301Z', cassis, 1)
    stain('#ffb14a', 'M185 299Q202 298 210 308L204 313Q194 302 185 301')
    stain('#7d2436', 'M193 317L207 315L218 360H180Z')
    stain('#d85b3b', 'M191 315L197 317L196 347Q193 331 179 329Z')
    stain('#2a5262', 'M268 245L253 270L291 302L257 316L283 333L245 355H207Q249 302 246 272Z', ink, 1.8)
    stain('#457381', 'M268 249L252 269L266 298L246 290L236 303Q244 289 245 269Z')
    stroke('#e6aa67', 1.8, 'M258 274L287 302L248 316L274 333L240 355')
    stroke('#be8654', .65, 'M256 276L283 302L244 316L270 333L235 355')
    stain('#223546', 'M26 357Q35 323 61 310L91 294Q118 281 118 271L130 282L170 357Z')
    stain('#142535', 'M75 229Q109 242 138 276L183 358H142L87 326L102 302L58 294Q85 280 75 229Z', ink, 2)
    stain('#325668', 'M74 229Q111 243 136 276L177 347L135 304Q89 285 77 265Z')
    stain('#426d78', 'M77 232Q103 244 122 264L133 284L116 278Q103 255 77 239Z')
    stroke('#e3ae68', 1.9, 'M78 232Q96 243 99 268Q112 308 168 345 M67 296L103 302L88 326L136 354')
    stroke('#7e634d', .8, 'M82 233Q99 243 103 266Q116 307 172 343 M72 299L98 304L85 326L130 354')
    stroke('#78a399', .74, 'M26 345Q42 311 80 305 M287 305Q330 322 345 349')
    for (const [x, y] of [[307, 335], [60, 337]]) {
      oval('#0f2733', x - 1, y + 2, 8.3, 8)
      oval(linear(x, y - 6, x, y + 7, '#f7c778', '#bd804b', '#775037'), x, y, 7.5, 7, 0, ink, 1)
      oval('#70503b', x, y, 5.5, 5, 0, '#ffce72', .75)
      star(x, y, 4, 5, sun)
      dot(ivory, [x + 3.5, y - 5.6], 1)
    }
    // Three embroidered waves.
    local(122, 299, .85, () => {
      for (let i = 0; i < 3; i++) {
        stroke('#fac876', 1.7, [[-12 + i * 5, 7], [-15 + i * 5, 0, -10 + i * 5, -7]])
      }
      star(6, 0, 4, 6, sun)
    })
  }
  function silk (f) {
    const [x, y] = f.point(-53, -85, -36)
    local(x, y, f.swing * .009, () => {
      stain(linear(-68, 14, -28, 151, '#6d2039', '#d12e32', '#eb6434', '#742233'),
        'M0 0Q-61 10 -41 64Q-34 116 -122 145Q-88 146 -82 141L-110 171Q-11 130 -15 96C-14 65 -50 65 6 6Z', ink, 1.4)
      stain('#ff9443', 'M-33 80Q-32 115 -98 138Q-50 128 -34 109L-24 87Z')
      stroke('#ffc65f', 1.5, 'M-100 156Q-16 123 -24 89 M-14 11Q-52 28 -35 64')
      stroke('#d15243', 1, 'M-98 162Q-12 122 -21 92 M-9 11Q-48 29 -32 62')
    })
  }
  // A silhouette sampled from latitude rings. Neck and jaw spacing are drawn separately.
  function shell (f) {
    const rings = [
      [-109, 0, 0, 0], [-105, 29, 27, 0], [-92, 53, 54, 0], [-72, 72, 73, 0],
      [-46, 83, 82, 0], [-15, 87, 83, 0], [7, 86, 82, 0],
      [24, 84 + 4 * f.puff, 80 + 3 * f.puff, 0], [43, 78 + 3 * f.puff, 76 + 2 * f.puff, 1],
      [62, 68 + f.smile, 66, 5], [79, 49, 49, 16], [91, 29, 30, 31],
      [97, 14, 15, 42], [99, 0, 0, 48]
    ]
    const pts = []
    for (let k = 0; k < rings.length - 1; k++) {
      const a = rings[Math.max(0, k - 1)], b = rings[k], d = rings[k + 1], e = rings[Math.min(k + 2, rings.length - 1)]
      for (let h = 0; h < 4; h++) {
        const t = h / 4
        const [y, w, r, z] = b.map((v, i) => v + .5 * t * ((d[i] - a[i]) +
          t * ((2 * a[i] - 5 * v + 4 * d[i] - e[i]) + t * (-a[i] + 3 * v - 3 * d[i] + e[i]))))
        for (let i = 0; i < 64; i++) {
          const angle = pi * i / 32
          pts.push(f.point(w * Math.sin(angle), y + 2 * f.lips * Math.max(0, (y - 37) / 62), z + r * Math.cos(angle)))
        }
      }
    }
    const side = items => {
      const chain = []
      for (const p of items) {
        while (chain.length > 1) {
          const [x, y] = chain.at(-2), [u, v] = chain.at(-1)
          if ((u - x) * (p[1] - y) > (v - y) * (p[0] - x)) break
          chain.pop()
        }
        chain.push(p)
      }
      return chain.slice(0, -1)
    }
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1])
    return brush(side(pts).concat(side(pts.reverse())), true)
  }
  function hairBack (f) {
    const x = f.cx - f.sa * 16, y = f.cy
    local(x, y, -.02, () => {
      stain(linear(-102, 20, 88, -109, '#191b30', '#352236', '#562e36', '#794138'),
        'M-77 76Q-103 70 -110 40Q-115 49 -108 57Q-128 40 -112 9Q-124 -3 -113 -26Q-120 -63 -98 -84Q-79 -121 -47 -126Q-26 -148 10 -132Q27 -139 55 -119Q98 -113 100 -68Q111 -41 99 -16Q95 38 72 65L19 74Z', ink, 2.3)
      for (const [u, v, r] of [[-84, 31, 25], [-90, 8, 27], [-93, -10, 18], [-56, 57, 22]]) {
        oval('#242035', u, v, r, r)
        flick('#613741', 2, [u - 16, v + 7], [u - 27, v - 10], [u + 2, v - 21])
      }
      stroke(ink, 1.1, 'M-99 0Q-122 9 -111 32Q-96 49 -112 60 M-82 35Q-112 91 -148 56 M-112 -39Q-139 -7 -114 0')
      stroke('#8a4b4b', .7, 'M-100 -27Q-139 8 -116 36 M-90 45Q-106 76 -137 64')
    })
    const bun = f.point(-50, -82, -55)
    local(...bun, -.43 + f.swing * .005, () => {
      stain(linear(-47, 23, 37, -41, '#242238', '#4c2d40', '#77423e'),
        'M-46 21Q-65 -14 -39 -37Q-30 -54 -1 -53Q32 -56 46 -33Q61 -11 44 25L0 47Q-27 52 -46 21Z', ink, 2.3)
      for (let i = 0; i < 8; i++) {
        const off = i * 4
        flick(i % 2 ? '#835046' : '#352538', 3.5, [-48 + off * .32, 8], [-41 + off, -69 + off], [39, -34 + off])
        flick(i % 2 ? '#ffbb6e91' : '#b08672ac', 1.1, [-47 + off * .35, -2], [-34 + off, -61 + off], [16, -41 + off])
      }
      stroke(cassis, 1.1, 'M-35 15Q-77 -34 -35 -43Q-26 -45 -21 -41 M-30 -40Q-26 -60 4 -52')
    })
  }
  function hairFront (f) {
    const p = f.point
    const at = (x, y) => [f.cx + x, f.cy + y]
    const left = p(-79, 8, 20)
    const temple = p(-66, -16, 47)
    const part = p(39, -72, 45)
    const ridge = at(-33, -131)
    const x = f.cx, y = f.cy
    const cap = stain(linear(x - 89, y - 51, x + 70, y - 114, '#212034', '#3c283e', '#512d38', '#834038'),
      [left, C(at(-96, 4), at(-115, -41), at(-85, -95)),
        C(at(-68, -123), at(-38, -138), at(-10, -134)),
        C(at(25, -146), at(62, -121), at(73, -106)),
        C(at(99, -94), at(100, -52), at(86, -29)),
        C(at(84, -52), p(56, -55, 37), part),
        C(p(14, -54, 62), p(-30, -57, 66), p(-52, -38, 58)),
        C(p(-43, -37, 58), p(-54, -24, 55), temple),
        C(p(-73, -12, 48), p(-71, 8, 36), left)], ink, 1.95)
    cut(cap, () => {
      for (let i = 0; i < 15; i++) {
        const amt = i / 15
        const start = lerp(at(-111, 0), at(-79, -107), amt)
        const middle = lerp(p(-46, -50, 52), at(-12, -126), amt)
        const end = lerp(part, at(54, -119), amt)
        flick(i % 4 ? '#201a2cae' : '#cb615943', 2.6 + i % 3, start, middle, end)
        flick(i % 3 ? '#ff986739' : '#aca0a84d', i % 3 ? .75 : 1.4, plus(start, 4, 2), plus(middle, 0, 5), end)
      }
      // Salt on the sweeping lock at the temple.
      const wave = p(-62, -34, 49)
      for (let i = 0; i < 8; i++) {
        const start = lerp(plus(left, -7, -10), plus(wave, -39, -3), i / 8)
        const bend = lerp(plus(wave, -5, 1), plus(wave, -26, -12), i / 8)
        const end = p(-8 + 4 * i, -61 - 3.2 * i, 62)
        flick(['#716471', '#cdb39c', '#d4997a', '#9d9899'][i % 4], [.65, 1.55, 1.2, 4][i % 4], start, bend, end)
      }
      for (let i = 0; i < 7; i++) {
        flick(i % 2 ? '#d56d4b' : '#462638', 2, plus(part, 2 * i - 7, -26 + i), at(85, -92 + i * 3), at(89, -32 + i))
      }
    })
    // The broad red ribbon recedes with the top of the skull.
    const top = p(17, -123, -4)
    const a = plus(left, -25, -48)
    stain(linear(x - 85, y - 65, x + 49, y - 135, '#6d283a', '#d04435', '#f1683d', '#ff9750'),
      [a, C(at(-90, -87), at(-37, -125), top),
        C(at(47, -120), at(73, -97), at(79, -82)),
        C(at(40, -108), p(0, -101, 35), p(-30, -91, 43)),
        C(p(-68, -72, 43), at(-86, -46), plus(a, 0, 20))], ink, 1.4)
    stroke('#ffc472', 1.45, [plus(a, 0, 6), C(at(-82, -86), at(-33, -118), plus(top, 2, 4)), C(at(53, -113), at(65, -98), at(73, -90))])
    stroke('#8b2f36', 1.3, [plus(a, 3, 16), C(at(-73, -64), at(-24, -113), at(28, -108))])
    const seam = (t, a, b, d, e) => [0, 1].map(j =>
      a[j] * (1 - t) ** 3 + 3 * b[j] * t * (1 - t) ** 2 + 3 * d[j] * t * t * (1 - t) + e[j] * t ** 3)
    for (let i = 0; i < 12; i++) {
      const t = .16 + i * .076
      const rim = seam(t, plus(a, 0, 6), at(-82, -86), at(-33, -118), plus(top, 2, 4))
      const hem = seam(t, plus(a, 3, 16), at(-73, -64), at(-24, -113), at(28, -108))
      local(...lerp(rim, hem, .48), -.85 + t, () => {
        if (i % 3 === 1) star(0, 0, 3.5, 4, sun)
        else oval('#ffc972', 0, 0, 1.4, .9, -.2)
      })
    }
    // The wind lifts a single lock and a few separate strands.
    const tail = p(-57, -34, 55)
    stain(linear(x - 30, y - 56, x + 65, y - 106, '#3c2636', '#694049', '#a75842'),
      [plus(part, 2, 0), C(plus(part, -8, -26), p(-5, -74, 59), p(-27, -62, 60)),
        C(p(-52, -53, 40), p(-70, -52, 37), plus(tail, -27, -5)),
        C(p(-53, -56, 47), p(-27, -42, 63), p(13, -55, 63)),
        C(p(29, -63, 53), p(27, -61, 55), plus(part, 2, 0))], ink, 1.35)
    for (let i = 0; i < 7; i++) {
      flick(i % 2 ? '#ffc88262' : '#392335a8', .8 + i % 3, plus(tail, -13, -10 - i), p(-7, -52 - 4 * i, 64), plus(part, -1, -3 - i))
    }
    stroke(cassis, .9, [p(-69, -15, 43), C(p(-38, -65, 56), p(20, -39, 56), part)])
    stroke('#ef995970', 1, [ridge, C(at(-8, -146), at(45, -136), at(65, -110))])
    stroke(cassis, 1.1, [at(7, -126), C(at(43, -151), at(103, -119), at(107, -75))])
  }
  function complexion (f, face) {
    const { cx: x, cy: y, point: p, skin: m } = f
    stain(linear(x - 82, y + 24, x + 73, y - 13, '#83333b', '#b35043', '#d6744f', '#e99457', '#ffc878'), face, ink, 2.25)
    cut(face, () => {
      const chin = p(3, 96, 57)
      stain(linear(x - 98, y + 36, x + 18, y + 40, '#5b2835', '#903639', '#bb5243'),
        [[x - 122, y - 44], C(m(-59, -55), m(-73, -28), m(-64, -4)),
          C(m(-67, 23), m(-42, 44), m(-49, 50)), C(m(-33, 71), m(-15, 88), chin),
          [x, y + 115], [x - 129, y + 104]])
      stain('#7e2d3b97', [[x - 119, y - 48], C(m(-71, -72), m(-80, -31), m(-65, 3)),
        C(m(-73, 34), m(-58, 44), m(-45, 61)), C(m(-64, 50), [x - 82, y + 24], [x - 110, y + 8])])
      stain('#7c2d3589', [p(-89, -10, 24), C(m(-72, -6), m(-38, -57), m(6, -39)),
        C(m(31, -41), m(45, -58), m(62, -58)), [x + 71, y - 110], [x - 115, y - 120]])
      for (const side of [-1, 1]) {
        const [u, v] = m(side * 43, 15)
        oval(halo(u, v, 32, '#c22730a6', '#cb253a7e', '#c81d3000'), u, v, 34, 32)
        flick('#ffbd748e', 6, m(side * 55, 10), m(side * 42, 8), m(side * 31, 12))
        flick('#ffdf9073', 2, m(side * 48, 9), m(side * 38, 9), m(side * 34, 11))
        for (let i = 0; i < 9; i++) {
          const a = side * (28 + i * 3)
          const z = 15 + (i % 4) * 1.9
          flick('#86293875', .72, m(a - 2.8, z + 5), m(a - 1.2, z + 2), m(a, z))
        }
      }
      // A soft reflected band under the chin.
      flick('#f18150', 5.3, p(-52, 75, 21), p(-9, 105, 50), p(26, 85, 44))
      flick('#ffd5818c', 4, p(-11, 72, 63), p(0, 75, 66), p(13, 72, 61))
      const rnd = random(61)
      for (let i = 0; i < 55; i++) {
        const side = i % 2 ? 1 : -1
        const u = side * (15 + rnd() * 39), v = 6 + 18 * rnd()
        if (side > 0 && Math.hypot(u - 37, v - 17) < 5.8) continue
        dot(i % 4 === 2 ? '#ffdf85ad' : '#933337a1', m(u, v), .28 + rnd() ** 2 * .86)
      }
      // Grain on skin follows its coordinates, unlike the paper tooth.
      for (let i = 0; i < 450; i++) {
        const u = -70 + 137 * rnd(), v = -51 + rnd() * 127
        if (u * u / 7396 + v * v / 12321 > .84) continue
        dot(i % 3 ? '#66172b23' : '#ffe5ad38', m(u, v), rnd() * .54)
      }
      if (f.dent && f.smile > 0) {
        c.globalAlpha = f.smile
        flick('#99333c', 1.65, m(34, 20), m(37, 16), m(40, 17))
        flick('#ffd780', 1.28, m(35, 21), m(38, 20), m(40, 18))
        c.globalAlpha = 1
      }
      stroke('#ffde879d', 4, face)
    })
    stroke(cassis, 1.6, face)
  }
  function ear (f, side) {
    const [x, y] = f.point(side * 82, 5, 5)
    local(x, y, -.2 * side, () => {
      stain(linear(8, 21, -14, -10, '#85323a', '#d66c46', '#f2a654'),
        'M10 -10C3 -30 -18 -25 -19 -8C-20 3 -15 10 -11 13Q-7 17 -6 26C-3 36 13 38 14 22Z', ink, 1.6)
      stain('#8d3435', 'M-14 0Q-15 -15 -6 -17Q4 -16 6 -6Q-2 -9 -3 -3Q-5 1 2 5Q8 7 7 12Q5 18 -1 18Q-4 13 -6 10Q-5 -3 -14 0Z')
      stroke('#552633', 1, 'M-14 -5Q-13 -17 -5 -16Q2 -15 5 -6 M-6 9Q-10 5 -13 1')
      stroke('#ffba63', 1.3, 'M-12 -15Q-4 -22 3 -13 M-8 8Q-5 18 1 21')
      dot(sun, [-14, 4], 1.1)
    }, -side, 1)
  }
  function jewel (f, side) {
    const [x, y] = f.point(side * 84, 31, 11)
    local(x, y, -f.swing * .016, () => {
      oval('#ec9b37', 0, 0, 4.6, 4, 0, ink, 1.1)
      dot(ivory, [1, -1], 1.85)
      stroke(ink, 3, 'M0 3V13')
      stroke('#ffcb58', 1.2, 'M0 3V13')
      stain('#ad5928', 'M0 7Q4 14 13 21Q3 31 0 43Q-4 34 -13 23Q-5 16 0 7Z', ink, 1.3)
      stain('#ffcd63', 'M0 8Q3 15 12 21L0 41L-11 23Z')
      stain('#186271', 'M0 13L8 22L0 34L-8 23Z', ink, .9)
      stain('#4dbbae', 'M0 14L7 22L0 32L-2 22Z')
      star(1, 21, 3.8, 7, ivory)
      dot(sun, [0, 43], 2)
      dot(ivory, [7, 17], 1.5)
    })
  }
  function aperture (eye) {
    return brush(eye.upper.concat(eye.lower.slice().reverse()), true)
  }
  function irisPath ({ iris: i }) {
    const circle = new Path2D(), path = new Path2D()
    circle.arc(0, 0, 1, 0, 2 * pi)
    path.addPath(circle, new DOMMatrix([i.ax, 0, i.bx, i.by, i.x, i.y]))
    return path
  }
  function paintEye (f, eye, glint) {
    const { upper: u, lower: l, iris, side: s } = eye
    const start = u[0], end = u.at(-1)
    const p = (i, dx, dy) => plus(u[i], dx * s, dy)
    const q = (i, dx, dy) => plus(l[i], dx * s, dy)
    // The socket and lid fold. The visible opening comes directly from the mask.
    stain('#76233849', [p(0, -4, -10), C(p(33, 0, -17), p(55, 2, -15), p(80, 11, -4)),
      C(q(80, 3, 4), q(57, 2, 9), q(22, 1, 6)), C(q(1, 1, 3), q(0, -3, -1), p(0, -4, -10))])
    stain('#ad443ba8', [p(0, -1, -4), C(p(24, -3, -10), p(52, 5, -9), p(80, 7, -3)),
      C(p(76, 2, 3), q(32, 4, 1), q(0, -1, -4))])
    flick('#712a36', 1.1, p(8, -1, -3), p(32, 0, -15), p(80, 6, -3))
    flick('#ffac68', 1, p(13, -1, -2), p(32, 0, -9), p(56, 1, -1.5))
    const hole = aperture(eye)
    stain(linear(...u[40], ...l[40], '#c4897b', '#fbe1b6', '#ffefc9'), hole)
    if (f.lid > 0) cut(hole, () => {
      const x = iris.x, y = iris.y
      stain(linear(x, y - 8, x + 1, y + 9, '#281927', '#214049', '#2f706f', '#d8aa54'), irisPath(eye), ink, 1.45)
      const rnd = random(31)
      for (let j = 0; j < 19; j++) {
        const a = j / 19 * pi
        const ray = r => [x + .88 * Math.cos(a) * r, y + Math.sin(a) * r]
        stroke(j % 2 ? '#f8d16f91' : '#28152e9f', .43, [ray(4.1 + rnd()), ray(6.8 + rnd())])
      }
      oval('#1a1323', x, y, 4.22, 5.2)
      stroke('#39162b51', 6.8, u)
      if (glint) {
        oval(ivory, x + 2.85, y - 2.52, 1.97, 1.44, -.42)
        dot(ivory, [x + .25, y - 4.7], .71)
        dot('#fff3c8bc', [x - 4, y + 3.6], .83)
      }
    })
    const extended = p(80, 6 + 1.5 * f.lid, -4.5)
    const lash = u.map(([x, y], i) => [x, y - .3 - Math.sin(i / 80 * 2.3) * 2.05])
    stain(ink, [...u, extended, p(80, -2, -2.5), ...lash.reverse()])
    stroke(ink, 1.05, u)
    stroke('#562134', .78, l.slice(0, 30))
    stroke(cassis, 1.04, l.slice(53))
    flick('#442236', 1, q(55, -3, 1.2), q(72, 1, 3.8), q(80, 7, -.6))
    flick(ink, 1.3, p(67, 0, -1), p(76, 2, -3), p(80, 4.2, -7.7))
    flick(ink, 1.2, end, p(80, 2, -1), p(80, 7, -1))
    dot('#f7b676', start, .85)
    flick('#77303d', .68, q(9, -1, 3), q(41, 1, 10.5 - f.smile * 3), q(67, 4, 2.5))
    flick('#ffd487ae', 1.25, q(8, 0, 2), q(26, 3, 4.2), q(42, 2, .88))
    if (f.smile > 0) {
      c.globalAlpha = f.smile
      flick('#813139', 1.01, q(78, 1, 4), q(80, 4, 3), q(80, 9, 5))
      c.globalAlpha = 1
    }
    // The two brows lead at different times.
    const b = (t, lift) => {
      const v = -30 - t * 3 - f.brow * (s === -1 ? 7 : 3.4) * (1.15 - t * .7) + lift
      return f.point(s * (11 + 46 * t), v, 76 - 18 * t ** 2)
    }
    stain(linear(...b(0, 0), ...b(1, -5), '#623140', '#321d31', '#432033'), [
      b(0, 0), C(b(.31, -6), b(.56, -11), b(.78, -7)),
      C(b(.93, -5), b(.98, -3), b(1, 0)), C(b(.75, -4), b(.69, -4), b(.5, -2)),
      C(b(.22, 1), b(.07, 6), b(0, 0))], '#30182c', .7)
    flick(ink, 1.05, b(.04, 1), b(.02, -1), b(-.025, -2.4))
    flick('#d27859', .7, b(.35, -3), b(.67, -9.4), b(.91, -5))
  }
  function nose (f) {
    const p = f.point
    const w = f.smile * 2 + f.puff
    const tip = p(0, 16, 97)
    stain('#99333888', [p(-8, -26, 76), C(p(-6, -17, 84), p(-8, 6, 84), p(-13, 16, 85)),
      C(p(-20, 24, 78), p(-6, 26, 82), p(-2, 29, 87)), p(7, 18, 88),
      C(p(-2, 8, 95), p(-4, -12, 82), p(5, -26, 77)), C(p(0, -21, 78), p(-5, -24, 77), p(-8, -26, 76))])
    stain(linear(...p(-8, 20, 88), ...p(5, 10, 95), '#a33939', '#f18750', '#ffbf6f'),
      [p(-8, 17, 90), C(p(-4, 11, 91), p(-2, -9, 88), p(2, -24, 78)),
        C(p(6, -13, 83), p(8, 5, 90), p(10, 12, 92)),
        C(p(12, 18, 95), p(8, 22, 93), p(2, 22, 90)), C(p(-2, 24, 90), p(-7, 19, 89), p(-8, 17, 90))])
    flick('#913537', 1, p(4, -19, 80), p(7, 1, 89), p(11, 12, 94))
    flick('#ffe29a', 2.2, p(-1.4, 9, 95), p(2, 0, 91), p(1.2, -10, 85))
    oval('#ffd483', ...plus(tip, 1, -3), 4.15, 1.88, -.24)
    dot('#ffe6a6', plus(tip, 5.5, -3.1), .82)
    const a = p(-13 - w, 21, 85), b = p(-6, 23, 88)
    stain('#632332', [a, C(p(-13, 18, 84), p(-9, 20, 87), b), C(p(-9, 21, 86), p(-10, 24, 86), a)])
    flick('#773139', 1.1, p(-9, 12, 84), p(-21, 19, 82), p(-12, 24, 83))
    flick('#7c2b36', 1.2, p(4, 23, 89), p(8, 19, 88), p(12 + w, 21, 85))
    stroke('#852a33', .77, [p(-4, 23, 89), C(p(-1, 25, 87), p(4, 25, 87), p(5, 22, 89))])
    flick('#9d3e3b', 1, p(-3, 25, 84), p(-4, 29, 84), p(-4, 32, 81))
  }
  function smile (f) {
    const j = f.lips, s = f.smile, puff = f.puff
    const w = 20.5 + 9 * s - 9 * puff
    const p = (t, h, z = 0) => f.point(t * w, 44 + h + 1.6 * puff, 79 - 9 * t * t + 3 * puff + z)
    const a = p(-1, -8.6 * s - 1), b = p(1, -7.8 * s - .7)
    const crease = -1.5 * s - .28
    const gap = 8.6 * j
    const top = [a, C(p(-.6, crease), p(-.3, -1.2), p(0, -.5, 2)), C(p(.32, -1.3), p(.6, crease), b)]
    const inside = C(p(.45, gap + 1.5), p(-.3, gap + 2), a)
    const lip = C(p(.36, gap + 10), p(-.48, gap + 10), a)
    flick('#933839c8', 3.5, p(-.5, gap + 9), p(-.05, gap + 16), p(.38, gap + 8))
    stain('#ea6349', [...top, lip], '#772735', .78)
    const opening = stain('#541e2e', [...top, inside])
    if (j > 0) cut(opening, () => {
      stain('#ffe4af', [p(-.86, -7), p(.83, -7), p(.8, .25), C(p(.46, gap * .62), p(-.5, gap * .68), p(-.81, -.4))])
      flick('#c54852', 2.3, p(-.58, gap), p(0, gap * .5), p(.58, gap + .9))
    })
    stain(linear(...a, ...b, '#7c2037', '#a72c3c', '#ce4942'),
      [a, C(p(-.52, -4), p(-.32, -8), p(-.09, -4.9, 2)),
        C(p(.12, -3), p(.12, -9), p(.44, -5)), C(p(.62, -4), p(.78, -4), b),
        C(p(.6, crease), p(.3, -1.3), p(0, -.5, 2)), C(p(-.3, -1.2), p(-.6, crease), a)])
    stroke('#5b1d2a', 1, top)
    flick('#ffa56d', 1.7, p(-.19, gap + 4), p(.12, gap + 6, 2), p(.44, gap + 3))
    dot('#ffd899', p(.5, gap + 3), .8)
    for (const side of [-1, 1]) {
      const corner = side < 0 ? a : b
      dot('#7c2a32', corner, 1.2)
      flick('#9c3541', 1, plus(corner, -2 * side, -7), plus(corner, 5 * side, -4), plus(corner, 2 * side, 4))
      flick('#ffb368', 1.4, plus(corner, -2 * side, 7), plus(corner, 2 * side, 8), plus(corner, 4 * side, 1))
    }
  }
  function sheetGrain () {
    const w = c.canvas.width, h = c.canvas.height
    const data = c.createImageData(w, h), rnd = random(945)
    for (let i = 0; i < data.data.length; i += 4) {
      const light = rnd() < .5
      data.data[i] = light ? 255 : 28
      data.data[i + 1] = light ? 223 : 18
      data.data[i + 2] = light ? 164 : 41
      data.data[i + 3] = Math.floor(rnd() * 20)
    }
    c.putImageData(data, 0, 0)
  }
  function diagram (mark, check) {
    if (mark.anchors.length) {
      const triangle = [...mark.anchors, mark.anchors[0]]
      stroke(ink, 1.6, triangle)
      stroke('#fef7c9', .72, triangle)
      for (const q of mark.anchors) {
        dot(ink, q, 1.75)
        dot(ivory, q, 1.15)
      }
    }
    const [x, y] = mark.target
    const ring = new Path2D()
    ring.arc(x, y, 3.6, 0, 2 * pi)
    stroke(ink, 1.7, ring)
    stroke('#76ffe6', .85, ring)
    const [u, v] = check.target
    stain('#76ffe6', [[u, v - 2], [u + 1.8, v], [u, v + 2], [u - 1.8, v]], ink, .5)
    dot(ink, check.ink, .66)
  }
  function draw (canvas, data) {
    const { pose: f, eyes, glint = true } = data
    c = canvas.getContext('2d')
    c.setTransform(canvas.width / 384, 0, 0, canvas.height / 352, 0, 0)
    c.lineJoin = c.lineCap = 'round'
    if (!harbor) {
      harbor = paper(1152, 1056, () => { c.scale(3, 3); coast() })
      tooth = paper(768, 704, sheetGrain)
    }
    c.drawImage(harbor, 0, 0, 384, 352)
    silk(f)
    hairBack(f)
    coat(f)
    ear(f, 1)
    jewel(f, 1)
    const face = shell(f)
    complexion(f, face)
    ear(f, -1)
    cut(face, () => {
      for (const eye of eyes) paintEye(f, eye, glint)
      nose(f)
      smile(f)
    })
    hairFront(f)
    jewel(f, -1)
    c.drawImage(tooth, 0, 0, 384, 352)
    if (data.mark) finish(canvas, data.mark, data.check, data.guides)
  }
  function finish (canvas, mark, check, guides) {
    c = canvas.getContext('2d')
    // One gold spot. Its painted center has the same address as the test probe.
    dot('#77312d', mark.ink, 2.66)
    dot('#ffc948', mark.ink, 2.13)
    dot(ivory, plus(mark.ink, .45, -.55), 1.24)
    if (guides) diagram(mark, check)
  }
  return { draw, finish, aperture, irisPath, shell }
})()
