// The morning connection. Original art and software renderer, MIT.
// Side view, painted in reference pixels with a 96 m world period.
const shoreScene = (() => {
  const width = 960, height = 540, focal = 480, cycle = 96
  const depths = Object.freeze([4, 8, 16])
  const modes = Object.freeze(['clear', 'uniform', 'depth', 'permuted'])
  const fog = Object.freeze([134, 158, 165])
  const uniform = Math.sqrt(depths.reduce((s, z) => s + Math.exp(-.16 * z), 0) / 3)
  const mod = (n, period) => (n % period + period) % period
  const tau = Math.PI * 2

  function positionOf(distance) {
    if (!Number.isFinite(distance)) throw new RangeError('Expected finite signed metres')
    return Math.round(mod(distance, cycle) * 1e6) / 1e6 % cycle
  }

  function transmission(mode, z) {
    if (!depths.includes(z)) throw new RangeError('Choose 4, 8 or 16 m')
    if (mode === 'clear') return 1
    if (mode === 'uniform') return uniform
    if (mode === 'depth') return Math.exp(-.08 * z)
    if (mode === 'permuted') return Math.exp(-.08 * 64 / z)
    throw new RangeError('Unknown atmosphere')
  }

  function leftPx(distance, z) {
    if (!Number.isFinite(distance) || !depths.includes(z)) throw new RangeError('Invalid translation')
    return distance * (focal / z)
  }

  function random(seed) {
    let state = seed | 0
    return (lo = 0, hi = 1) => {
      state ^= state << 13
      state ^= state >>> 17
      state ^= state << 5
      return lo + (hi - lo) * ((state >>> 0) / 4294967296)
    }
  }

  function surface(w, h) {
    const canvas = typeof document === 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    return canvas
  }

  function pens(c) {
    function polyline(v) {
      c.beginPath()
      c.moveTo(v[0], v[1])
      for (let k = 2; k < v.length; k += 2) c.lineTo(v[k], v[k + 1])
    }
    function paint(fill, edge, weight) {
      if (fill) {
        c.fillStyle = fill
        c.fill()
      }
      if (edge) {
        c.strokeStyle = edge
        c.lineWidth = weight
        c.stroke()
      }
    }
    function polygon(fill, pts, edge, weight = 1) {
      polyline(pts)
      c.closePath()
      paint(fill, edge, weight)
    }
    function line(ink, weight, pts) {
      polyline(pts)
      paint(null, ink, weight)
    }
    function path(fill, d, edge, weight = 1) {
      const shape = new Path2D(d)
      if (fill) {
        c.fillStyle = fill
        c.fill(shape)
      }
      if (edge) {
        c.strokeStyle = edge
        c.lineWidth = weight
        c.stroke(shape)
      }
    }
    function box(fill, x, y, w, h) {
      c.fillStyle = fill
      c.fillRect(x, y, w, h)
    }
    function panel(fill, x, y, w, h, r, edge, weight = 1) {
      c.beginPath()
      c.roundRect(x, y, w, h, r)
      paint(fill, edge, weight)
    }
    function oval(fill, x, y, a, b, edge, weight = 1, turn = 0) {
      c.beginPath()
      c.ellipse(x, y, a, b, turn, 0, tau)
      paint(fill, edge, weight)
    }
    function ramp(grad, stops) {
      for (const [offset, color] of stops) grad.addColorStop(offset, color)
      return grad
    }
    const wash = (top, bottom, ...stops) => ramp(c.createLinearGradient(0, top, 0, bottom), stops)
    const glow = (x, y, r, ...stops) => ramp(c.createRadialGradient(x, y, 0, x, y, r), stops)
    function at(x, y, sx = 1, sy = sx) {
      c.save()
      c.translate(x, y)
      c.scale(sx, sy)
    }
    const back = () => c.restore()
    c.lineJoin = c.lineCap = 'round'
    return {c, at, back, polygon, line, path, box, panel, oval, wash, glow}
  }

  // Small, smooth variations in the paint. The fibres are fixed to the
  // material and wrap with it. No frame-dependent noise enters the scene.
  function pigment(pixels, w, h) {
    const r = random(7919 * w + h)
    const cols = Math.ceil(w / 12), rows = Math.ceil(h / 4) + 1
    const tint = Float32Array.from({length:cols * rows}, () => r(-4.9, 4.9))
    for (let y = 0; y < h; y++) {
      const row = (y >> 2) * cols, fy = (y & 3) * .25
      for (let j = 0; j < cols; j++) {
        const u = row + j, v = row + (j + 1) % cols
        const shade = tint[u] + (tint[u + cols] - tint[u]) * fy
        const shade2 = tint[v] + (tint[v + cols] - tint[v]) * fy
        for (let i = 0; i < 12; i++) {
          const x = j * 12 + i
          if (x >= w) break
          const k = y * w + x, paint = pixels[k]
          if (paint >>> 24 !== 255) continue
          const n = Math.round(shade + (shade2 - shade) * (i / 12))
          if (!n) continue
          const red = Math.max(0, Math.min(255, (paint & 255) + n))
          const green = Math.max(0, Math.min(255, (paint >>> 8 & 255) + n))
          const blue = Math.max(0, Math.min(255, (paint >>> 16 & 255) + n))
          pixels[k] = red | green << 8 | blue << 16 | 0xff000000
        }
      }
    }
  }

  // Every plate has an explicit vertical extent. Filtering of the painted
  // source happens here. The scrolling pass works in reference pixels.
  function plate(w, top, bottom, draw, scale = 1) {
    const h = bottom - top
    let c = surface(w * scale, h * scale).getContext('2d', {willReadFrequently:true})
    c.scale(scale, scale)
    c.translate(0, -top)
    draw(pens(c))
    if (scale !== 1) {
      const base = surface(w, h).getContext('2d', {willReadFrequently:true})
      base.drawImage(c.canvas, 0, 0, w, h)
      c = base
    }
    const pixels = new Uint32Array(c.getImageData(0, 0, w, h).data.buffer)
    if (bigEndian) for (let i = 0; i < pixels.length; i++) pixels[i] = swap(pixels[i])
    pigment(pixels, w, h)
    return {w, h, top, pixels}
  }

  function ripple(p, rand, ink, x, y, w, h) {
    const pts = [], foot = []
    for (let j = 0; j <= 8; j++) {
      const t = j / 8, d = Math.sin(t * Math.PI) * h
      pts.push(x + w * t, y - rand(.06, .86) * d)
      foot.unshift(x + w * t, y + rand(.12, .69) * d)
    }
    p.polygon(ink, pts.concat(foot))
  }

  function dawn(p) {
    const {at, back, path, box, oval, wash, glow} = p
    const r = random(71737)
    box(wash(0, 228, [0, '#6295ad'], [.35, '#b1c7c9'], [.68, '#f3d3af'], [1, '#f5aa78']), 0, 0, 960, 229)
    box(glow(663, 129, 408, [0, '#ffe6ad'], [.4, '#ffe4b68e'], [1, '#ffd49200']), 250, 0, 710, 228)
    // Scalloped cloud shelves cut by thin horizontal strands.
    path('#acc4c96b', 'M0 0H570Q518 5 459 6L490 9 343 16Q272 6 206 21L88 27 0 31Z')
    path('#ffdfb994', 'M0 22L89 23Q118 12 184 21Q221 16 239 24Q316 27 362 34L250 33 265 37Q119 33 69 41L0 42Z')
    path('#849eaa54', 'M0 14Q113 11 209 19L185 24 277 28 0 31Z')
    path('#fbe7c7d1', 'M138 70L229 66Q246 58 286 61Q326 44 360 58Q381 50 414 65L476 67 421 69 458 72 314 72Q304 68 280 69Z')
    path('#d1c4b987', 'M189 66Q244 65 265 61L301 62 316 58Q339 50 364 61L382 59 402 65 325 64 356 67Z')
    path('#fff0c8bc', 'M806 25Q866 21 882 10Q902 13 907 7L960 2V47L823 41 848 39 733 36Q770 32 790 34Z')
    path('#a1b5b39c', 'M848 25Q892 5 960 11V33L775 33 847 28Z')
    path('#fff1d8ae', 'M960 63L915 65Q873 55 827 72L761 77 789 81 690 84 837 85 960 76Z')
    for (let i = 0; i < 250; i++) {
      const y = r(2, 158), x = r(-155, 961)
      ripple(p, r, i % 4 ? '#fffada2c' : '#5d89a21a', x, y, r(43, 226), r(.52, 2.46))
    }
    for (const [x, y, w] of [[107, 37, 254], [206, 71, 244], [332, 76, 96],
      [406, 98, 121], [746, 83, 160], [783, 41, 125], [397, 33, 119]]) {
      for (let i = 0; i < 7; i++) ripple(p, r, '#ffefd3b2', x + r(-19, 39), y + r(-1, 2), r(w * .25, w), r(.33, 1.24))
    }
    box(glow(665, 126, 134, [0, '#ffffcd'], [.33, '#ffdf9e96'], [1, '#ffd78b00']), 524, 0, 293, 232)
    oval('#fffed3', 665, 126, 41.7, 41.7)
    for (const [x, y, w, h] of [[602, 120, 51, .81], [662, 137, 111, 1.2], [572, 147, 193, 1.5], [650, 153, 121, 1]]) {
      ripple(p, r, '#ffd1889e', x, y, w, h)
    }
    for (const [x, y, s, a] of [[399, 71, 1.1, -.2], [369, 56, .64, .24], [435, 80, .82, .22], [477, 55, .44, -.13], [503, 67, .41, .04]]) {
      at(x, y, s)
      p.c.rotate(a)
      path('#38535f', 'M-13-6Q-5-5 0 0Q4-4 12-4Q4-2 0 2Q-3-3-13-6Z')
      path('#fff2d2', 'M-12-6Q-4-6 0 0Q-7-5-12-6Z')
      back()
    }
  }

  function pine(p, r, x, y, s, side, dark, light) {
    const {at, back, path, polygon, oval} = p
    at(x, y, s * side, s)
    path(dark, 'M-7 1Q2-7-5-19T3-42L7-65 21-78 10-59 9-40Q-3-30 2-18Q9-1 15 1ZM-1-21L20-30 32-44 23-29 0-18ZM7-40L-8-41-23-53-12-46 7-44ZM8-51L22-50Q35-54 42-66L33-52 23-48 7-48Z')
    for (const [u, v, w, h] of [[30, -42, 24, 8], [-19, -53, 22, 7], [40, -62, 21, 6], [15, -73, 25, 10]]) {
      const pts = [u - w, v], foot = []
      for (let j = -7; j < 8; j++) {
        const t = j / 8
        pts.push(u + w * t, v - (1 - t * t) * h * r(.5, 1.08))
        foot.unshift(u + w * t, v + (1 - t * t) * h * r(.1, .43))
      }
      polygon(dark, pts.concat([u + w, v], foot))
      for (let j = 0; j < 12; j++) {
        const t = r(-.9, .9)
        const a = u + w * t, b = v - (1 - t * t) * h * .6
        oval(dark, a, b, r(3, 8), r(2, 5))
        oval(light, a + 1, b - 2, r(3, 7), r(1, 3))
      }
    }
    back()
  }

  function coast(p) {
    const {c, path, polygon, box, line, wash, at, back, oval} = p
    const r = random(1279)
    // An old volcano behind three spurs of the coast.
    path(wash(49, 198, [0, '#7695a3'], [.54, '#8ba2aa'], [1, '#e8c7aa']),
      'M-8 140Q133 137 194 99Q244 77 258 64L276 52 299 53 315 49Q375 99 400 108Q439 126 531 155L619 199H-8Z')
    path('#efd1aeaf', 'M316 50Q387 108 422 117L539 163 399 139 376 119 373 123 351 106 340 112 309 82 274 82 295 53Z')
    path('#f7e6d1', 'M202 96L239 78 276 52 297 54 315 49Q341 71 369 88L352 85 330 70 336 83 330 82 307 64 314 80 295 72 270 88 274 76 256 88 251 85 229 91 246 78Z')
    path('#9caab4', 'M291 56L235 98 257 85 254 90 280 76 278 83 298 64 303 70 303 59 315 51Z')
    for (let i = 0; i < 55; i++) {
      const x = r(279, 322), d = r(-61, 69), y = r(61, 75)
      const h = Math.max(Math.abs(d) * .73, r(12, 65))
      polygon(i % 3 ? '#4064812a' : '#fff2d345', [x, y + 4, x + d, y + h, x + d * .74 + r(.7, 4), y + h * .78])
    }
    path(wash(104, 223, [0, '#78959d'], [1, '#f7d4a8']),
      'M0 138L71 125 161 128 184 117 249 145 289 130 331 146 384 134 416 143 457 134 498 154 539 158 568 172 602 171 621 180 655 184 686 172 703 168 727 149 764 163 801 151 818 130 876 139 922 121 960 146V228H0Z')
    path(wash(128, 223, [0, '#537c90'], [1, '#cdc5aa']),
      'M0 98L48 121 90 114 137 131 184 128 222 156 268 148 303 166 332 161 343 169 397 178 425 176 443 188 506 196 542 211 647 216 717 197 750 179 781 191 818 148 860 166 960 100V226H0Z')
    for (const [x, y, w] of [[82, 121, 258], [267, 148, 151], [320, 108, 167], [482, 167, 211], [683, 146, 127], [715, 172, 124], [111, 177, 226]]) {
      for (let j = 0; j < 9; j++) ripple(p, r, '#fff2d042', x + r(-62, 22), y + r(-3, 4), w * r(.63, 1.13), r(.58, 8))
    }
    function headland(shape, x0, x1, hue, y) {
      path(hue, shape)
      c.save()
      c.clip(new Path2D(shape))
      for (let j = 0; j < 256; j++) {
        const u = r(x0, x1), v = r(y, 220), w = r(1, 16), h = r(11, 48), dx = r(-12, 10)
        polygon(j % 3 ? '#1e48543a' : '#ffe6ad3b',
          [u, v, u + w, v - 3, u + w * .6, v + h * .28, u + dx, v + h, u + dx * .4, v + h * .3])
      }
      c.restore()
    }
    for (let j = 0; j < 42; j++) {
      const x = j * 9 + r(-6, 4), y = 117 + x * .34
      pine(p, r, x, y, r(.12, .42), 1, '#456b78', '#658386')
    }
    headland('M0 98L16 111 50 121 71 118 103 138 121 131 137 155 162 159 191 161 218 174 231 176 251 193 298 194 326 213 382 222H0Z',
      -2, 362, wash(99, 222, [0, '#375c70'], [1, '#739498']), 94)
    for (const [x, y, s] of [[905, 171, .25], [917, 164, .43], [935, 163, .51], [950, 160, .69], [966, 132, .8]]) {
      pine(p, r, x, y, s, -1, '#315969', '#5a7b79')
    }
    headland('M728 225L747 218 781 214 788 200 802 198 824 182 841 179 852 165 872 151 903 157 919 149 946 141 960 137V224Z',
      753, 964, wash(134, 225, [0, '#375d68'], [1, '#5a8083']), 136)
    // A lantern tower on the breakwater.
    at(869, 158)
    polygon('#ffe0aa', [-9, 0, -4, -42, 4, -42, 9, 0])
    polygon('#738288', [1, -42, 4, -42, 9, 0, 3, 0])
    polygon('#af563b', [-5.4, -32, 5.4, -32, 6.3, -24, -6.3, -24])
    box('#3c5760', -8, -44, 16, 3.6)
    box('#41606b', -5, -54, 10, 10)
    box('#ffeb9b', -3.5, -52, 5, 7)
    polygon('#9b5140', [-7, -54, -.5, -59, 7, -54])
    line('#34515b', 1, [0, -63, 0, -59])
    oval('#ffec9d', -2, -48.5, 2.6, 2.6)
    box('#4b5960', -2, -9, 4, 9)
    box('#e8c997', 10, -7, 14, 8)
    polygon('#8a583b', [7, -7, 14, -13, 23, -13, 27, -7])
    back()
    box(wash(122, 222, [0, '#ffead000'], [1, '#ffe6be69']), 0, 117, 960, 107)
  }

  function inlet(p) {
    const {box, glow, wash, line, at, back, polygon} = p
    const r = random(2273)
    box(wash(220, 540, [0, '#fbdaac'], [.13, '#bcc6b9'], [.4, '#6b9ca2'], [.78, '#2f7080'], [1, '#1f4b60']), 0, 220, 960, 320)
    box(glow(54, 196, 437, [0, '#254d61be'], [.67, '#23627978'], [1, '#2c617900']), 0, 220, 499, 320)
    box(glow(942, 232, 222, [0, '#355462ce'], [1, '#1c4a5500']), 697, 220, 263, 320)
    at(665, 220, .5, 1)
    box(glow(0, 0, 238, [0, '#ffdf92cd'], [.52, '#ffd8906f'], [1, '#ffce8600']), -242, 0, 484, 243)
    back()
    for (let i = 0; i < 2005; i++) {
      const x = r(-30, 977), v = r() ** 1.67
      const w = r(6, 70) * (.38 + v)
      const warm = Math.abs(x - 665) < r(16, 104 + v * 173)
      const ink = warm ? ['#fffac29e', '#ffbf837a', '#fffcd382'] : ['#abd6cf51', '#254b652a', '#28566829']
      ripple(p, r, ink[i % 3], x - w * .5, 220 + 318 * v, w, r(.45, 1.7 + v))
    }
    for (const [x, y, s] of [[512, 226, .78], [822, 231, .54], [606, 224, .47]]) {
      at(x, y, s)
      polygon('#fff6ce', [2, 1, 1, -21, 11, -.5])
      polygon('#e4a469', [0, 0, -1.4, -17, -10, 0])
      polygon('#5a6f6e', [-14, .4, 13, .4, 9, 4, -11, 3])
      line('#577176', .95, [0, -23, .3, 1])
      back()
    }
  }

  function landscape(p) {
    dawn(p)
    coast(p)
    inlet(p)
  }

  // Shuttered timber fronts, paper panels and two kinds of tiled eaves.
  function townhouse(p, r, x, y, w, h, variant) {
    const {at, back, box, line, polygon, oval, panel, path} = p
    const wood = '#453837', roof = '#233e4a'
    const wall = ['#d4a267', '#f0d3a1', '#a75234', '#847256', '#44646b'][variant % 5]
    at(x, y)
    box(wood, 0, -h, w, h)
    box(wall, 3, -h + 3, w - 6, h - 4)
    for (let v = 7; v < w - 5; v += 5) box('#482e2748', v, -h + 4, 1, h - 5)
    box('#342c309c', 1, -h, w - 2, 11)
    box('#a7764d', w - 4, -h + 5, 1.4, h - 5)
    box('#261e24', -1, -2, w + 2, 3)
    const levels = h > 48 ? 2 : 1
    for (let j = 0; j < levels; j++) {
      const y0 = -h + 13 + j * (h - 12) / levels
      const wh = Math.min((h - 13) / levels - 4, 21)
      box('#372f32', 5, y0, w - 10, wh)
      for (let u = 6; u < w - 9; u += 6) {
        const ink = r() > .58 ? '#facb78' : r() > .59 ? '#9a8a6b' : '#3f5860'
        box(ink, u, y0 + 1, 4.5, wh - 3)
        box('#302d31', u + 1.6, y0, .7, wh - 1)
      }
      box(wood, 2, y0 + wh * .45, w - 3, 1.4)
      box(wood, 0, y0 + wh, w, 2)
      box('#c8995c', 1, y0 + wh + 2, w - 2, 1)
      if (j) box('#34252f', 1, y0 + wh - 2, w - 2, 2.2)
    }
    for (let i = 0; i < 3; i++) box(wood, 2 + (w - 6) * i * .5, -h, 2.3, h)
    if (variant % 2) {
      const m = w * .5
      polygon(wall, [-2, -h + 1, m, -h - 19, w + 1, -h + 1])
      polygon(roof, [-8, -h - 2, 3, -h - 3, m, -h - 23, w - 4, -h - 3,
        w + 9, -h - 2, w + 5, -h + 4, m, -h - 14, -3, -h + 4])
      line('#b79364', 1.3, [-6, -h - 1, m, -h - 22, w + 7, -h - 2])
      box(wood, m - 2, -h - 22, 4, 22)
      box(roof, -5, -h, w + 10, 5)
    } else {
      polygon(roof, [-9, -h - 1, -2, -h - 3, 9, -h - 15, w - 9, -h - 15,
        w + 2, -h - 3, w + 9, -h - 1, w + 5, -h + 4, -4, -h + 4])
      for (let u = 6; u < w - 5; u += 4) {
        line('#688087', .85, [u, -h - 14, u + (u - w * .5) * .31, -h - 1])
      }
      box('#192d38', 5, -h - 17, w - 10, 3)
      box('#c9b793', 4, -h - 17, w - 8, 1)
      line('#c89960', 1, [-6, -h, w + 6, -h])
    }
    if (variant > 1) {
      const a = ['#b34227', '#275162', '#a33a28', '#cb742d', '#315353'][variant % 5]
      box(roof, -3, -28, w + 6, 4)
      for (let u = 3; u < w - 7; u += 8) {
        box(a, u, -24, 7.5, r(7, 12))
        box('#fedda7', u, -22, 7, .9)
      }
      for (const u of [4, w - 5]) {
        oval('#de5922', u, -18, 3.3, 5.5, '#6a3825', .8)
        box('#ffc675', u - 1.8, -20, 1.4, 5)
        box(wood, u - 2, -24, 4, 1.5)
      }
    }
    back()
  }

  function cable(p, x, y, end, stop, sag, ink, thickness) {
    const mid = (x + end) / 2
    p.c.beginPath()
    p.c.moveTo(x, y)
    p.c.quadraticCurveTo(mid, (y + stop) / 2 + sag * 2, end, stop)
    p.c.lineWidth = thickness
    p.c.strokeStyle = ink
    p.c.stroke()
  }

  function jetty(p, r, x, y, w) {
    const {box, line} = p
    for (let i = 0; i < 122; i++) {
      ripple(p, r, i % 3 ? '#233e5293' : '#30596952', x + r(-11, w - 37), y + 8 + r() ** 2 * 30, r(19, 66), r(.87, 4))
    }
    for (let u = x + 5; u < x + w; u += 21) {
      box('#213747', u, y, 5.6, 14)
      box('#9d8159', u + 1, y + 5, 1.1, 8)
      line('#293e4c', 2, [u + 2, y + 11, u + 14, y + 2])
    }
    box('#2d3941', x, y - 1, w, 6)
    box('#c1975b', x - 2, y - 2, w + 2, 2)
  }

  function district(p, seed, x, y, style) {
    const {at, back, box, line, polygon, oval, path} = p
    const r = random(seed)
    at(x, y)
    jetty(p, r, -26, 0, 464)
    for (const [u, h, s] of [[8, 61, .78], [55, 67, .49], [102, 83, .53], [181, 96, .63], [286, 74, .68], [386, 52, .57]]) {
      pine(p, r, u, -h, s, -1, '#183d49', '#53776c')
    }
    for (const [u, v, w, h] of [[-15, -22, 80, 47], [62, -24, 71, 56], [141, -33, 42, 63],
      [197, -30, 62, 71], [259, -27, 68, 56], [326, -18, 38, 47]]) {
      townhouse(p, r, u, v, w, h, Math.floor(r(0, 5)))
    }
    for (const [u, w, h, k] of [[-17, 55, 65, 1], [40, 45, 49, 3], [88, 79, 49, 2], [170, 42, 39, 4],
      [217, 65, 61, 4], [283, 42, 45, 3], [328, 60, 45, 0]]) {
      townhouse(p, r, u, -2, w, h, (k + style) % 5)
    }
    // Three ceramic insulators on each timber mast. Wires hang in quiet arcs.
    const poles = [[10, -102], [203, -133], [391, -98]]
    for (const [i, [u, v]] of poles.entries()) {
      box('#293e43', u - 2, v, 4, -v)
      box('#ba8652', u, v + 3, .75, -v - 8)
      for (const h of [4, 12]) {
        box('#253741', u - 10, v + h, 20, 1.8)
        for (const dx of [-8, 8]) box('#44565b', u + dx, v + h - 3, 1.6, 4)
        if (i) cable(p, poles[i - 1][0], poles[i - 1][1] + h, u, v + h, h + 17, '#1c3440', .82)
      }
    }
    // Net drying at the water's edge.
    box('#18333f', 408, -34, 2.4, 36)
    box('#18333f', 435, -28, 2.4, 30)
    cable(p, 409, -32, 436, -26, 4, '#303943', 1.3)
    for (let u = 412; u < 433; u += 3) {
      polygon(u % 2 ? '#f5ce84' : '#9aa594', [u, -27, u + 1.6, -19, u - .4, -15, u - 1.3, -21])
    }
    for (const u of [87, 166, 314, 399]) {
      box('#694733', u, -9, 11, 6)
      box('#cf8444', u, -10, 12, 2)
    }
    back()
  }

  // A two-deck island ferry and the smaller market boats.
  function steamer(p, seed, x, y, s, facing = 1) {
    const {at, back, box, panel, line, polygon, oval, path} = p
    const hull = '#173a4a', iron = '#223644', enamel = '#fff0ba', red = '#df5028'
    const r = random(seed)
    at(x, y, s * facing, s)
    for (let j = 0; j < 100; j++) {
      ripple(p, r, j % 3 ? '#183f4fb4' : '#e58a54a8', r(-122, 93), r(0, 21), r(16, 49), r(.8, 3))
    }
    // Funnel and pennants.
    polygon(hull, [-42, -58, -49, -90, -28, -90, -22, -58])
    polygon(red, [-46, -81, -30, -81, -26, -65, -43, -65])
    line(enamel, 3.3, [-45, -74, -28, -74])
    box('#152d3d', -51, -94, 25, 5)
    line(iron, 2, [19, -75, 19, -119])
    line(iron, 1, [-12, -77, 19, -110, 63, -72])
    line(iron, 1.7, [7, -103, 31, -103])
    path(red, 'M19-118Q10-120 4-117T-11-119L-5-114-10-111Q-3-108 4-111T19-111Z')
    oval('#ef9329', 19, -120, 2.3, 2.3)
    line(iron, 1.5, [-88, -37, -88, -83])
    line(iron, .95, [-123, -31, -88, -81, -52, -55])
    // Bridge windows and sun awnings.
    panel(enamel, -7, -79, 63, 25, 3, iron, 1.5)
    for (let j = 0; j < 5; j++) panel('#2b525c', -2 + j * 11, -75, 8, 9, 1)
    box('#334c51', -10, -82, 73, 3.5)
    box('#9d6135', -7, -61, 63, 2)
    panel(enamel, -76, -58, 153, 32, 3, iron, 1.3)
    box('#356064', -83, -60, 171, 4)
    box('#ffca6b', -81, -60, 168, 1)
    for (let i = 0; i < 13; i++) {
      panel(i % 4 === 0 ? '#cd8e47' : '#315163', -71 + i * 11.4, -52, 8.5, 12, 1.5)
      box('#5e8b8d', -69 + i * 11.4, -51, 1.1, 9)
    }
    for (let j = 0; j < 6; j++) {
      const u = -108 + j * 7
      box(j % 2 ? '#b57338' : '#614532', u, -38, 6, 11)
    }
    // Two little figures by the bow.
    for (const u of [91, 103]) {
      oval('#603d2d', u, -48, 2.5, 3)
      box(u === 91 ? red : hull, u - 3, -45, 6, 13)
    }
    path(hull, 'M-128-32L42-32Q97-31 134-41L119-18 108-8Q94 0 69 1H-95Q-111 1-120-12Z', iron, 1.5)
    path(red, 'M-123-17L92-17 126-27 116-15 110-9 80-2H-99Q-118-4-123-17Z')
    line('#ffcf7e', 2.1, [-126, -30, 63, -30, 98, -32, 131, -38])
    for (let i = -111; i < 104; i += 12) {
      oval('#f4d18a', i, -24, 2, 2)
      oval('#59412e', i - .3, -24, 1.2, 1.2)
    }
    for (let i = 0; i < 24; i++) {
      const u = r(-107, 77)
      ripple(p, r, '#ffd3844a', u, r(-15, -5), r(7, 33), r(.68, 1.74))
    }
    line('#cb752c', 1.5, [-103, -5, 75, -5, 109, -11])
    for (const u of [-98, -54, 52, 96]) {
      line('#302c29', .9, [u, -14, u + 1, -7])
      oval('#f49e44', u, -10, .9, .9)
    }
    for (let j = -115; j < 106; j += 11) line(iron, .9, [j, -33, j, -43])
    line(iron, 1.2, [-119, -43, 109, -43])
    for (const u of [-87, -32, 31, 84]) {
      oval('#fbebc5', u, -37, 5.6, 5.6, iron, .8)
      line(red, 3, [u - 5, -37, u + 5, -37])
      line(red, 3, [u, -42, u, -32])
      oval(hull, u, -37, 2.9, 2.9)
    }
    for (let i = 0; i < 15; i++) ripple(p, r, '#fff7dbbc', r(-143, 98), r(-3, 4), r(22, 62), r(.7, 2.8))
    back()
  }

  function trawler(p, x, y, s) {
    const {at, back, box, line, polygon, oval} = p
    at(x, y, s)
    line('#243743', 1.5, [-34, -24, -34, -75])
    line('#223747', .9, [-59, -13, -34, -69, 26, -27])
    polygon('#efbb6a', [-34, -74, -52, -71, -34, -66])
    box('#e7d4a5', -12, -37, 37, 19)
    box('#385764', -16, -40, 45, 4)
    for (let j = 0; j < 3; j++) box('#324c57', j * 11 - 9, -34, 8, 10)
    polygon('#235164', [-72, -23, 46, -23, 70, -28, 48, -5, 35, 0, -55, 0])
    polygon('#bd6936', [-65, -13, 57, -13, 49, -6, -59, -6])
    for (const u of [-48, -22, 13]) oval('#203342', u, -16, 4, 6)
    line('#fce8b4', 1.5, [-82, 1, 69, 1])
    line('#427179', 3.5, [-49, 6, 38, 6])
    back()
  }

  function crane(p, x, y, s) {
    const {at, back, line, box, polygon} = p
    at(x, y, s)
    const iron = '#273846', amber = '#c06435'
    polygon(iron, [-20, 0, -7, -96, 10, -96, 20, 0])
    polygon(amber, [-14, 0, -3, -95, 6, -96, 14, 0])
    line(iron, 1.8, [-42, -58, -3, -129, 101, -101, 101, -46])
    line(iron, 10, [-42, -53, 96, -97])
    line(amber, 7, [-42, -54, 96, -98])
    line(iron, 2, [-33, -56, -3, -128, 11, -70])
    for (let j = 0; j < 9; j++) {
      line(iron, 1.5, [j * 15 - 40, -51 - j * 4.8, j * 15 - 33, -60 - j * 4.8, j * 15 - 25, -56 - j * 4.8])
    }
    box(iron, -45, -64, 22, 14)
    box('#ce8c46', 87, -38, 28, 22)
    box('#945029', 90, -35, 22, 16)
    line('#edab53', 2, [89, -37, 113, -17])
    line('#edab53', 2, [89, -17, 113, -37])
    line(iron, 1.4, [92, -16, 92, -39, 101, -46, 110, -39, 110, -16])
    box(iron, 98, -49, 5, 5)
    back()
  }

  function village(p) {
    // A district straddles the seam. Paint each half from the same seed.
    district(p, 5823, 2828, 294, 0)
    district(p, 5823, -52, 294, 0)
    steamer(p, 422, 628, 288, .96)
    district(p, 1917, 917, 293, 1)
    trawler(p, 1478, 287, .92)
    trawler(p, 1587, 317, .79)
    district(p, 4021, 1778, 275, 2)
    jetty(p, random(1181), 2120, 302, 414)
    crane(p, 2322, 297, 1.08)
    steamer(p, 1781, 2184, 320, .7, -1)
    trawler(p, 2639, 278, .68)
  }

  function dispatcher(p, x, y, side = 1) {
    const {at, back, oval, path, polygon, line, panel, box} = p
    const ink = '#152d3c', coat = side < 0 ? '#335b57' : '#1e4052', light = '#53767a', gold = '#f1bb60'
    at(x, y, side, 1)
    // Black boots, pressed trousers and the tails of the jacket.
    path(ink, 'M-10-39H9L12-5 15-2 14 0H3L1-29-4-5-3 0H-17L-17-3-11-6Z', '#102735', 1)
    line(light, 1.4, [6, -28, 8, -6, 13, -3])
    line(light, 1, [-8, -34, -10, -10])
    panel('#c87c4a', -6, -71, 10, 14, 4)
    path(coat, 'M-10-33L-12-58Q-8-64 0-63Q10-63 12-57L9-44 14-32Q4-28-10-33Z', ink, 1.5)
    polygon('#fdf2da', [-7, -62, 3, -62, -3, -53])
    polygon(ink, [-6, -61, -2, -61, 0, -55, -3, -52])
    line(light, 1.1, [4, -61, 1, -55, 4, -54, -4, -47])
    for (const y0 of [-49, -43, -37]) oval(gold, -4, y0, .98, .98)
    box('#d69e4a', 2, -50, 5, 1.8)
    line(ink, 7, [9, -56, 15, -45, 11, -35])
    line(light, 1.25, [12, -54, 17, -46, 14, -38])
    line(gold, 1.9, [9, -39, 15, -37])
    oval('#fff1ce', 10, -33.5, 3, 4, ink, .85)
    // The hand holding the flag comes forward.
    path('#244654', 'M-4-61L-16-63-22-73-28-70-23-56-9-51Z', ink, 1.3)
    line(gold, 1.4, [-27, -67, -20, -70])
    line('#4c3a31', 2, [-18, -66, -48, -105])
    path(side > 0 ? '#ed5623' : '#56a273', 'M-47-104Q-31-110-19-97Q-28-97-32-85Z', ink, 1.2)
    line('#ffc35c', 1.1, [-44, -102, -33, -102, -24, -98])
    oval('#fff1d0', -25, -74, 3.7, 4.6, ink, 1)
    // Cap and profile.
    path('#f2b67b', 'M-8-77L4-78Q9-75 5-67L0-63-7-65-8-69-11-70-8-73Z', '#463033', .9)
    oval('#312c2d', -6, -73, .9, 1)
    path(ink, 'M-5-78L6-78 6-69 2-66 2-72 0-73-2-77Z')
    path(coat, 'M-9-77L-13-83Q-2-89 9-84L5-77Z', ink, 1.4)
    box('#b6472c', -10, -80, 16, 2)
    polygon(ink, [-10, -78, 5, -78, 5, -76, -16, -75])
    oval(gold, -8, -80, 1.7, 1.7)
    back()
  }

  function travellers(p, x, y, side = 1) {
    const {at, back, oval, line, polygon, path, box, panel} = p
    const ink = '#26303d', dress = ['#295569', '#9d4845', '#284b50', '#733f47'][x % 4]
    const paper = ['#b45134', '#4f8e84', '#e36a37', '#a65772'][x % 4]
    at(x, y, side, 1)
    // One paper parasol, with a sunlit rim and its bamboo ribs.
    line('#623c2c', 2, [-9, -44, 16, -111])
    path(paper, 'M-28-104Q-9-119 15-111Q45-105 52-74L43-80 38-80 32-86 24-87 16-92 8-92 0-97-8-97-15-102Z', '#622e28', 1.4)
    for (const [u, v] of [[-20, -103], [-9, -98], [6, -95], [23, -88], [37, -82], [51, -75]]) {
      line('#9e4233', 1, [13, -111, (u + 10) * .52, (v - 118) * .5, u, v])
    }
    line('#fbc374', 1.5, [-24, -104, -8, -98, 4, -96, 21, -89, 43, -80])
    oval('#4c3432', 15, -112, 1.6, 2.8)
    // The passenger holds a return ticket. Her sleeve catches the sun.
    panel('#cc8859', -5, -76, 9, 19, 4)
    box('#fff3cf', -8, -6, 6, 6)
    box('#e1c599', 3, -6, 6, 6)
    line(ink, 3.3, [-13, -1, -3, -1])
    line(ink, 3.3, [0, -1, 10, -1])
    path(dress, 'M-9-57Q-5-64 3-62L15-54 11-37 17-9 5-5-12-5-8-41-13-49Z', ink, 1.4)
    polygon('#ffdd982e', [3, -42, 11, -39, 16, -10, 9, -7])
    line('#92a290', 1.4, [6, -60, -7, -48])
    line('#e5c477', 1.5, [-10, -11, 5, -10, 14, -13])
    for (let j = 0; j < 8; j++) {
      const u = (j * 7 % 18) - 6, v = -14 - j * 2.9
      oval('#eaad64', u, v, 1.22, 1.22)
      oval('#bae1c2', u + 1.3, v - 1.7, .68, 1.1)
    }
    polygon('#d79843', [-10, -46, 12, -49, 13, -40, -9, -38], '#5c3829')
    panel('#af492b', 10, -52, 8, 13, 2, '#622d28')
    polygon('#215267', [-3, -55, -15, -48, -17, -33, -5, -31, 1, -51], ink, 1.2)
    oval('#f3b574', -12, -49, 2.4, 2.5)
    polygon('#ffefb1', [-17, -54, -12, -57, -10, -51, -15, -48])
    path('#f2bc87', 'M-8-78L7-77 5-69-1-63-7-65-10-70Z', '#503334', .8)
    path(ink, 'M-10-73Q-11-84 2-82Q11-81 8-72L4-66 2-73-1-77-5-74Z')
    oval(ink, 7, -80, 5, 5)
    oval('#f56140', 5, -78, 2, 2)
    oval('#402d2a', -6, -72, .86, 1)
    // A child with one hand up.
    at(31, 0)
    line(ink, 5, [-4, -19, -7, -3, -10, -2])
    line(ink, 5, [4, -20, 7, -4, 4, -2])
    panel(side > 0 ? '#dc7530' : '#456e7b', -8, -37, 17, 22, 4, '#593933', 1.3)
    panel('#974731', 6, -34, 7, 16, 2, '#6c382d')
    line(side > 0 ? '#df862f' : '#456e7b', 5, [-5, -33, -13, -36, -15, -44])
    oval('#fed293', -15, -46, 2.5, 3)
    oval('#f3b77e', -2, -42, 7.7, 7.8, '#5a382c')
    path(ink, 'M-10-45L4-47 6-41 3-36 2-41-5-44Z')
    oval(ink, -6.8, -41, .72, .86)
    oval('#f6c45b', -2, -49, 7.6, 5.4, '#6e412b')
    box('#ae4b23', -10, -48, 16, 2.5)
    panel('#f6c45b', -14, -46, 25, 2.8, 1, '#975329', .8)
    line('#9c3428', 3, [-6, -36, 5, -35, 15, -29])
    back()
    back()
  }

  function fisherman(p, x, y, side) {
    const {at, back, path, line, oval, polygon, panel, box} = p
    at(x, y, side, 1)
    const ink = '#23323c'
    line(ink, 9, [5, -28, 8, -4, 13, -4])
    line(ink, 9, [-6, -25, -9, -6, -4, -4])
    panel('#284c56', -10, -59, 22, 36, 4, ink, 1.5)
    polygon(side > 0 ? '#e7a340' : '#408283', [-6, -57, 11, -56, 12, -25, -9, -25], ink, 1.2)
    box('#993e25', -9, -40, 21, 4)
    line(ink, 2, [-2, -54, 10, -43])
    oval('#d8986a', 5, -65, 7.5, 10.5)
    path('#34404a', 'M-6-71L4-70 2-65 5-60 0-57-4-59Z')
    polygon('#d29e51', [-16, -66, 1, -81, 23, -67], '#663a2a', 1.2)
    line('#fff0b2', 2, [-15, -66, 22, -67])
    line('#26414b', 6, [-7, -54, -6, -41, 11, -46])
    oval('#f2b369', 12, -46, 3, 2.5)
    line('#4c392e', 1.6, [14, -27, 23, -87])
    oval(null, 23, -91, 12, 18, '#274758', 1.8)
    for (let i = 0; i < 4; i++) line('#315161', .76, [15 + i * 4, -100, 23, -74])
    back()
  }

  function gull(p, x, y, s) {
    const {at, back, path, line, oval, polygon} = p
    at(x, y, s)
    line('#b8833c', 1.2, [-2, -5, -2, 0, 1, 0])
    line('#b8833c', 1.2, [3, -4, 3, 0, 6, 0])
    path('#fff4cd', 'M-15-11L-3-11 5-16Q6-22 13-18L13-13 8-11Q8 0-6-5Z', '#375060', 1)
    path('#72999d', 'M-15-10L-3-12 4-9-2-7Z')
    polygon('#dc9536', [12, -17, 18, -15, 12, -14])
    oval('#283e47', 10, -17, .9, .9)
    back()
  }

  function cargo(p, x, y, seed) {
    const {at, back, box, panel, line, oval, polygon} = p
    const r = random(seed)
    at(x, y)
    function chest(u, v, w, h, color) {
      panel(color, u, v - h, w, h, 2, '#403034', 1.6)
      box('#edbf72', u + 1, v - h + 1, w - 2, 2.2)
      box('#573d2a', u, v - h * .62, w, 1.4)
      for (const z of [u + 4, u + w - 8]) {
        box('#433c35', z, v - h, 3, h)
        box('#ffcb6b', z + .25, v - h * .68, 2.4, 3.5)
      }
      panel(null, u + w / 2 - 5, v - h - 3, 10, 4, 1, '#3f3030', 1.5)
    }
    const ink = '#243843'
    for (const u of [-20, 20]) {
      oval(ink, u, -6.5, 7, 7)
      oval('#907651', u, -6.5, 4.5, 4.5)
      oval('#34434a', u, -6.5, 1.8, 1.8)
    }
    line(ink, 3.5, [-37, -43, -33, -43, -28, -12, 33, -12])
    box('#ab7138', -30, -17, 60, 5)
    chest(-27, -16, 31, 18, '#ab602e')
    chest(5, -16, 24, 25, '#764736')
    chest(-25, -35, 28, 15, r() > .5 ? '#d04c2a' : '#357678')
    polygon('#f4ddb0', [4, -39, 25, -42, 23, -28, 17, -25, 10, -29])
    back()
  }

  function baskets(p, x, y, seed) {
    const {at, back, box, oval, line, polygon} = p
    const r = random(seed)
    at(x, y)
    for (const [u, h] of [[-23, 16], [3, 21], [22, 13]]) {
      const v = -h
      polygon('#bb7235', [u - 12, v, u + 13, v, u + 10, -1, u - 10, -1], '#553827', 1.2)
      for (let i = 0; i < 5; i++) line('#8d512d', 1.2, [u - 9 + i * 4, v, u - 7 + i * 3.6, -2])
      line('#edb357', 1.5, [u - 10, -5, u + 10, -5])
      oval('#514337', u, v, 13, 3.5, '#efac50', 1.8)
      for (let k = 0; k < 5; k++) {
        const d = u + r(-10, 8), a = v + r(-9, -3)
        oval('#819b90', d, a + 3, 2, 5, '#31525e', .85, -.63)
        oval('#efce8c', d - .5, a + 1, .8, .77)
      }
      box('#d68936', u - 10, v + .6, 20, 3)
    }
    back()
  }

  function bicycle(p, x, y, side) {
    const {at, back, line, oval, polygon, panel} = p
    at(x, y, side, 1)
    const ink = '#253944', rim = '#a78052'
    for (const u of [-19, 19]) {
      oval(null, u, -13, 13, 13, ink, 2.6)
      oval(null, u, -13, 11.5, 11.5, rim, .85)
      for (let i = 0; i < 5; i++) {
        const t = i * tau / 10, dx = Math.cos(t) * 11.5, dy = Math.sin(t) * 11.5
        line('#a4845e', .75, [u - dx, -13 - dy, u + dx, -13 + dy])
      }
    }
    line('#274652', 2.6, [-19, -13, -6, -29, 12, -28, 0, -12, -19, -13])
    line('#bd4d28', 2.6, [-8, -34, 0, -12])
    line(ink, 2.6, [19, -13, 11, -36, 19, -40])
    panel('#723f2d', -15, -36, 12, 4, 2, ink)
    polygon('#bc8046', [15, -34, 28, -34, 26, -25, 17, -25], '#593628')
    back()
  }

  function streamers(p, x) {
    const {at, back, box, oval, polygon, path, line} = p
    at(x, 217)
    const ink = '#243946'
    box(ink, -1.5, 0, 3, 82)
    oval('#e0a139', 0, 0, 4, 4, ink, 1.1)
    for (const [y, s, red] of [[9, 1, true], [31, .73, false]]) {
      at(-9, y, s)
      line(ink, 1, [-2, -8, 10, 0, -2, 9])
      path(red ? '#d6492a' : '#256175',
        'M0-8Q-16-13-35-4T-68 0L-83-6-79 1-84 10-67 5Q-56 16-32 10T0 9Z', ink, 1.3)
      path('#ffd895', 'M-1 5Q-17 0-33 7T-60 9Q-50 14-32 10T-1 9Z')
      line('#ffd27e', 1.2, [-1, -6, -1, 7])
      oval('#fff3c7', -11, -1.8, 5, 5)
      oval(ink, -10, -1.8, 3, 3)
      oval('#fff8dc', -9, -3, .9, .9)
      path(null, 'M-20-7Q-26 0-19 6M-30-3Q-36 2-30 5M-41 1Q-45 5-41 8M-51 3Q-57 6-51 9', '#ffcd74', 1.5)
      polygon(red ? '#9a3327' : '#134454', [-20, 3, -28, 9, -34, 9, -27, 3])
      back()
    }
    back()
  }

  function lamp(p, x, y, facing, clock = false) {
    const {at, back, box, panel, path, polygon, line, oval, glow} = p
    const iron = '#163747', brass = '#dd9443'
    at(x, y, facing, 1)
    panel(iron, -8, -25, 16, 25, 2)
    box('#9e754b', -7, -23, 2.5, 21)
    panel(iron, -4.4, -154, 8.8, 134, 2)
    box('#42646a', -.6, -152, 2.9, 129)
    for (const v of [-144, -113, -31, -22, -7]) {
      panel(iron, -6.2, v, 12.4, 6, 2)
      box(brass, -5.5, v + .8, 11, 2)
    }
    path(null, 'M1-146Q1-178 23-178Q42-178 41-159M1-136Q9-151 18-146Q28-141 19-135Q14-132 13-138',
      iron, 4)
    path(null, 'M0-150Q6-178 22-177L30-177', '#d89a4f', 1)
    oval(iron, 0, -157, 6.7, 6.7)
    oval(brass, 0, -157, 4, 4)
    oval('#ffdfa0', 1, -158, 1.5, 1.5)
    box(glow(41, -138, 31, [0, '#ffcb7682'], [1, '#ffa45100']), 8, -173, 69, 69)
    polygon('#ffca64', [29, -149, 53, -149, 48, -126, 34, -126], iron, 2.5)
    polygon('#fff3bd', [32, -148, 45, -148, 42, -127, 36, -127])
    line(iron, 1.6, [44, -150, 43, -126])
    line(iron, 1.5, [31, -143, 51, -143])
    polygon(iron, [25, -151, 36, -158, 40, -164, 46, -158, 57, -151, 55, -148, 26, -148])
    line(brass, 1.3, [28, -151, 54, -151])
    panel(iron, 31, -127, 20, 5, 2)
    oval(iron, 41, -120, 3.1, 3.1)
    if (clock) {
      line(iron, 4.6, [2, -112, 29, -112, 29, -95])
      line(iron, 2.1, [3, -98, 22, -112])
      oval(iron, 29, -80, 20, 20)
      oval('#ffdc93', 29, -80, 16.6, 16.6, brass, 1.5)
      oval('#fff3ca', 29, -80, 13, 13)
      for (let j = 0; j < 12; j++) {
        const u = 29 + 13 * Math.cos(tau * j / 12), v = -80 + 13 * Math.sin(tau * j / 12)
        oval(iron, u, v, 1, 1)
      }
      line(iron, 2.3, [23, -74, 29, -80, 29, -91])
      oval('#a63223', 29, -80, 2.5, 2.5)
    }
    back()
  }

  function booth(p, x, y, ink) {
    const {at, back, box, polygon, line, oval} = p
    at(x, y)
    const wood = '#543a2c'
    box('#2d4144', -82, -107, 164, 105)
    box('#c58849', -77, -106, 149, 48)
    for (let i = 0; i < 12; i++) {
      box('#805237', -74 + i * 12, -104, 2, 55)
      box('#715036', -72 + i * 12, -42, 10, 39)
    }
    box('#273c42', -103, -107, 206, 8)
    polygon('#325161', [-106, -106, -82, -128, 80, -128, 109, -106])
    for (let i = 0; i < 28; i++) {
      const u = -81 + 6 * i
      line('#587075', 1.8, [u, -127, u * 1.23, -107])
    }
    box('#1a363e', -87, -132, 174, 5)
    box('#d39e57', -104, -106, 208, 2)
    for (const u of [-84, -10, 78]) {
      box(wood, u, -102, 7, 102)
      box('#a86737', u + 2, -100, 1.7, 96)
    }
    box(wood, -94, -42, 186, 6.5)
    box('#d9a35d', -94, -42, 186, 2)
    for (let i = 0; i < 10; i++) {
      const u = -83 + i * 17
      box(ink, u, -98, 15.8, 26 + (i % 2) * 3)
      box('#ffdc8c', u + .5, -79, 15, 2)
      if (i % 2) oval('#ffda86', u + 7.5, -88, 3, 3)
    }
    for (const u of [-90, 91]) {
      oval('#ed5224', u, -74, 9, 17, '#4f2928', 1.5)
      box('#ffac44', u - 5, -86, 3.5, 24)
      for (const v of [-86, -72, -65]) line('#96381e', 1, [u - 7, v, u + 7, v])
      box(wood, u - 4, -93, 8, 4)
    }
    // A shopkeeper glimpsed between the hanging cloths and the counter.
    polygon('#234d59', [-19, -42, -18, -49, -12, -54, -2, -54, 5, -48, 6, -42])
    oval('#eab377', -8, -60, 6.5, 8.4, '#553827')
    oval('#3c302b', -10, -59, .9, 1.1)
    oval('#3c302b', -5.5, -59, .9, 1.1)
    oval('#213339', -8, -65, 7.2, 5.5)
    box('#ffebbc', -15, -65, 14, 3)
    polygon('#f4dfb1', [-1, -64, 4, -69, 2, -62])
    line('#9c4c37', 1, [-9, -55, -7, -54, -5, -55])
    line('#ffe3ac', 2, [-13, -53, -7, -48, -3, -53])
    if (x === 3600) {
      for (const u of [-46, 36]) {
        box('#d28a3e', u - 21, -54, 44, 12)
        box('#583e30', u - 22, -55, 46, 2)
        for (let j = 0; j < 3; j++) for (let i = 0; i < 5 - j; i++) {
          const a = u - 16 + i * 8.2 + j * 4.4, b = -56 - j * 5
          oval('#f49229', a, b, 4.7, 4, '#9c4926', .7)
          oval('#ffce51', a + 1, b - 1, 2.3, 1.9)
        }
      }
    } else {
      baskets(p, 36, -42, 177)
      baskets(p, -49, -42, 317)
    }
    back()
  }

  function platform(p) {
    const {box, line, oval, polygon, wash} = p
    const r = random(883)
    for (let x = 0; x < 5760; x += 240) {
      // A span, its cross-braces and the water visible through it.
      for (const u of [x, x + 120]) {
        line('#19303b', 16, [u + 13, 445, u + 101, 556])
        line('#774e36', 7, [u + 16, 446, u + 102, 556])
        line('#233943', 16, [u + 18, 544, u + 110, 449])
        line('#8e6340', 3, [u + 13, 544, u + 110, 444])
        box('#1d3641', u + 6, 448, 26, 94)
        box('#5d483c', u + 9, 451, 15, 94)
        box('#a8764a', u + 22, 456, 1.8, 94)
        line('#352b29', 1.2, [u + 12, 470, u + 16, 490, u + 12, 537])
        line('#b0844e', 1.6, [u + 56, 500, u + 72, 484])
        oval('#1c2e37', u + 59, 501, 4.3, 4.3)
        oval('#9b7046', u + 59.5, 500, 2.8, 2.8)
        oval('#edc172', u + 60, 499, 1.15, 1.15)
        for (const v of [469, 511]) {
          box('#0e2e3e', u + 3, v, 32, 9)
          box('#ac7545', u + 4, v + 1, 29, 2)
        }
      }
      box('#152936', x, 450, 240, 10)
      box('#50372e', x, 438, 240, 12)
      box('#704a36', x, 420, 240, 24)
      box('#c48746', x, 423, 240, 3)
      for (let j = 0; j < 52; j++) {
        const dx = r(0, 215), len = Math.min(239 - dx, r(4, 43))
        box(j % 3 ? '#311f226f' : '#e7b76479', x + dx, r(426, 445), len, r(.4, 1.6))
      }
      box('#283a42', x, 439, 240, 4)
      box('#ad8245', x, 439, 240, 1)
      for (let j = 0; j < 4; j++) {
        const u = x + j * 60
        box('#a77945', u, 397, 59, 11)
        box('#e5b563', u, 397, 56, 3)
        box('#725239', u + 1, 403, 58, 1.2)
        box('#192b37', u + 3, 421, 11, 27)
        box('#45505a', u + 5, 422, 6, 23)
        for (const v of [426, 441]) oval('#dfaa54', u + 8, v, 2.2, 2.2)
        box('#4c392f', u + 2, 405, 33, 16)
        box('#272b2e', u + 2, 417, 35, 5)
      }
      box('#172f3a', x, 406, 240, 12)
      box('#eabf78', x, 407, 240, 2.3)
      box('#ffedb8', x, 410, 240, 2)
      box('#5d6c69', x, 412, 240, 2)
      box('#973e2a', x + 126, 412, 11, 4)
      for (const u of [x + 113, x + 142]) oval('#ffcb74', u, 415, 1.7, 1.7)
    }
  }

  function quayside(p) {
    const {box, panel, line, oval} = p
    platform(p)
    for (let j = 0; j < 12; j++) {
      const x = j * 480
      for (const u of [x + 22, x + 168, x + 314]) {
        cable(p, u, 373, u + 146, 373, 11, '#233b44', 2)
        cable(p, u, 372, u + 146, 372, 11, '#bd9550', .82)
      }
      for (const u of [x + 22, x + 168, x + 314, x + 460]) {
        box('#1e363f', u - 4, 365, 8, 32)
        box('#a97646', u - 2, 366, 2.7, 23)
        panel('#29434a', u - 6, 363, 12, 5.5, 2)
        box('#d19e55', u - 5, 364, 10, 1)
      }
    }
    for (const [u, side, clock] of [[21, 1], [910, -1, true], [1250, 1], [1980, 1], [2804, -1, true],
      [3220, 1], [3822, -1], [4410, 1, true], [5080, 1], [5558, 1]]) {
      lamp(p, u, 398, side, clock)
    }
    streamers(p, 1175)
    for (const u of [1107, 3600, 4900]) booth(p, u, 398, u === 3600 ? '#c74525' : '#1c4b62')
    for (const [u, direction] of [[540, 1], [2210, -1], [3358, 1], [5158, -1]]) dispatcher(p, u, 399, direction)
    for (const [u, direction] of [[770, 1], [1659, -1], [2698, 1], [4617, -1], [5680, 1]]) travellers(p, u, 399, direction)
    for (const [u, direction] of [[1324, 1], [2550, -1], [3135, 1], [4278, -1], [5314, 1]]) fisherman(p, u, 399, direction)
    for (const [u, direction] of [[58, 1], [1513, -1], [2059, 1], [3905, -1], [4465, 1]]) bicycle(p, u, 399, direction)
    for (const u of [454, 994, 1579, 1857, 2273, 2608, 3415, 3860, 4537, 4811, 5523]) cargo(p, u, 399, u + 1083)
    for (const u of [611, 948, 1382, 1777, 2143, 2465, 3009, 3073, 3523, 4014, 4209, 4710, 4984, 5375, 5449]) {
      baskets(p, u, 399, 785 * u)
    }
    for (const [x, y] of [[684, 398], [660, 398], [1459, 398], [1754, 363], [2419, 398], [3759, 398],
      [4154, 363], [4874, 267], [5727, 398]]) gull(p, x, y, .74)
  }

  function tussock(p, x, base, s, seed) {
    const {at, back, oval, polygon, line} = p
    const r = random(seed)
    at(x, base, s)
    const tint = ['#455f47', '#5d7045', '#bb8e42', '#88934b', '#204f4b', '#2b5550']
    for (let j = 0; j < 70; j++) {
      const u = r(-46, 45), h = r(18, 76) * (1 - (u / 53) ** 2)
      const tip = u * 1.46 + r(-13, 21), w = r(1.4, 4.2)
      const c = p.c
      c.fillStyle = tint[j % tint.length]
      c.beginPath()
      c.moveTo(u - w, 0)
      c.quadraticCurveTo(u - w, -h * .66, tip, -h)
      c.quadraticCurveTo(u + w * 1.4, -h * .47, u + w, 0)
      c.fill()
      if (j % 4 === 0) line('#cfbf6a8e', 1.5,
        [u, -h * .25, (u + tip) * .5, -h * .74, tip, -h])
    }
    for (let j = 0; j < 8; j++) {
      const u = r(-35, 38), tip = u + r(-6, 23), h = r(55, 87)
      line('#9b914d', 2, [u, 0, u, -h * .47, tip, -h])
      oval('#d1a04d', tip, -h, 2.75, r(6, 11), null, 1, (tip - u) / 42)
      oval('#f5d484', tip + 1, -h - 3, 1.9, r(2.5, 5), null, 1, (tip - u) / 42)
    }
    for (let j = 0; j < 18; j++) {
      const u = r(-45, 47), tip = u + r(-27, 31), h = r(15, 38)
      polygon(j % 3 ? '#154044' : '#386047', [u - 4, 1, u + 3, 1, tip, -h])
    }
    back()
  }

  function boulders(p, x, base, count, seed) {
    const r = random(seed)
    for (let j = 0; j < count; j++) {
      const u = x + j * 27, y = base + r(-8, 4), w = r(19, 45), h = r(17, 43)
      p.polygon('#133645', [u - w, y, u - w * .77, y - h * .72, u, y - h,
        u + w * .61, y - h * .8, u + w, y])
      p.polygon(j % 2 ? '#3a5655' : '#324949', [u - w * .77, y - h * .72, u, y - h,
        u + w * .61, y - h * .8, u + w * .42, y - h * .43, u + w * .16, y - h * .32])
      p.line('#8a865b', 1.6, [u - w * .7, y - h * .72, u, y - h, u + w * .58, y - h * .78])
      p.polygon('#5d715b', [u + w * .12, y - h * .94, u + w * .42, y - h * .82,
        u + w * .32, y - h * .68])
      p.line('#15323c', 1.6, [u - w * .39, y - h * .81, u - w * .18, y - h * .72, u - w * .22, y - h * .62])
    }
  }

  function mooring(p, x, y, dx) {
    const {at, back, panel, box, line, oval} = p
    for (let k = 0; k < 2; k++) {
      at(x + k * dx, y + 19 * k)
      panel('#142f3a', -18, 0, 37, 132, 4)
      box('#704f3a', -13, 4, 23, 128)
      box('#aa7543', 10, 6, 4, 122)
      box('#563c32', 3, 11, 3, 116)
      oval('#ac854e', .5, 4, 17, 4, '#212c34', 2)
      oval(null, .5, 4, 10, 1.6, '#6c4b33', 1)
      for (const v of [13, 20, 27]) {
        line('#362f29', 8.5, [-18, v, 18, v + 3])
        line('#b58b51', 5.6, [-18, v, 18, v + 3])
        line('#f8ce7e', 1.5, [-17, v - 1, 16, v + 1])
      }
      back()
    }
    cable(p, x + 17, y + 21, x + dx - 17, y + 44, 18, '#312e29', 6)
    cable(p, x + 17, y + 19, x + dx - 17, y + 42, 18, '#c69251', 3.1)
  }

  function reeds(p) {
    // The bank has its own 24 m repeat. Each cluster rests in the same
    // moving plane, independent of the optional marker.
    for (const dx of [0, 2880]) {
      boulders(p, dx - 68, 564, 11, 228)
      tussock(p, dx + 31, 546, 1.17, 892)
      tussock(p, dx + 130, 550, .76, 492)
      boulders(p, dx - 10, 554, 7, 438)
    }
    mooring(p, 352, 481, 163)
    mooring(p, 1197, 446, 184)
    mooring(p, 1954, 467, 204)
    mooring(p, 2639, 492, 158)
    for (const [x, n] of [[252, 3], [602, 5], [975, 5], [1497, 9], [1828, 4], [2306, 9]]) {
      boulders(p, x, 552, n, x * 2)
    }
    for (const [x, s] of [[281, .48], [655, .69], [700, 1.08], [1014, .92], [1108, .74],
      [1487, 1.26], [1579, .83], [1640, .61], [1918, .74], [2327, .75], [2438, 1.13], [2521, .91]]) {
      tussock(p, x, 554, s, 19 * x)
    }
  }

  function post(p) {
    const {at, back, box, line, oval, panel, polygon} = p
    const graphite = '#172e38', bright = '#ffd17a'
    at(postX, 0)
    panel('#a5321e', -21, 448, 42, 95, 2, graphite, 2.2)
    box('#e64c1e', -16, 448, 31, 90)
    box('#ff8937', 13, 448, 5.5, 90)
    box('#ffcc6b', 16, 452, 1.8, 75)
    box('#7f2c20', -14, 450, 1.5, 81)
    box('#a83120', -11, 486, 2, 32)
    box('#bd4023', 7, 493, 2, 33)
    box('#832419', -20, 451, 39, 7)
    box('#ffedac', -20, 469, 40, 14)
    box('#ba7a48', -20, 470, 5, 12)
    box('#8e351e', -20, 483, 40, 3)
    oval('#812a20', 0, 506, 11, 11)
    oval(bright, 0, 504, 10, 10, '#682c21', 1.6)
    oval(graphite, 0, 504, 7.6, 7.6)
    oval('#df903a', 0, 504, 4.8, 4.8)
    oval('#fff3bc', 1, 502, 2.8, 2.8)
    panel(graphite, -25, 437, 50, 15, 2)
    panel('#dc8f39', -27, 437, 54, 6, 2, graphite, 1.1)
    line('#ffe194', 1.6, [-24, 438, 25, 438])
    panel(graphite, -22, 432, 44, 5, 2)
    box('#436065', -18, 432, 32, 2)
    polygon('#c38945', [-10, 431, -7, 428, 7, 428, 10, 431], graphite)
    box('#d38131', -22, 526, 44, 8)
    box(bright, -21, 526, 42, 2)
    panel(graphite, -26, 533, 52, 13, 2)
    back()
  }

  // Side elevation of the little local. The underframe and the passengers
  // stay with the camera. Nothing on the vehicle is treated as a scroll cue.
  function local(p) {
    const {c, at, back, panel, box, line, oval, path, polygon, wash} = p
    const ink = '#162f39', brass = '#dfa456', straw = '#ffe1a2'
    const glass = wash(-100, -62, [0, '#1c3442'], [.7, '#366470'], [1, '#709694'])
    const shell = wash(-114, -29, [0, '#c79968'], [.14, '#f7d79b'], [.7, '#fff3cf'], [1, '#ecd19d'])
    const petrol = wash(-60, -20, [0, '#28797a'], [.56, '#20646b'], [1, '#164652'])
    at(101, 410)
    oval('#081e2fa2', 150, 1.7, 152, 3.8)
    panel(ink, -3, -30, 306, 9, 2)
    panel('#4d5250', 9, -25, 280, 7, 2, ink, 1.4)
    panel('#263741', 99, -23, 101, 15, 3, ink, 1.8)
    for (let i = 0; i < 9; i++) box('#5e6864', 112 + i * 8, -18, 3.5, 7)
    for (const x of [47, 79, 217, 249]) {
      oval('#182c37', x, -10, 11.2, 11.2, '#101f2c', 1.2)
      oval('#46575b', x, -10, 8.2, 8.2, '#9c8f71', .8)
      oval('#1e353e', x, -10, 5.9, 5.9)
      oval('#b48750', x, -10, 2.8, 2.8)
      oval('#ffe2a0', x + .65, -11, 1.2, 1.2)
    }
    for (const x of [63, 233]) {
      panel('#455054', x - 23, -20, 46, 8, 2, ink, 1.5)
      panel('#714f39', x - 10, -17, 20, 5, 1, ink)
      for (let i = 0; i < 6; i++) box('#b99561', x - 8 + i * 3, -16.5, 1.5, 4)
    }
    path(shell, 'M6-31V-93Q6-111 22-112H263Q279-112 283-100L294-72 296-37Q296-25 284-25H17Q6-25 6-31Z', ink, 2.5)
    path(petrol, 'M6-51H293L296-37Q296-24 284-24H15Q6-24 6-31Z', ink, 1.7)
    box('#d3462b', 7, -60, 287, 7)
    box('#ff9a48', 8, -60, 285, 1.7)
    box('#f2c470', 8, -51, 286, 1.4)
    box('#59918a', 12, -46, 277, 1)
    box('#173b48', 9, -31, 284, 3)
    box('#dfaa57', 12, -27, 279, 1)
    box('#ffe8ae', 13, -103, 255, 1.7)
    // Side doors, steps and grab handles.
    for (const x of [17, 190]) {
      panel('#d7a468', x, -103, 28, 76, 3, '#624e39', 1.4)
      panel('#fae5ae', x + 2, -101, 24, 71, 2, '#865d38', .9)
      box('#cc482b', x + 2, -60, 24, 7)
      box('#226671', x + 2, -51, 24, 21)
      panel(glass, x + 5, -96, 18, 32, 2.5, '#64442d', 1.3)
      polygon('#95beb960', [x + 6, -93, x + 15, -95, x + 7, -73])
      panel('#d0a356', x + 6, -46, 16, 11, 1.5, ink, .8)
      box('#295961', x + 7, -44, 14, 8)
      line(ink, 2.5, [x - 2, -70, x - 4, -67, x - 4, -38, x - 2, -36])
      line(straw, .9, [x - 2, -70, x - 4, -67, x - 4, -38, x - 2, -36])
      panel('#263b41', x - 5, -25, 38, 5, 1.3, ink)
      box('#bf925d', x - 4, -23, 35, 1)
      panel(ink, x + 18, -61, 3, 12, 1.5)
      box(straw, x + 19, -60, 1, 8)
    }
    // Silk curtains behind bronze frames.
    for (let i = 0; i < 4; i++) {
      const x = 52 + i * 33.5
      panel('#ac7845', x - 1.3, -100, 32.5, 37.6, 3, '#ffecbd', 1)
      panel(glass, x, -98.5, 29.6, 34, 2.3, ink, 1.3)
      box('#1e3744', x + 1, -97, 28, 4)
      polygon('#e9b263', [x + 1, -95, x + 9, -95, x + 5, -77, x + 7, -65, x + 1, -65])
      polygon('#a35534', [x + 1, -95, x + 5, -95, x + 1, -75])
      box('#714e38', x + .2, -80, 6.3, 2)
      polygon('#c6e3c32e', [x + 18, -96, x + 26, -96, x + 13, -68, x + 7, -68])
      line(straw, .75, [x - .5, -63, x + 29, -63])
    }
    // A cat, two travellers and the motorman in profile.
    path('#2a3440', 'M60-65Q59-74 64-76L64-83 69-79 75-83 75-74Q79-71 75-65Z')
    path('#d38a46', 'M65-71Q68-67 74-71L74-65H63Z')
    oval('#f6dc8d', 72, -76, .85, .85)
    oval('#f6dc8d', 68, -76, .85, .85)
    line('#edbb7b', .6, [69, -74, 64, -75])
    line('#edbb7b', .6, [71, -74, 76, -75])
    for (const x of [102, 167]) {
      at(x, 0)
      oval('#dda06d', 1, -79, 5.6, 6.1)
      path(ink, 'M-5-75Q-10-80-5-85Q0-90 6-84L8-81 1-81 0-76-4-74Q6-74 8-65H-10Q-11-71-5-75Z')
      oval('#372d2d', 4, -79.5, .73, .73)
      if (x === 102) {
        path('#ef6843', 'M-6-75L2-73 4-71-6-72Z')
        oval(ink, -5, -85, 3.65, 3.65)
        oval('#f2a554', -6, -84, 1.5, 1.5)
      } else {
        path('#ae5251', 'M-8-66L-6-74 0-73 4-69 7-66Z')
        line('#d19a6d', 1, [1, -75, 3, -73, 6, -74])
        path('#e2a851', 'M-9-83L-5-90 5-90 7-83 11-82-10-81Z', '#533e35', .75)
        box('#845038', -7, -85, 14, 1.9)
        oval('#eac8a4', 5.7, -77, .9, 1.6)
      }
      back()
    }
    path('#f3ca7d', 'M123-70Q126-76 131-75L137-82 141-81 138-75 144-72Q148-67 144-65H123Z')
    path('#795542', 'M128-71H141L139-66H129Z')
    line('#c38749', .9, [128, -69, 140, -69])
    line('#c38749', .9, [130, -67, 139, -67])
    line('#dba25a', 1, [128, -72, 129, -78, 136, -80, 141, -75])
    oval('#e9863b', 129, -73, 3.7, 3.4)
    oval('#e57828', 136, -74, 3.6, 3.5)
    polygon('#8b9b53', [136, -78, 142, -81, 141, -77])
    panel('#ae7545', 225, -100, 42, 38, 3, '#fff0c3')
    panel(glass, 227, -98, 38, 33, 2, ink, 1.4)
    path('#132f41', 'M233-65Q234-75 242-76L250-74 256-67 264-68 264-65Z')
    path('#f1b67d', 'M240-86L251-89 253-81 255-79 251-78 251-75 244-74Z')
    path('#152f3d', 'M239-81L236-87 239-89Q238-95 250-93L255-89 252-87 259-85 245-85 245-80 242-82 244-75 239-78Z')
    box('#d69b45', 239, -89, 13, 1.7)
    oval('#ffebaa', 251, -89, 1.6, 1.6)
    oval('#352f2c', 251, -82, .78, .78)
    line('#ffeec3', 1.6, [242, -76, 246, -72, 249, -75])
    polygon('#183947', [271, -96, 282, -96, 293, -68, 271, -68], ink, 1.6)
    polygon('#7aafb6', [274, -94, 281, -94, 289, -71, 285, -69])
    box('#ffdb7e', 269, -97, 1, 33)
    // Fine reflections on the glass, carried with the passenger car.
    for (const u of [52, 85.5, 119, 152.5, 227]) {
      polygon('#fcf7dc26', [u + 11, -96, u + 17, -96, u + 6, -68, u + 3, -68])
      line('#eddca375', .8, [u + 2, -91, u + 27, -91])
    }
    // Running boards, enamel trim, destination bell and headlamp.
    for (const x of [54, 88, 154, 227, 260]) {
      panel('#1b5560', x, -44, 24, 10, 1, '#418285', .9)
      for (let k = 0; k < 4; k++) box('#305e63', x + 4 + k * 5, -42, 2, 6)
    }
    for (let i = 0; i < 23; i++) oval('#a09b76', 49 + i * 6, -28, .7, .7)
    oval('#1b404d', 133, -40.5, 11, 8, brass, 1.4)
    path('#ffdc84', 'M124-43L133-41 142-45 134-37 131-37Z')
    panel('#a45a35', 289, -61, 11, 17, 3, ink, 1.4)
    oval('#ffb64d', 297, -54, 4.9, 7.8, ink)
    oval('#fff4bc', 299, -54, 3.1, 5.8)
    panel('#b23e27', 2, -55, 7, 12, 2, ink)
    box('#ff9d55', 3, -53, 3, 8)
    panel('#a7794b', 296, -34, 10, 8, 2, ink)
    panel('#285363', 298, -17, 7, 9, 1.5, ink)
    box('#182f38', 286, -23, 15, 7)
    // A long roof with a rack and valises.
    path('#204350', 'M1-100Q5-117 30-118H253Q278-117 284-103L278-102Q275-107 251-106H13L5-99Z', ink, 2)
    path('#557476', 'M4-108Q13-118 39-118H251Q266-118 278-110L245-112H27Z')
    line('#ffd48b', 1.7, [7, -105, 20, -108, 265, -108, 281, -104])
    for (const x of [152, 179, 206]) {
      panel('#364e52', x, -125, 20, 7, 2, ink)
      box('#9ca18c', x + 1, -124, 17, 1.5)
      box('#784e33', x - 1, -119, 22, 2)
    }
    line(ink, 2.4, [38, -117, 35, -139, 115, -139, 119, -117])
    panel('#be7136', 48, -143, 34, 24, 3, ink, 1.7)
    panel('#916444', 83, -136, 26, 16, 3, ink, 1.5)
    line(ink, 2, [59, -144, 61, -148, 69, -148, 71, -144])
    for (const x of [54, 73, 88, 103]) {
      const y = x < 82 ? -143 : -136
      box('#564231', x, y, 3, -119 - y)
      box('#f4c37b', x, y + 9, 3.5, 2)
    }
    box('#efad5e', 49, -139, 31, 1)
    for (const y of [-129, -121]) line(ink, 1.9, [32, y, 121, y])
    line(ink, 2, [244, -117, 244, -133, 262, -133])
    path('#d89944', 'M251-121Q255-125 254-130Q258-136 262-130Q262-125 266-121Z', ink, 1.3)
    oval('#ffcd77', 258, -120, 3, 1.6, ink)
    // A red tie streaming from the luggage rack.
    path('#c03826', 'M37-133Q25-136 17-130Q6-126-10-137L-6-129-13-128Q6-118 16-124Q23-130 36-128Z', '#843527', .8)
    line('#f98845', 1.1, [-5, -131, 7, -127, 18, -127, 25, -131, 34, -131])
    back()
  }

  const bigEndian = !new Uint8Array(new Uint32Array([1]).buffer)[0]
  const swap = n => n >>> 24 | (n >>> 8 & 0xff00) | (n << 8 & 0xff0000) | n << 24

  // Tint each surface in linear light while the colour is still straight
  // (unassociated). Filtering and source-over use premultiplied sRGB bytes.
  function lookup(mode, z) {
    const t = z ? transmission(mode, z) : 1
    const decode = x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4
    const encode = x => Math.round(255 * (x <= .0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - .055))
    const lut = new Uint32Array(768)
    for (let c = 0; c < 3; c++) {
      const air = decode(fog[c] / 255)
      for (let i = 0; i < 256; i++) {
        const value = t * decode(i / 255) + (1 - t) * air
        lut[256 * c + i] = encode(value) << (8 * c)
      }
    }
    return lut
  }

  function light(pixel, lut) {
    const a = pixel >>> 24
    if (!a) return 0
    const rgb = lut[pixel & 255] | lut[256 + (pixel >>> 8 & 255)] | lut[512 + (pixel >>> 16 & 255)]
    if (a === 255) return rgb | 0xff000000
    return Math.round(a * (rgb & 255) / 255) | Math.round(a * (rgb >>> 8 & 255) / 255) << 8 |
      Math.round(a * (rgb >>> 16) / 255) << 16 | a << 24
  }

  function lerp(a, b, q) {
    const p = 256 - q
    return (((a & 0xff00ff) * p + (b & 0xff00ff) * q + 0x800080) >>> 8 & 0xff00ff) |
      ((((a >>> 8 & 0xff00ff) * p + (b >>> 8 & 0xff00ff) * q + 0x800080) >>> 8 & 0xff00ff) << 8)
  }

  function over(bottom, top) {
    const a = 255 - (top >>> 24)
    const scale = a + (a >> 7)
    return top + (((bottom & 0xff00ff) * scale + 0x800080) >>> 8 & 0xff00ff) +
      (((bottom & 0xff00) * scale + 0x8000) >>> 8 & 0xff00) | 0xff000000
  }

  // Most texels share a paint colour. Preserve every distinct RGBA value,
  // including antialiased edges, and cache its four fogged equivalents.
  function indexed(art, z) {
    const {w, h, top, pixels} = art
    const keys = new Map([[0, 0]])
    let codes = new Uint16Array(w * h)
    for (let i = 0; i < pixels.length; i++) {
      const raw = pixels[i]
      if (!raw) continue
      let value = keys.get(raw)
      if (value === undefined) {
        value = keys.size
        keys.set(raw, value)
        if (value === 65536) codes = Uint32Array.from(codes)
      }
      codes[i] = value
    }
    const table = {}
    for (const mode of (z ? modes : ['clear'])) {
      const lut = lookup(mode, z)
      table[mode] = Uint32Array.from(keys.keys(), raw => light(raw, lut))
    }
    return {w, h, top, codes, table, z}
  }

  function layer(dest, art, mode, phase) {
    const {w, h, top, codes, z} = art
    const colors = art.table[mode], travel = z ? leftPx(phase, z) : 0
    const unit = Math.round(256 * travel) % (256 * w)
    const left = unit >>> 8, q = unit & 255
    const extent = Math.min(width, w)
    for (let y = 0; y < h; y++) {
      const target = (top + y) * width, row = y * w
      let x = left
      if (q === 0) {
        for (let i = 0; i < extent; i++) {
          const src = colors[codes[row + x]]
          if (++x === w) x = 0
          if (!src) continue
          dest[target + i] = src >>> 24 === 255 ? src : over(dest[target + i], src)
        }
      } else {
        let current = colors[codes[row + x]]
        for (let i = 0; i < extent; i++) {
          if (++x === w) x = 0
          const next = colors[codes[row + x]]
          const src = current === next ? current : lerp(current, next, q)
          if (src >>> 24 === 255) dest[target + i] = src
          else if (src >>> 24) dest[target + i] = over(dest[target + i], src)
          current = next
        }
      }
    }
  }

  const postX = 841, postPitch = 8
  const model = Object.freeze({width, height, focal, cycle, modes, depths, fog, uniform, postX,
    postPitch, leftPx, transmission, positionOf})

  let paintings
  function assets() {
    return {
      background: plate(960, 0, 540, landscape, 1.5).pixels,
      player: indexed(plate(424, 254, 418, local, 2), 0),
      offshore: indexed(plate(2880, 113, 355, village), 16),
      station: indexed(plate(5760, 202, 540, quayside), 8),
      shallows: indexed(plate(2880, 422, 540, reeds), 4),
      marker: indexed(plate(960, 424, 540, post), 4)
    }
  }

  // Compute the two resampling passes once per output size. Integrate the
  // covered source pixels on reduction and interpolate centres on enlargement.
  function taps(src, dst) {
    const start = new Int32Array(dst), second = new Int16Array(dst), extra = []
    for (let i = 0; i < dst; i++) {
      if (src <= dst) {
        const x = Math.max(0, Math.min(src - 1, (i + .5) * src / dst - .5))
        const j = Math.min(src - 2, Math.floor(x))
        start[i] = j
        second[i] = Math.round(256 * (x - j))
      } else {
        const a = i * src, b = a + src, j = Math.floor(a / dst)
        const count = Math.ceil(b / dst) - j
        start[i] = j
        if (count === 2) {
          second[i] = Math.round(256 * (b - (j + 1) * dst) / src)
        } else {
          second[i] = -1
          extra[i] = new Uint16Array(count)
          let previous = 0
          for (let k = 0; k < count; k++) {
            const cumulative = Math.round(256 * Math.min(src, (j + k + 1) * dst - a) / src)
            extra[i][k] = cumulative - previous
            previous = cumulative
          }
        }
      }
    }
    return {start, second, extra}
  }

  function average(src, j, stride, weights) {
    let rb = 0x800080, g = 0x8000
    for (let i = 0; i < weights.length; i++, j += stride) {
      rb += (src[j] & 0xff00ff) * weights[i]
      g += (src[j] & 0xff00) * weights[i]
    }
    return (rb >>> 8 & 0xff00ff) | (g >>> 8 & 0xff00) | 0xff000000
  }

  function output(ctx, w, h) {
    const image = ctx.createImageData(w, h)
    const dest = new Uint32Array(image.data.buffer)
    const horizontal = taps(width, w), vertical = taps(height, h)
    const temp = new Uint32Array(w * height)
    function resize(src) {
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < w; x++) {
          const j = y * width + horizontal.start[x], q = horizontal.second[x]
          temp[y * w + x] = q < 0 ? average(src, j, 1, horizontal.extra[x]) : lerp(src[j], src[j+1], q)
        }
      }
      for (let y = 0; y < h; y++) {
        const base = vertical.start[y] * w, row = y * w, q = vertical.second[y]
        if (q < 0) {
          for (let x = 0; x < w; x++) dest[row+x] = average(temp, base+x, w, vertical.extra[y])
        } else {
          for (let x = 0; x < w; x++) dest[row+x] = lerp(temp[base+x], temp[base+x+w], q)
        }
      }
      if (bigEndian) for (let i = 0; i < dest.length; i++) dest[i] = swap(dest[i])
      ctx.putImageData(image, 0, 0)
    }
    return {w, h, resize}
  }

  function create(canvas) {
    const ctx = canvas.getContext('2d', {willReadFrequently:true})
    if (!ctx) throw new TypeError('Expected a 2D canvas')
    if (!paintings) paintings = assets()
    const {background, player, offshore, station, shallows, marker} = paintings
    const image = ctx.createImageData(width, height)
    const pixels = new Uint32Array(image.data.buffer)
    let resized

    function draw({distance = 0, mode = 'depth', posts = true, near = true} = {}) {
      if (!modes.includes(mode)) throw new RangeError('Unknown atmosphere')
      const phase = positionOf(distance)
      if (!canvas.width || !canvas.height) return
      pixels.set(background)
      layer(pixels, offshore, mode, phase)
      layer(pixels, station, mode, phase)
      layer(pixels, player, 'clear', 0)
      if (near) layer(pixels, shallows, mode, phase)
      if (posts) layer(pixels, marker, mode, phase)
      if (canvas.width === width && canvas.height === height) {
        if (bigEndian) for (let i = 0; i < pixels.length; i++) pixels[i] = swap(pixels[i])
        ctx.putImageData(image, 0, 0)
      } else {
        if (!resized || resized.w !== canvas.width || resized.h !== canvas.height) {
          resized = output(ctx, canvas.width, canvas.height)
        }
        resized.resize(pixels)
      }
    }
    return Object.freeze({draw, model})
  }

  return create
})()

export function createShore(canvas) {
  return shoreScene(canvas)
}
