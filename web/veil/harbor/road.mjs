// Harbor at first light. Original scenery and renderer, MIT.
// Units in the painting are 960 × 540. Units on the trestle are metres.
const harborScene = (() => {
  const W = 960, H = 540, f = W / 2, horizon = 232, eye = 1.60, cycle = 96
  const modes = ['clear', 'uniform', 'depth', 'permuted']
  const uniform = Math.sqrt((Math.exp(-.64) + Math.exp(-1.28) + Math.exp(-2.56)) / 3)
  const fog = [134, 158, 165]
  const mod = (n, p) => ((n % p) + p) % p
  // Snap only the loop phase to a micrometre to cover insignificant
  // differences in the representation of equivalent decimal distances.
  function positionOf(distance) {
    if (!Number.isFinite(distance)) throw new RangeError('Expected a finite travel distance')
    return Math.round(mod(distance, cycle) * 1e6) / 1e6 % cycle
  }
  const sat = t => t < 0 ? 0 : t > 1 ? 1 : t
  const smooth = t => (t = sat(t), t * t * (3 - 2 * t))
  const entrance = z => smooth((144 - z) / 48)
  const nearWeight = z => smooth((16 - z) / 8)
  const tau = Math.PI * 2

  function transmission(mode, z) {
    if (!Number.isFinite(z) || z < 0) throw new RangeError('Expected nonnegative axial depth')
    if (mode === 'clear') return 1
    if (mode === 'uniform') return uniform
    if (mode === 'depth') return Math.exp(-.08 * z)
    if (mode === 'permuted') return z === 0 ? 0 : Math.exp(-5.12 / z)
    throw new RangeError('Unknown atmosphere')
  }

  function project(x, y, z) {
    if (![x, y, z].every(Number.isFinite) || z <= 0) throw new RangeError('Expected a point in front of the camera')
    return [W / 2 + f * x / z, horizon + f * (eye - y) / z]
  }

  function random(seed) {
    let s = seed | 0
    return (a = 0, b = 1) => {
      s ^= s << 13
      s ^= s >>> 17
      s ^= s << 5
      return a + (b - a) * ((s >>> 0) / 4294967296)
    }
  }

  function surface(w, h) {
    const c = typeof document === 'undefined'
      ? new OffscreenCanvas(w, h)
      : document.createElement('canvas')
    c.width = w
    c.height = h
    return c
  }

  // Drawing aids for the painted backdrop and track textures.
  function brush(c) {
    function shape(vertices) {
      c.beginPath()
      c.moveTo(vertices[0], vertices[1])
      for (let i = 2; i < vertices.length; i += 2) c.lineTo(vertices[i], vertices[i + 1])
    }
    function fill(ink, vertices) {
      shape(vertices)
      c.fillStyle = ink
      c.closePath()
      c.fill()
    }
    function line(ink, width, vertices) {
      shape(vertices)
      c.strokeStyle = ink
      c.lineWidth = width
      c.stroke()
    }
    function path(ink, svg) {
      c.fillStyle = ink
      c.fill(new Path2D(svg))
    }
    function box(ink, x, y, w, h) {
      c.fillStyle = ink
      c.fillRect(x, y, w, h)
    }
    function oval(ink, x, y, rx, ry, angle = 0) {
      c.fillStyle = ink
      c.beginPath()
      c.ellipse(x, y, rx, ry, angle, 0, tau)
      c.fill()
    }
    function ramp(grad, stops) {
      for (const [at, ink] of stops) grad.addColorStop(at, ink)
      return grad
    }
    const vertical = (y, y2, ...stops) => ramp(c.createLinearGradient(0, y, 0, y2), stops)
    const radial = (x, y, radius, ...stops) => ramp(c.createRadialGradient(x, y, 0, x, y, radius), stops)
    c.lineJoin = c.lineCap = 'round'
    return { c, fill, line, path, box, oval, vertical, radial }
  }

  // Thin stranded cloud margins and dry, irregular ripples.
  function streak(p, r, color, x, y, width, height, n = 20) {
    const top = [], base = []
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = x + t * width
      const d = Math.sin(t * Math.PI) * height
      top.push(u, y - r(.32, 1) * d)
      base.unshift(u, y + r(.12, .42) * d)
    }
    p.fill(color, top.concat(base))
  }

  function sky(p) {
    const { c, box, oval, fill, path, vertical, radial } = p, r = random(391)
    box(vertical(0, horizon, [0, '#6398a7'], [.42, '#aed0c9'], [.72, '#f1d6ad'], [1, '#ebad81']), 0, 0, W, horizon + 3)
    box(radial(578, 172, 439, [0, '#ffdea4ea'], [.33, '#fff1c672'], [1, '#ffeec000']), 0, 0, W, horizon + 3)
    path('#88afb38c', 'M0 0H387Q364 2 312 5L349 6 269 9Q233 20 183 20T117 25L165 26Q120 35 0 34Z')
    path('#b7cec56b', 'M960 2L759 10 838 14Q767 22 685 28L715 30 624 39Q786 33 848 37T960 27Z')
    path('#fff1cb91', 'M0 48Q39 52 94 47T198 46Q232 42 282 44T436 58L334 57 376 61Q223 53 206 62L234 65 88 66 0 72Z')
    path('#f2e3c5b5', 'M960 49L877 57Q838 51 821 60L789 61Q783 69 747 68L765 70 634 78Q814 76 835 70L927 69 960 66Z')
    path('#779ea033', 'M960 60L838 63 716 75 896 71Q941 71 960 67Z')
    path('#fff0c38e', 'M0 96Q154 93 253 99L216 101 354 109Q223 109 121 105L0 110Z')
    for (let i = 0; i < 205; i++) {
      const x = r(-120, 962), y = r(5, 156)
      if (y < 108 && x > 305 && x < 620 && r() < .75) continue
      streak(p, r, i % 3 ? '#ffffdb26' : '#5085960f', x, y, r(24, 199), r(.65, 3.5))
    }
    // Strands of cloud catching the first sunlight.
    for (const [x, y, w] of [[-8, 67, 222], [172, 58, 155], [284, 103, 108], [729, 74, 246], [686, 79, 158], [371, 135, 99]]) {
      for (let j = 0; j < 6; j++) streak(p, r, '#fff3cb85', x + r(-13, w / 3), y + r(-1, 3), w * r(.36, .85), r(.25, 1.65))
    }
    box(radial(578, 167, 124, [0, '#fff5c5'], [.29, '#ffe8a9a6'], [1, '#ffdd9f00']), 421, 35, 307, 201)
    oval('#ffffe5', 578, 167, 34.7, 34.7)
    for (const [x, y, w, h] of [[536, 157, 116, .9], [585, 160, 79, 1.3], [450, 175, 139, 1.3], [524, 179, 42, 1], [532, 186, 122, 2]]) {
      streak(p, r, '#ffdfab9c', x, y, w, h)
    }
    for (const [x, y, s, turn] of [[401, 94, .67, -.17], [429, 83, .46, .15], [382, 115, .44, -.16], [455, 98, .32, -.32], [629, 125, .33, .19]]) {
      c.save()
      c.translate(x, y)
      c.scale(s, s)
      c.rotate(turn)
      path('#344e54', 'M-14-5Q-6-5 0 0Q7-5 15-2Q7-2 1 3L-1 3Q-4-2-14-5Z')
      c.restore()
    }
  }

  function granite(r, points, rough = 1) {
    const edge = [points[0], points[1]]
    function split(x, y, u, v) {
      const d = Math.hypot(u - x, v - y)
      if (d < 3.5) {
        edge.push(u, v)
        return
      }
      const t = r(.37, .63), a = r(-.12, .12) * rough
      const mx = x + (u - x) * t - (v - y) * a, my = y + (v - y) * t + (u - x) * a
      split(x, y, mx, my)
      split(mx, my, u, v)
    }
    for (let i = 2; i < points.length; i += 2) split(points[i-2], points[i-1], points[i], points[i+1])
    return edge
  }

  function range(p, r, points, color, base, rough, etched = 0) {
    const { c, fill, box, line } = p
    const edge = granite(r, points, rough)
    fill(color, edge.concat(edge[edge.length - 2], base, edge[0], base))
    if (!etched) return
    c.save()
    c.clip()
    for (let i = 0; i < edge.length - 4; i += 2) {
      const x = edge[i], y = edge[i + 1], side = x < 578 ? 1 : -1
      const hi = (edge[i + 5] - y) * side > 1, w = r(.6, 8), d = r(.1, 1.1) * (base - y)
      const color = hi ? '#ffe3a4' : '#214556'
      const drift = r(-.36, -.03)
      c.globalAlpha = etched * r(.04, .36)
      fill(color, [x, y, x + w, y - 1, x + w + drift * d * .69, y + d * .4, x + w + drift * d * .48, y + d * .41, x + drift * d, y + d, x + drift * d * .53, y + d * .47])
      if (w < 4) line(color, r(.5, 1.4), [x, y, x + drift * d, y + d * 1.13])
    }
    c.restore()
  }

  function ranges(p) {
    const { vertical, box } = p, r = random(277)
    range(p, r, [0, 74, 111, 107, 166, 128, 227, 136, 265, 154, 296, 166, 341, 145, 382, 124, 395, 126, 412, 149, 444, 157, 456, 170, 480, 177, 496, 181, 539, 210, 547, 211, 574, 201, 621, 190, 662, 169, 687, 182, 722, 161, 772, 153, 791, 134, 838, 110, 859, 92, 913, 119, 960, 112],
      vertical(115, 231, [0, '#a2a89e'], [1, '#ffe3b4']), horizon + 1, .9, .3)
    range(p, r, [268, 179, 293, 173, 311, 183, 362, 150, 386, 149, 410, 171, 433, 176, 458, 199, 488, 205, 514, 217, 543, 220, 583, 203, 611, 202, 643, 181, 690, 158, 725, 166, 787, 182],
      vertical(149, horizon, [0, '#889a99'], [1, '#f4d5a9']), horizon + 1, 1.3, .23)
    range(p, r, [-5, 169, 12, 157, 94, 106, 142, 116, 188, 107, 219, 121, 251, 110, 264, 84, 278, 73, 288, 74, 300, 99, 305, 115, 310, 104, 324, 111, 336, 154, 354, 160, 368, 189, 403, 199, 422, 214, 453, 226, 479, 230],
      vertical(84, 226, [0, '#537989'], [.68, '#819592'], [1, '#e8c79f']), horizon + 1, 1, .7)
    range(p, r, [531, 231, 568, 226, 587, 214, 614, 209, 627, 201, 644, 195, 662, 173, 684, 158, 694, 122, 702, 116, 714, 129, 719, 120, 738, 79, 756, 68, 767, 88, 772, 104, 789, 112, 809, 105, 856, 150, 926, 173, 965, 180],
      vertical(80, 232, [0, '#477888'], [.67, '#7b9796'], [1, '#ddc5a5']), horizon + 1, 1, .66)
    for (const [x, y, w, h] of [[85, 152, 267, 8], [623, 172, 288, 12], [260, 190, 120, 6], [644, 186, 120, 5], [102, 164, 231, 7], [215, 214, 243, 5], [601, 210, 187, 8]]) {
      for (let i = 0; i < 6; i++) streak(p, r, '#ffedcc39', x + r(-30, 45), y + r(-h * .45, h * .6), w * r(.7, 1.1), h * r(.1, .77))
    }
    range(p, r, [0, 142, 97, 101, 131, 120, 164, 114, 174, 122, 192, 117, 213, 129, 221, 150, 245, 158, 255, 182, 281, 173, 313, 203, 322, 205, 334, 190, 347, 194, 361, 212, 379, 215, 396, 227, 445, 232],
      vertical(110, 229, [0, '#305968'], [.7, '#64878b'], [1, '#bcb7a0']), horizon + 2, 1.3, .67)
    range(p, r, [620, 233, 657, 227, 668, 211, 676, 206, 684, 210, 698, 197, 718, 194, 733, 164, 759, 145, 770, 151, 774, 145, 782, 149, 805, 106, 829, 92, 862, 109, 890, 96, 909, 110, 970, 119],
      vertical(117, 233, [0, '#305969'], [.74, '#63858a'], [1, '#b3b3a0']), horizon + 2, 1.28, .76)
    box(vertical(213, 233, [0, '#ffe7bb00'], [1, '#ffe7bc79']), 0, 212, W, 21)
  }

  // Wind-trained pines have a painted trunk and six shelves of needles.
  function pine(p, r, x, y, s, facing = 1, palette = 0) {
    const { c, path, fill, oval, line } = p
    const [bark, dark, mid, lit, edge] = [
      ['#1b3741', '#183d46', '#295459', '#527064', '#e1bb79'],
      ['#284754', '#2b505b', '#426866', '#6c8065', '#f1c981'],
      ['#547278', '#527375', '#63817a', '#8c9172', '#f5cd84']
    ][palette]
    c.save()
    c.translate(x, y)
    c.scale(s * facing, s)
    path(bark, 'M-12 3Q-4 0-5-9L-9-24Q-13-34-3-42L5-48 4-61 9-72 14-81 35-91 17-78 11-68 9-60 12-48Q11-43 3-37Q-5-32 0-22L5-12Q5 0 15 3Z')
    path(mid, 'M1-3Q4-10-3-22Q-8-33 3-39L9-45 8-41Q-3-34 0-24L5-11 6-3ZM8-53L7-62 14-76 11-68 9-60Z')
    path(lit, 'M-2-32L0-23 5-12 0-20Q-3-26-2-32M12-48Q11-43 3-37L9-45Z')
    path(bark, 'M-6-30L14-28Q31-32 43-46L57-53 42-42Q29-28 15-25L-6-26ZM23-29L30-42 29-48 33-42 27-30ZM6-49L-22-43-34-55-20-46 5-55ZM7-58Q24-52 36-65L39-74 40-64Q28-51 7-55ZM5-62L-14-70-20-79-11-71 7-65Z')
    line(lit, .53, [-1, -29, 14, -27, 23, -30, 38, -42])
    function shelf(u, v, a, b) {
      const n = s < .3 ? 5 : 12
      const tips = [], foot = []
      for (let i = 0; i <= n; i++) {
        const t = i / n, w = Math.sin(t * Math.PI) ** .6 * b
        const left = u - a + 2 * a * t
        tips.push(left, v - w * r(.65, 1.2))
        foot.unshift(left, v + w * r(.11, .6))
      }
      fill(dark, tips.concat(foot))
      if (s < .25) return
      for (let j = 0; j < n * 1.8; j++) {
        const t = r(-.95, .95), height = Math.sqrt(1 - t * t) * b
        const px = u + a * t, py = v - r(.1, .86) * height
        const w = a * r(.1, .28), h = b * r(.27, .63)
        oval(dark, px, py + 1.3, w, h, -.08)
        oval(mid, px + .5, py, w * .92, h * .8, -.13)
        if (s > .68) {
          fill(lit, [px - w * .7, py - h * .13, px - w * .2, py - h, px, py - h * .64, px + w * .2, py - h * 1.25, px + w * .35, py - h * .71, px + w * .88, py - h * .87, px + w, py - h * .3])
          if (j % 3 === 0) line(edge, r(.3, .62), [px + w * .2, py - h * 1.2, px + w * .86, py - h * .77])
          for (let k = 0; k < 6; k++) {
            const dx = r(-w, w)
            const dy = r(-h, h)
            line(k < 2 ? mid : dark, r(.26, .69), [px + dx, py + dy, px + dx * 1.37, py + dy * 1.34 - .56])
          }
        }
      }
    }
    shelf(-29, -53, 23, 7)
    shelf(-13, -74, 22, 7)
    shelf(31, -47, 14, 6)
    shelf(55, -52, 26, 9)
    shelf(42, -70, 22, 8)
    shelf(21, -87, 33, 10)
    c.restore()
  }

  function tide(p) {
    const { c, path, fill, box, oval, vertical } = p, r = random(3181)
    box(vertical(232, H, [0, '#fce1b7'], [.075, '#c2c7b1'], [.24, '#7ca7a8'], [.54, '#427987'], [1, '#255262']), 0, 232, W, H)
    // Broken pools of colour painted across the water, independent of the sky.
    const rw = random(1127)
    for (const side of [1, -1]) {
      c.save()
      if (side < 0) {
        c.translate(960, 0)
        c.scale(-1, 1)
      }
      box(p.radial(40, 218, 331, [0, '#103b48d9'], [.67, '#16475981'], [1, '#15475500']), 0, 234, 380, 312)
      for (let i = 0; i < 346; i++) {
        const t = rw() ** 1.8, y = 237 + 240 * t
        const u = (side > 0 ? 360 : 286) * (1 - t * .7)
        const x = rw(-45, u * .9), w = rw(15, 128)
        streak(p, rw, i % 2 ? '#113d4c3f' : '#18495844', x, y, w, rw(.55, 2.86), 8)
      }
      c.restore()
    }
    c.save()
    c.translate(578, 232)
    c.scale(.54, 1)
    box(p.radial(0, 0, 212, [0, '#ffcc83d9'], [.37, '#ffc97752'], [1, '#ffc97700']), -220, 0, 440, 220)
    c.restore()
    for (let i = 0; i < 152; i++) {
      const t = rw() ** 2, z = 25 + 53 * t
      streak(p, rw, '#ffcd824b', 574 + rw(-z, z * .48), 233 + 151 * t, rw(5, 52), rw(.75, 3.2), 8)
    }
    for (let i = 0; i < 2520; i++) {
      const t = r() ** 1.86, x = r(-10, 1010), y = 233 + 308 * t
      const d = Math.min(1, Math.abs(x - 580) / (55 + 430 * t))
      const z = r(.5, 1.45) * (.45 + t * 1.35)
      const w = r(4, 66) * z, h = r(.3, 2.25) * z
      const ink = r() > d ? ['#ffe1a8ab', '#fff6ca8c', '#ffb6646f'] : ['#c5ded038', '#a5ddd125', '#11425339', '#163f4e25']
      streak(p, r, ink[Math.floor(r(0, ink.length))], x - w / 2, y, w, h, 9)
    }
    for (let i = 0; i < 170; i++) {
      const t = r() ** 2, x = 578 + (r() + r() - 1) * (43 + 161 * t)
      streak(p, r, '#fffddbcb', x - 11, 233 + 164 * t, r(2, 32), r(.45, 1.7), 6)
    }
    for (const [x, y, w, h] of [[0, 249, 297, 16], [823, 247, 259, 27], [744, 259, 84, 13], [139, 263, 118, 15], [0, 267, 164, 29], [756, 264, 233, 14]]) {
      for (let i = 0; i < 67; i++) {
        const t = r() ** 2, w1 = r(w * .18, w * .8)
        streak(p, r, i % 2 ? '#133d4a5b' : '#31627071', x + r(-1, w - w1), y + h * t, w1, r(.66, 2.7))
      }
    }
  }

  function shore(p) {
    const { c, path, line, fill, box, oval, vertical } = p, r = random(928)
    // Outlying wakes and sunlit stacks.
    for (const [x, y, s] of [[459, 234, .17], [418, 235, .28], [570, 233, .12], [634, 236, .37], [690, 236, .23], [348, 239, .49], [266, 244, .96], [764, 245, .77]]) {
      c.save()
      c.translate(x, y)
      c.scale(s, s)
      const dark = s > .55 ? '#395863' : '#748989'
      range(p, r, [-75, 0, -66, -8, -51, -10, -42, -23, -28, -25, -16, -20, -4, -37, 9, -39, 22, -29, 32, -31, 38, -13, 47, -15, 68, 0], dark, 0, 1.45, .93)
      for (const [u, v, a] of [[-38, -20, .13], [-28, -23, .2], [2, -37, .15], [19, -27, .13], [42, -11, .19]]) {
        pine(p, r, u, v, a, -1, s > .55 ? 1 : 2)
      }
      box(dark, -79, -.5, 147, 1.8)
      for (let i = 0; i < 22; i++) streak(p, r, '#36596488', r(-71, 25), r(1, 19), r(20, 51), r(.7, 3), 6)
      c.restore()
    }
    // Left village, landing stage, sheds and a light at the breakwater.
    fill('#2d5058', [128, 253, 168, 244, 212, 240, 244, 246, 279, 246, 293, 251, 298, 253])
    for (let i = 0; i < 7; i++) {
      const x = 161 + i * 15, y = r(229, 239), w = r(15, 24)
      box('#38525a', x, y, w, 247 - y)
      box(i % 3 ? '#b58864' : '#d0b485', x + w * .67, y, w * .33, 247 - y)
      fill('#233f4c', [x - 3, y + 1, x + 3, y - 5, x + w - 3, y - 5, x + w + 2, y + 1])
      fill('#a2a187', [x + w - 3, y - 5, x + w + 2, y + 1, x + w - 7, y + 1])
      if (i % 3) box('#ffbb66', x + 3, y + 3, 3.25, 2)
    }
    for (let i = 0; i < 14; i++) {
      box('#274853', 241 + 6.75 * i, 249, 1.35, 6.5)
      box('#3559677f', 242 + 6.75 * i, 257, 1, r(1, 7))
    }
    box('#294a53', 241, 248, 93, 1.9)
    box('#ecd19b', 271, 247.5, 63, .5)
    box('#b9462b', 320, 235, 2.1, 13)
    box('#ab4229', 318, 236, 6, 1.5)
    oval('#ffea95', 321, 234, 1.25, 1.25)
    // Two closer headlands frame the crossing.
    for (const side of [1, -1]) {
      c.save()
      if (side < 0) {
        c.translate(960, -4)
        c.scale(-1, 1)
      }
      const pts = side > 0
        ? [-9, 159, 4, 163, 18, 143, 39, 153, 55, 152, 75, 178, 91, 177, 99, 187, 117, 194, 128, 204, 139, 217, 150, 215, 166, 242, 177, 249, 201, 256]
        : [-9, 145, 24, 166, 46, 166, 75, 189, 88, 189, 94, 201, 110, 197, 139, 226, 152, 224, 162, 244, 191, 255]
      const trees = side > 0
        ? [[4, 178, 1.55], [40, 174, 1.18], [77, 196, .7], [113, 203, .46], [125, 221, .29], [142, 230, .23], [154, 245, .18]]
        : [[9, 168, 1.02], [47, 180, .72], [65, 192, .62], [99, 201, .64], [119, 217, .28], [132, 226, .42], [146, 236, .22]]
      for (const [u, v, s] of trees) pine(p, r, u, v, s, 1, s < .45 ? 1 : 0)
      range(p, r, pts, vertical(156, 250, [0, '#23444b'], [1, '#1b3949']), 256, 1.24, .78)
      for (let i = 0; i < 52; i++) {
        const u = r(-9, 163), y = 253 - (152 - u) * r(.03, .6)
        const d = r(2, 19), h = Math.min(d * r(.4, 1.1), 256 - y)
        fill('#1c3743', [u - d, y + h, u - d * .48, y - h * .8, u + d * .78, y - h, u + d, y + h])
        fill(r() > .4 ? '#32525a' : '#50655e', [u - d * .45, y - h * .78, u + d * .74, y - h, u + d * .93, y - h * .32, u, y - h * .25])
      }
      box('#203e4b', 0, 254, 192, 2)
      for (let i = 0; i < 134; i++) streak(p, r, i % 2 ? '#13324069' : '#1a40538b', r(-8, 134), 256 + r() ** 2 * 59, r(18, 78), r(.34, 3.1), 9)
      c.restore()
    }
    // A distant fishing skiff near the landing.
    fill('#375362', [706, 254, 732, 255, 743, 251, 739, 257, 713, 257])
    line('#ffcb7c', .66, [708, 254, 732, 255, 741, 252])
    line('#385060', .86, [724, 253, 722, 229, 739, 252])
    line('#385060', .49, [712, 254, 722, 230])
    fill('#a44829', [721, 230, 720, 233, 713, 232])
    fill('#fae4b2', [723, 235, 728, 251, 725, 252])
    fill('#485560', [708, 253, 717, 249, 724, 251, 724, 254])
    for (let i = 0; i < 17; i++) streak(p, r, '#24435666', r(701, 727), 258 + r() ** 2 * 7, r(3, 22), r(.5, 1.6), 6)
    box(vertical(48, 273, [0, '#dceaca1e'], [.67, '#c6dbc720'], [.85, '#a4d0c531'], [1, '#c4e7d900']), 0, 0, W, 272)
  }

  function backdrop() {
    const painting = surface(W * 1.5, H * 1.5)
    const p = brush(painting.getContext('2d', {alpha:false, willReadFrequently:true}))
    p.c.scale(1.5, 1.5)
    sky(p)
    ranges(p)
    tide(p)
    shore(p)
    return painting
  }

  // Painted clumps on separate vertical planes. Each card faces along -z.
  function sedge(seed) {
    const cut = surface(192, 128)
    const { fill, line, oval } = brush(cut.getContext('2d', {willReadFrequently:true}))
    const r = random(seed)
    const shades = ['#284641', '#56725f', '#5d7255', '#466657', '#859058', '#ac914c']
    const noon = ['#f6cd6e', '#b79b53', '#83915c', '#b1a257']
    const drift = r(-22, 18)
    for (let j = 0; j < 2; j++) {
      if (j) oval('#203f46', 98, 120, 71, 7)
      for (let i = 0; i < 65; i++) {
        const x = r(33, 160), y = r(119, 125)
        const t = (x - 96) / 63
        const height = r(.25, .96) * (1 - t * t * .73) * (j ? 63 : 106)
        const dx = r(-26, 26) + drift * .54 + t * 15
        const ht = y - height, b = x + dx, half = r(1.4, 4.7)
        const hi = r() > .48
        fill(shades[Math.floor(r(0, j ? 3 : 6))], [x - half, y, x + dx * .27 - half, y - height * .66,
          b, ht, x + dx * .29 + .5, y - height * .56, x + half, y])
        if (hi) line(noon[i % 4], r(1.16, 2), [x + half, y, x + dx * .28, y - height * .62, b, ht])
      }
    }
    for (let i = 0; i < 14; i++) {
      const x = r(52, 145), y = r(11, 66), dx = drift + r(-12, 16)
      line(i % 3 ? '#b09952' : '#75855a', 1.88, [x, 118, x + dx * .22, y + 26, x + dx, y])
      oval('#b68441', x + dx, y + 2, r(1.2, 2.4), r(4, 8), dx * .025)
      oval('#f4ca78', x + dx + .6, y, 1.25, r(4, 7), dx * .025)
    }
    // Soften thin blades before sampling them in the distance.
    const levels = []
    let previous = cut
    for (let step = 0; step < 5; step++) {
      const w = 96 >> step, h = 64 >> step, card = surface(w, h)
      const c = card.getContext('2d', {willReadFrequently:true})
      c.drawImage(previous, 0, 0, w, h)
      const rgba = c.getImageData(0, 0, w, h).data
      const pixels = new Uint32Array(w * h)
      for (let i = 0; i < pixels.length; i++) {
        const j = i * 4, a = rgba[j + 3] / 255
        pixels[i] = pack(Math.round(rgba[j] * a), Math.round(rgba[j+1] * a),
          Math.round(rgba[j+2] * a)) | rgba[j+3] << 24
      }
      levels.push({w, h, pixels})
      previous = card
    }
    return levels
  }

  // Premultiplied card texels. Blend neighbouring levels as a clump approaches.
  function cardMix(a, b, q) {
    const alpha = ((a >>> 24) * (256 - q) + (b >>> 24) * q + 128) >>> 8
    return lerp(a, b, q) | alpha << 24
  }

  function reedSample(card, u, v) {
    const {w, h, pixels} = card
    u = Math.max(0, Math.min(w - 1.001, u * w - .5))
    v = Math.max(0, Math.min(h - 1.001, v * h - .5))
    const i = (v | 0) * w + (u | 0), q = u * 256 & 255
    return cardMix(cardMix(pixels[i], pixels[i + 1], q),
      cardMix(pixels[i + w], pixels[i + w + 1], q), v * 256 & 255)
  }

  function reedCard(buf, width, height, x, y, w, h, levels, opacity) {
    if (x >= width || x + w <= 0 || y >= height || y + h <= 0) return
    const lod = Math.max(0, Math.min(3.9999, Math.log2(96 / w)))
    const a = levels[lod | 0], b = levels[(lod | 0) + 1], q = lod * 256 & 255
    const lo = Math.max(0, Math.ceil(x - .5)), hi = Math.min(width, x + w - .5)
    const factor = Math.round(256 * opacity)
    for (let j = Math.max(0, Math.ceil(y - .5)); j < Math.min(height, y + h - .5); j++) {
      const v = (j + .5 - y) / h
      for (let i = lo; i < hi; i++) {
        const u = (i + .5 - x) / w
        const src = cardMix(reedSample(a, u, v), reedSample(b, u, v), q)
        if (!(src >>> 24)) continue
        const at = j * width + i, dst = buf[at]
        const k = 256 - Math.round((src >>> 24) * factor / 255)
        buf[at] = (((src & 0xff00ff) * factor + (dst & 0xff00ff) * k + 0x800080) >>> 8 & 0xff00ff) |
          (((src & 0xff00) * factor + (dst & 0xff00) * k + 0x8000) >>> 8 & 0xff00) | 0xff000000
      }
    }
  }

  function shallows() {
    const r = random(12373)
    const clumps = [2711, 11333, 13295, 735].map(sedge)
    const specks = [], banks = []
    for (const side of [-1, 1]) {
      for (let i = 0; i < 284; i++) {
        const x = side * r(3.75, 21)
        const c = unpack(x > 0 && x < 8 ? 0xffe1a7 : i % 4 ? 0xc4e0d4 : 0x1e5061)
        specks.push([x, r(0, cycle), r(.12, 1.32), r(.024, .086), c, r(.38, .84)])
      }
      const patches = side < 0
        ? [[6.5, 7.5], [10.4, 13], [5.4, 22], [8.7, 34], [6.2, 39], [11, 47], [5.3, 56], [8, 69], [9.4, 75], [6.2, 79], [7.2, 92]]
        : [[8.9, 5], [5.6, 11], [9.7, 18], [7.3, 23], [6.1, 28], [5.3, 41], [8.2, 49], [5.4, 62], [8.8, 66], [7.7, 83], [6.1, 87]]
      for (const [x, base] of patches) {
        const leaves = [], pools = []
        for (let i = 0; i < 6; i++) {
          const w = r(.58, 1.48)
          leaves.push([r(-.91, .91), .29 - i * .119, w, r(.39, .68) * w, clumps[i % 4]])
        }
        for (let i = 0; i < 16; i++) pools.push([r(-1.1, .5), r(-.61, .43), r(.55, 1.52), r(.055, .28)])
        banks.push({x:x * side, base, leaves, pools})
      }
    }
    // The water surface is 1.45 m below the deck. A blade's root is at y=-1.45.
    const water = f * (eye + 1.45)
    function draw(buf, position, width, height) {
      const sx = width / W, sy = height / H
      // Integrate thin horizontal lights even at subpixel heights.
      function glint(x, y, w, h, color, opacity) {
        x *= sx
        y *= sy
        w *= sx
        h *= sy
        const lo = Math.max(0, Math.floor(x)), hi = Math.min(width, x + w)
        for (let j = Math.max(0, Math.floor(y)); j < Math.min(height, y + h); j++) {
          const dy = Math.min(j + 1, y + h) - Math.max(j, y)
          const gain = 256 * opacity * dy
          for (let i = lo; i < hi; i++) {
            const dx = Math.min(i + 1, x + w) - Math.max(i, x)
            const edge = sat(3.5 * (1 - Math.abs((i + .5 - x) * 2 / w - 1)))
            const k = j * width + i
            buf[k] = lerp(buf[k], color, Math.round(gain * dx * edge)) | 0xff000000
          }
        }
      }
      for (const [x, base, width, d, color, opacity] of specks) {
        for (let z = mod(base - position, cycle); z < 144; z += cycle) {
          if (z < 4.7 || Math.abs(x) > z + width) continue
          const k = f / z, w = width * k, u = W / 2 + x * k, y = horizon + water / z
          const h = water * d / (z * z)
          glint(u - w * .54, y - .5 * h, w, h, color, opacity * entrance(z) * Math.exp(-z * .059))
        }
      }
      for (const {x, base, pools, leaves} of banks) {
        for (let z = mod(base - position, cycle); z < 144; z += cycle) {
          if (z < 2.5 || Math.abs(x) > z + 3.25) continue
          const alpha = .92 * Math.exp(-.042 * z) * entrance(z)
          for (const [dx, dz, w, depth] of pools) {
            const k = f / (z + dz)
            const px = W / 2 + (x + dx) * k, py = horizon + water / (z + dz)
            const w1 = w * k, h = k * depth * (eye + 1.45) / (z + dz)
            glint(px, py, w1, h, unpack(0x153846), .65 * alpha)
          }
          for (const [dx, dz, w, h, card] of leaves) {
            const k = f / (z + dz)
            const px = W / 2 + (x + dx - w * .5) * k
            const py = horizon + (eye + 1.45 - h) * k
            reedCard(buf, width, height, px * sx, py * sy, w * k * sx, h * k * sy, card, alpha)
          }
          for (const [dx, dz, w] of pools) {
            const k = f / (z + dz - .45)
            glint(W / 2 + (x + dx + .3) * k, horizon + water / (z + dz - .45),
              w * k * .76, k * .012, unpack(0xc4ded0), .53 * alpha)
          }
        }
      }
    }
    return draw
  }

  // A seamless 6 m plate. The texture's +v points along +z, away from the eye.
  // Work in centimetres, so marks on a raised fastener stay on its timber.
  function plate() {
    const size = 1024, depth = size * 1.5
    const canvas = surface(size, depth)
    const p = brush(canvas.getContext('2d', {alpha:false, willReadFrequently:true}))
    const { c, box, line, fill, oval } = p, r = random(3789)
    c.setTransform(size / 400, 0, 0, depth / 600, size / 2, 0)
    box('#142831', -200, 0, 400, 600)
    const woods = ['#42535a', '#4d5a5b', '#3b4c53', '#525956', '#40535b', '#3a494e']
    // Vertical cedar walkways, with long scraped streaks of shellac.
    const boards = [[0, 13], [13, 26], [26, 39], [39, 52], [52, 66], [66, 81], [81, 95], [95, 109], [109, 122],
      [124, 136], [136, 149], [149, 162], [164, 172], [172, 185], [185, 194], [194, 200]]
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      for (const [x0, x1] of boards) {
        const center = (x0 + x1) / 2, span = x1 - x0
        box(woods[Math.floor(r(0, woods.length))], x0 + .63, 0, span - 1.1, 600)
        box('#ced2b5a3', x0 + .5, 0, .69, 600)
        box('#14242eaa', x1 - 1.66, 0, 1.6, 600)
        for (let i = 0; i < 160; i++) {
          const z = r(0, 570), x = r(x0 + 1, x1 - 1)
          const w = r(.13, 1.1), d = Math.min(600 - z, r(3, 102))
          fill(i % 3 ? '#0b212b45' : '#f3d49238', [x, z, x + w, z + d * .43, x + w * .3, z + d])
        }
        const joint = Math.round(r(70, 535))
        box('#112531', x0, joint, span, 1.3)
        box('#eac79b6e', x0 + .6, joint + 1.4, span - 1, .58)
        for (const z of [joint - 4, joint + 5.4]) {
          oval('#122731', center, z, 1.57, 1.57)
          oval('#838679', center, z + .1, .82, .82)
        }
      }
      // Drip rails and a narrow brass witness strip along each curb.
      box('#203642', 121, 0, 4, 600)
      box('#aba486', 121.5, 0, 1, 600)
      box('#253a40', 162, 0, 11, 600)
      box('#6f7265', 164, 0, 6.5, 600)
      box('#cc9952', 164.6, 0, 3.15, 600)
      box('#fddca0', 164.65, 0, .83, 600)
      box('#172c39', 186, 0, 14, 600)
      box('#829299', 186.5, 0, 5.45, 600)
      box('#f1dcc0', 187.5, 0, 1.1, 600)
      for (let j = 0; j < 4; j++) {
        const z = 92 + j * 150
        box('#1b2e36', 162, z - 3, 30, 7)
        box('#805f47', 163, z - 1.8, 26.5, 3)
        box('#fbd59a', 164, z + 1, 26, .73)
        oval('#f1c27c', 177.1, z - .4, 1.3, 1.3)
      }
      for (let i = 0; i < 28; i++) {
        box('#3c423f9e', 164, r(0, 591), r(.6, 4), r(.8, 5))
      }
      c.restore()
    }
    // Cross ties, raised footprints and retaining plates.
    for (let i = 0; i < 8; i++) {
      const z = 38 + i * 75
      const w = r(116, 119)
      box('#061d2cbe', -w - 1.5, z - 20, 2 * w + 1.8, 29)
      box('#29353b', -w, z - 15.5, 2 * w, 6)
      box('#947255', -w, z - 13, 2 * w, 1.6)
      box(i % 3 ? '#695b50' : '#695d51', -w, z - 11.8, 2 * w, 23)
      box('#ce9c6a', -w + .5, z + 10.4, 2 * w - 1, 1.2)
      box('#a5805d', -w, z + 9, 2 * w, 1.4)
      box('#392f2b', -w, z - 11, 2 * w, 1.6)
      for (let j = 0; j < 280; j++) {
        const x = r(-w, w - 4)
        const d = Math.min(w - x, r(3, 75)), a = z + r(-10, 10), b = r(.15, 1.32)
        fill(j % 3 ? '#301b1947' : '#ffce8d52', [x, a, x + d * .75, a + b, x + d, a, x + d * .38, a - b * .55])
      }
      for (const side of [-1, 1]) {
        c.save()
        c.translate(70.5 * side, z)
        box('#1f2931', -17, -11, 34, 20)
        box('#4b5050', -16.5, -8.7, 33, 17.1)
        box('#9b8668', -16.5, 7.3, 33, 1.3)
        box('#262f34', -11.25, -9, 22.5, 16)
        for (const dx of [-12.5, 12.5]) {
          oval('#111e29', dx, -1.2, 4.35, 4.35)
          oval('#895d3d', dx, .1, 3.75, 3.75)
          oval('#d5a25f', dx, .6, 3.41, 3.41)
          oval('#4e4037', dx, .1, 1.64, 1.64)
          oval('#f1d09b', dx + .65, 1.68, 1.39, .71)
        }
        box('#252f31', 34 * side - 1.5, -11, 2.3, 22.5)
        for (const dx of [26, 42]) {
          oval('#1a2931', side * dx, 0, 2.65, 2.65)
          oval('#96815d', side * dx, .5, 1.56, 1.56)
        }
        c.restore()
      }
    }
    // Surface films. Short clean lights over broken blue glazes.
    for (let i = 0; i < 256; i++) {
      const x = r(-184, 184), z = r(7, 594)
      const a = r(2.1, 32.5), b = r(.4, 7.35)
      const warm = x > 2 && x < 75
      streak(p, r, warm ? '#ffce893c' : '#9bbccc54', x - a, z, a * 2, b, 14)
      if (i % 3 === 0) streak(p, r, warm ? '#ffd9a47d' : '#d3eee88c', x - a * .96, z - b * .3, a * .72, .75, 6)
    }
    return c.getImageData(0, 0, size, depth)
  }

  // Canvas RGBA bytes packed on little-endian machines. Helpers mix the painted
  // texture before lighting. Fog is applied separately, in display-linear light.
  const pack = (r, g, b) => r | g << 8 | b << 16
  function lerp(a, b, q) {
    const k = 256 - q
    return (((a & 0xff00ff) * k + (b & 0xff00ff) * q + 0x800080) >>> 8 & 0xff00ff) |
      (((a & 0x00ff00) * k + (b & 0x00ff00) * q + 0x008000) >>> 8 & 0x00ff00)
  }
  const unpack = n => pack(n >>> 16, n >>> 8 & 255, n & 255)
  const bigEndian = !new Uint8Array(new Uint32Array([1]).buffer)[0]
  const swap = n => n >>> 24 | (n >>> 8 & 65280) | (n << 8 & 16711680) | n << 24

  function mipmaps(source) {
    const pixels = new Uint32Array(source.data.buffer)
    if (bigEndian) for (let i = 0; i < pixels.length; i++) pixels[i] = swap(pixels[i])
    const cache = new Map([[0, {w:source.width, h:source.height, pixels}]])
    // The screen footprint becomes longer along z than across x. The levels
    // for the two axes therefore vary independently.
    function level(u, v) {
      const key = u * 16 + v
      if (cache.has(key)) return cache.get(key)
      const horiz = u > 0 && (u * 2 >= v || !v)
      const src = horiz ? level(u - 1, v) : level(u, v - 1)
      const w = horiz ? src.w / 2 : src.w
      const h = horiz ? src.h : v === 10 ? 1 : src.h / 2
      const out = {w, h, pixels:new Uint32Array(w * h)}
      const step = horiz ? 1 : src.w, stride = horiz ? 2 : 1
      for (let j = 0; j < h; j++) {
        const row = (horiz ? j : 2 * j) * src.w
        for (let i = 0; i < w; i++) {
          const k = row + i * stride
          const value = lerp(src.pixels[k], src.pixels[k + step], 128)
          out.pixels[j * w + i] = v === 10 && !horiz ? lerp(value, src.pixels[k + step * 2], 85) : value
        }
      }
      cache.set(key, out)
      return out
    }
    return level
  }

  function smokeTable() {
    const decode = x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4
    const encode = x => Math.round(255 * (x <= .0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - .055))
    const lamp = Array.from({length:256}, (_, i) => decode(i / 255))
    const table = new Uint32Array(256 * 256 * 3)
    for (let i = 0; i < 3; i++) {
      const air = lamp[fog[i]]
      for (let j = 0; j < 256; j++) {
        for (let k = 0; k < 256; k++) {
          table[65536 * i + 256 * j + k] = encode(air + j / 255 * (lamp[k] - air)) << (8 * i)
        }
      }
    }
    return table
  }

  const mixIndex = (mode, z) => Math.round(255 * transmission(mode, z)) * 256
  function shade(lut, row, rgb) {
    return lut[row + (rgb & 255)] | lut[row + 65536 + (rgb >>> 8 & 255)] |
      lut[row + 131072 + (rgb >>> 16 & 255)]
  }

  // The visible cross sections of a continuous rail and a low guard timber.
  // Each knot gives x, height and the finish up to the next knot.
  const sections = [
    [[.588, .000, 0x122432], [.625, .000, 0x222b32], [.628, .026, 0x907256],
      [.642, .032, 0x584c40], [.673, .039, 0x192634], [.675, .073, 0x605142],
      [.674, .089, 0x232e36], [.654, .135, 0x8a755d], [.656, .144, 0xf4c985],
      [.661, .149, 0xfff2c9], [.670, .150, 0xb6bcbb], [.725, .150, 0xdfe7df],
      [.742, .149, 0x95a5a7], [.752, .147, 0x60584c], [.757, .142]],
    [[1.706, .000, 0x1c303b], [1.711, .048, 0x675343], [1.718, .076, 0xb0875b],
      [1.72, .088, 0xb5a077], [1.732, .09, 0x6e6252], [1.762, .09, 0x514f47],
      [1.825, .09, 0x97805a], [1.848, .089, 0xe4c385], [1.861, .087]]
  ].map(profile => profile.map(([x, y, hex]) => [x / (eye - y), y, unpack(hex)]))

  function track(canvas, level, lut, sky, ripples) {
    const {width, height} = canvas
    const sx = width / W, sy = height / H
    const origin = Math.floor(horizon * sy)
    const c = surface(width, height).getContext('2d', {alpha:false, willReadFrequently:true})
    c.drawImage(sky, 0, 0, width, height)
    const data = c.getImageData(0, 0, width, height)
    const pixels = new Uint32Array(data.data.buffer)
    const base = pixels.slice(origin * width)
    if (bigEndian) for (let i = 0; i < base.length; i++) base[i] = swap(base[i])
    const rows = []
    for (let j = 0; j < height - origin; j++) {
      const d = (origin + j + .5) / sy - horizon
      if (d <= 0) continue
      const z = f * eye / d, coverage = entrance(z)
      if (coverage === 0) continue
      const extent = f * sx * 1.98 / z, mid = canvas.width / 2
      const lo = Math.floor(mid - extent), hi = Math.ceil(mid + extent)
      const u = Math.max(0, Math.min(9, Math.round(Math.log2(256 * z / (f * sx)))))
      const v = Math.max(0, Math.min(10, Math.round(Math.log2(256 * z * z / (f * eye * sy)))))
      const tex = level(u, v), ghost = level(u, 10)
      const dx = tex.w * z / (4 * f * sx)
      const x0 = tex.w / 2 + (lo + .5 - mid) * dx - .5
      const sectionsHere = []
      for (const side of [-1, 1]) {
        for (const profile of sections) {
          let from = 0
          for (let k = 0; k < profile.length - 1; k++) {
            const [start, y, rgb] = profile[k], [end, y2] = profile[k + 1]
            from = Math.max(start, from)
            if (end <= from) continue
            const a = mid + side * from * d * sx, b = mid + side * end * d * sx
            const depth = f * (eye - (y + y2) * .5) / d
            sectionsHere.push([Math.min(a, b), Math.max(a, b), rgb, depth])
            from = end
          }
        }
      }
      rows.push({z, lo, hi, tex, ghost, dx:dx * 256, x0:x0 * 256, row:(j + origin) * width, sectionsHere,
        alpha:Math.round(256 * coverage), left:Math.round(256 * coverage * sat(lo + 1 - mid + extent)),
        right:Math.round(256 * coverage * sat(mid + extent + 1 - hi)),
        weight:Math.round(256 * nearWeight(z))})
    }

    // Axial motion leaves parallel, extruded rails fixed on screen.
    // Integrate the painted widths before compositing, so subpixel glints
    // keep their energy. Cache each finish for this viewport.
    const finishes = new Map()
    function finish(mode) {
      if (finishes.has(mode)) return finishes.get(mode)
      const sums = new Float32Array(width * 4), out = []
      const mid = width / 2
      for (const {row, z, alpha, lo, hi, sectionsHere} of rows) {
        const step = z / (3 * f * eye * sy)
        for (const [a, b, rgb, depth] of sectionsHere) {
          const color = shade(lut, mixIndex(mode, depth), rgb)
          for (let s = -1; s <= 1; s++) {
            const a1 = a + s * step * (a - mid), b1 = b + s * step * (b - mid)
            for (let i = Math.floor(a1); i < b1; i++) {
              const coverage = (Math.min(i + 1, b1) - Math.max(i, a1)) / 3
              sums[4 * i] += coverage * (color & 255)
              sums[4 * i + 1] += coverage * (color >>> 8 & 255)
              sums[4 * i + 2] += coverage * (color >>> 16 & 255)
              sums[4 * i + 3] += coverage
            }
          }
        }
        for (let i = Math.max(0, lo - 1); i < Math.min(width, hi + 1); i++) {
          const j = 4 * i, weight = sums[j + 3]
          if (weight <= 0) continue
          const color = pack(Math.round(sums[j] / weight), Math.round(sums[j + 1] / weight), Math.round(sums[j + 2] / weight))
          out.push(row + i, color | Math.round(255 * weight * alpha / 256) << 24)
          sums[j] = sums[j + 1] = sums[j + 2] = sums[j + 3] = 0
        }
      }
      const mask = Uint32Array.from(out)
      finishes.set(mode, mask)
      return mask
    }

    function draw(ctx, position, mode, near) {
      pixels.set(base, origin * width)
      if (near) ripples(pixels, position, width, height)
      const offset = (Math.round(position * 1e6) % 6e6) / 1e6
      for (let j = 0; j < rows.length; j++) {
        const {z, lo, hi, tex, ghost, dx, x0, row, alpha, left, right, weight} = rows[j]
        const mix = mixIndex(mode, z), quiet = near ? 0 : weight
        const {w, h, pixels:src} = tex, calm = ghost.pixels
        const v = mod((offset + z) * h / 6 - .5, h)
        const t = Math.floor(v), frac = (v - t) * 256 | 0
        const v0 = t * w, v1 = t + 1 === h ? 0 : v0 + w
        let u = x0
        for (let i = lo; i < hi; i++, u += dx) {
          const fx = Math.max(0, Math.min((w - 1) * 256 - 1, u))
          const x = fx >> 8, q = fx & 255
          const a = (v0 + x), b = (v1 + x)
          const full = lerp(lerp(src[a], src[a + 1], q), lerp(src[b], src[b + 1], q), frac)
          const rgb = quiet ? lerp(full, lerp(calm[x], calm[x + 1], q), quiet) : full
          const color = shade(lut, mix, rgb)
          const fraction = i === lo ? left : i === hi - 1 ? right : alpha
          pixels[row + i] = (fraction === 256 ? color : lerp(pixels[row + i], color, fraction)) | 0xff000000
        }
      }
      const mask = finish(mode)
      for (let i = 0; i < mask.length; i += 2) {
        const k = mask[i], color = mask[i + 1], a = color >>> 24
        pixels[k] = a === 255 ? color : lerp(pixels[k], color, a + (a >>> 7)) | 0xff000000
      }
      if (bigEndian) for (let i = origin * width; i < pixels.length; i++) pixels[i] = swap(pixels[i])
      ctx.putImageData(data, 0, 0)
    }
    return draw
  }

  const postX = 1.79, postPhase = 3.5, postPitch = 8
  function markers(p, lut, position, mode) {
    const { c, fill, box, oval } = p
    const n0 = Math.ceil((position - postPhase + 1.4) / postPitch)
    const n1 = Math.floor((position - postPhase + 144) / postPitch)
    const styles = new Map()
    function paint(index, color) {
      const code = shade(lut, index, unpack(color))
      if (!styles.has(code)) styles.set(code, '#' + unpack(code).toString(16).padStart(6, '0'))
      return styles.get(code)
    }
    for (let n = n1; n >= n0; n--) {
      const z = postPhase + postPitch * n - position
      const mix = mixIndex(mode, z)
      c.globalAlpha = entrance(z)
      for (const side of [-1, 1]) {
        const x = W / 2, dir = f * side
        // A cap, a foot and an enamelled shaft. At this angle only the
        // inward side, front and crown are visible. Draw back to front.
        function slab(lo, hi, half, front, flank, top) {
          const frontScale = f / (z - half), backScale = f / (z + half)
          const a = x + side * (postX - half) * backScale
          const b = x + side * (postX - half) * frontScale
          const d = x + side * (postX + half) * frontScale
          const e = x + side * (postX + half) * backScale
          const u = horizon + (eye - hi) * backScale, v = horizon + (eye - hi) * frontScale
          const y = horizon + (eye - lo) * backScale, t = horizon + (eye - lo) * frontScale
          const face = mixIndex(mode, z - half)
          fill(paint(mix, flank), [a, y, a, u, e, u, d, v, d, t, b, t])
          box(paint(face, front), b, v, d - b, t - v)
          fill(paint(mix, top), [a, u, e, u, d, v, b, v])
        }

        // The shadow lies on a low curb. Even its nearest visible vertex
        // remains in front of the camera at the near cull.
        const worldX = side * postX
        const shadePoly = []
        for (const [dx, dz] of [[-.15, .06], [.14, .06], [.14, -.15], [-.06, -1.24], [-.29, -1.18], [-.15, -.18]]) {
          const px = Math.max(-1.885, Math.min(1.885, worldX + dx))
          shadePoly.push(x + f * px / (z + dz), horizon + f * (eye - .088) / (z + dz))
        }
        c.globalAlpha *= .72
        fill(paint(mix, 0x0b2130), shadePoly)
        c.globalAlpha = entrance(z)
        slab(.084, .168, .156, 0x172938, 0x253645, 0x947c56)
        slab(.157, .268, .133, 0x2e3d44, 0x172630, 0xc89252)
        const sideCoat = side > 0 ? 0x862e19 : 0xf5742c
        slab(.228, .256, .139, 0x1f2a30, 0x142435, 0x56453a)
        slab(.249, .295, .138, 0xb17137, 0x80543a, 0xffda83)
        slab(.295, .83, .112, 0xdc4b22, sideCoat, 0xefa050)
        slab(.816, .907, .116, 0xffe7b3, 0xbc8c5c, 0xffefb2)
        slab(.907, 1.066, .112, 0xd74c21, sideCoat, 0xda9b4b)
        slab(1.058, 1.076, .134, 0xffce71, 0xa35c2a, 0xe2913f)
        slab(1.076, 1.142, .136, 0x263a42, 0x122837, 0xda9b4b)
        slab(1.142, 1.175, .153, 0xc37d38, 0x965039, 0xffdf88)
        slab(1.175, 1.204, .145, 0x2e4447, 0x1b3340, 0x5e7574)
        slab(1.204, 1.219, .098, 0x223842, 0x142936, 0xb08d58)
        slab(1.219, 1.237, .056, 0x885635, 0x382c27, 0xffdc86)
        // Two vertical edges and a shadow under the collar on the inward face.
        function sideStrip(color, lo, hi, back, front) {
          const a = f / (z + back), b = f / (z + front)
          const u = x + side * (postX - .112) * a, v = x + side * (postX - .112) * b
          fill(paint(mix, color), [u, horizon + (eye - hi) * a, v, horizon + (eye - hi) * b,
            v, horizon + (eye - lo) * b, u, horizon + (eye - lo) * a])
        }
        sideStrip(side < 0 ? 0xffb34f : 0xc54b20, .315, .816, -.082, -.104)
        sideStrip(side < 0 ? 0xc54b20 : 0x661c1a, .305, .81, .106, .057)
        sideStrip(side < 0 ? 0xab3823 : 0x601e17, .765, .815, .11, -.11)
        sideStrip(side < 0 ? 0xdd5a1c : 0x74241d, .366, .663, .039, -.011)
        // Lacquer, rubbed edges and an inlaid brass boss.
        const scale = f / (z - .112)
        const ox = x + dir * postX / (z - .112)
        const edge = mixIndex(mode, z - .112)
        function chip(color, x1, y1, w, h) {
          box(paint(edge, color), ox + scale * x1, horizon + (eye - y1 - h) * scale, w * scale, h * scale)
        }
        chip(0xa03b20, -.111, .307, .018, .509)
        chip(0xca3c19, -.072, .31, .008, .412)
        chip(0xef6323, .059, .312, .036, .49)
        chip(0xff943b, .089, .312, .016, .49)
        chip(0xffce69, .099, .501, .009, .30)
        chip(0x993128, -.11, .799, .221, .018)
        chip(0xeba050, -.087, .326, .184, .009)
        chip(0xf38d35, .074, .915, .03, .124)
        chip(0x962d18, -.11, 1.029, .22, .029)
        chip(0x982f19, -.11, .908, .221, .026)
        chip(0xf08739, -.094, .99, .015, .039)
        chip(0xca5425, -.09, .338, .052, .452)
        // Different weathering for each of the twelve pairs. Very fine marks
        // occupy the same world coordinates when the trip runs backwards.
        const worn = random(687 + 7027 * mod(n, 12) + side)
        for (let k = 0; k < 24; k++) {
          const w = worn(.002, .012), h = worn(.014, .149)
          const px = worn(-.104, .093), y1 = worn(.34, .788 - h)
          chip(k % 3 ? 0xc5431c : 0xfa8433, px, y1, w, h)
        }
        chip(0xffdd88, .085, .654, .009, .114)
        chip(0xffcf81, -.091, .351, .008, .209)
        for (const dx of [-.071, .071]) {
          const x1 = ox + dx * scale
          oval(paint(edge, 0x783018), x1, horizon + (eye - .431) * scale, .014 * scale, .014 * scale)
          oval(paint(edge, 0xf7c971), x1, horizon + (eye - .438) * scale, .011 * scale, .011 * scale)
        }
        const y = horizon + (eye - .694) * scale
        function inset(color, size, dy = 0) {
          oval(paint(edge, color), ox, y + scale * dy, size * scale, size * scale)
        }
        inset(0x76291b, .061, .012)
        inset(0xffc158, .058)
        inset(0x4e3f30, .043)
        inset(0xf0a940, .027)
        inset(0xfff1a8, .017, -.011)
      }
    }
    c.globalAlpha = 1
  }

  const model = Object.freeze({
    width: W, height: H, focal: f, horizon, eye, postX, postPhase, postPitch, cycle,
    project, positionOf, transmission, entrance, nearWeight, fog: Object.freeze(fog)
  })

  let paintings
  function create(canvas) {
    // Keep readback tests on a stable raster path when this call owns
    // context creation. Existing 2D contexts retain their own attributes.
    const ctx = canvas.getContext('2d', {willReadFrequently:true})
    if (!ctx) throw new TypeError('Expected a 2D canvas')
    if (!paintings) paintings = {
      sky: backdrop(), level: mipmaps(plate()), lut: smokeTable(), ripples: shallows()
    }
    const {sky, level, lut, ripples} = paintings
    let bw, bh, road, layer, postBrush, top, sample
    function draw({distance = 0, mode = 'depth', posts = true, near = true} = {}) {
      const position = positionOf(distance)
      if (!modes.includes(mode)) throw new RangeError('Unknown atmosphere')
      if (!canvas.width || !canvas.height) return
      if (bw !== canvas.width || bh !== canvas.height) {
        bw = canvas.width
        bh = canvas.height
        road = track(canvas, level, lut, sky, ripples)
        top = Math.floor(horizon * bh / H)
        sample = bw <= 960 ? 2 : 1
        layer = surface(sample * bw, sample * (bh - top))
        postBrush = brush(layer.getContext('2d', {willReadFrequently:true}))
      }
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      ctx.imageSmoothingEnabled = true
      road(ctx, position, mode, near)
      if (posts) {
        // Keep subpixel edge coverage independent of water draw batches.
        const pc = postBrush.c
        pc.clearRect(0, 0, layer.width, layer.height)
        pc.save()
        pc.setTransform(sample * bw / W, 0, 0, sample * bh / H, 0, -sample * top)
        markers(postBrush, lut, position, mode)
        pc.restore()
        ctx.drawImage(layer, 0, top, bw, bh - top)
      }
      ctx.restore()
    }
    return Object.freeze({draw, model})
  }
  return create
})()

export function createHarbor(canvas) {
  return harborScene(canvas)
}
