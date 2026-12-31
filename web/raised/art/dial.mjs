/*
 * Seven reliefs. Orthographic mesh, procedural enamel and a software depth
 * buffer. Coordinates use an 800-unit square, with y down and z toward us.
 * Texture coordinates are measured in the plane of the unturned board.
 */
const raisedDialArt = (() => {
  'use strict'
  const PI = Math.PI
  const sixth = PI / 3
  const TAU = 2 * PI
  const deg = PI / 180
  const cos30 = Math.cos(PI / 6)
  const pitch = 208
  const cap = 67
  const foot = 97
  const relief = 28
  const up = [0, 0, 1]
  const clamp = x => x < 0 ? 0 : x > 1 ? 1 : x
  function unit(x, y, z) {
    const f = 1 / Math.hypot(x, y, z)
    return [x * f, y * f, z * f]
  }
  const key = unit(-.52, -.64, .72)
  const cells = [[0, 0]]
  for (let i = 0; i < 6; ++i) {
    const a = (i + .5) * sixth
    cells.push([pitch * Math.cos(a), pitch * Math.sin(a)])
  }

  // One fixed, asymmetric route around the edge. A material swap at the
  // center must not reroll the six neighboring surfaces.
  const route = [null, 'stone', 'ice', 'stone', 'stone', 'ice', 'ice']

  function finishes(material) {
    if (material === 'mixed-ice' || material === 'mixed-stone') {
      return [material.slice(6), ...route.slice(1)]
    }
    return Array(7).fill(material)
  }

  function camera(angle, tilt) {
    const t = Math.min(42, Math.max(0, tilt)) * deg
    const a = (angle % 360 + 360) % 360
    const c = a === 90 || a === 270 ? 0 : Math.cos(deg * a)
    const s = a === 180 ? 0 : Math.sin(deg * a)
    return {c, s, ct: Math.cos(t), st: Math.sin(t)}
  }

  function locate({size = 800, angle = 0, tilt = 0, raised = true, material = 'neutral'} = {}) {
    const {c, s, ct, st} = camera(angle, tilt)
    const coats = finishes(material)
    return cells.map(([a, b], id) => {
      const z = (!!raised === (id === 0) ? 1 : -1) * relief
      const u = .5 + (c * a - s * b) / 800
      const v = .5 + (ct * (s * a + c * b) - st * z) / 800
      return {id, material: coats[id], u, v, x: u * size, y: v * size, z}
    })
  }

  // Unlit pigment, then a family of reflection curves.
  const plain = [192, 193, 188, 0]
  const grout = [73, 84, 88, 0]
  const bezel = [109, 118, 115, 0]
  const black = [21, 28, 29, 1]
  const bronze = [116, 67, 34, 1]
  const metal = [204, 139, 70, 1]
  const gilt = [242, 183, 86, 1]
  const gold = [253, 204, 120, 1]
  const patina = [61, 62, 47, 1]
  const teal = [21, 85, 88, 2]
  const jade = [30, 148, 139, 2]
  const glaze = [0, 0, 0, 3]
  const enamel = [0, 0, 0, 4]
  const geometry = new Map()
  const paintings = new Map()

  function randomStream(seed) {
    let t = seed | 0
    return () => {
      t = Math.imul(t, 1664525) + 1013904223 | 0
      return (t >>> 0) / 4294967296
    }
  }

  function surface(w, h) {
    if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    return canvas
  }

  // Low-frequency inclusions, medium mineral bands and fine grains come from
  // independent seeded layers. These live in map space, never in screen space.
  let cloudSeed, cloudMap
  function minerals(seed) {
    if (cloudMap && cloudSeed === seed) return cloudMap
    const rng = randomStream(seed ^ 0x7e63ab)
    const side = atlasSize / 2
    const canvas = surface(side, side)
    const mix = canvas.getContext('2d', {willReadFrequently: true})
    for (let k = 0; k < 6; ++k) {
      const n = 9 << k
      const octave = surface(n, n)
      const g = octave.getContext('2d', {willReadFrequently: true})
      const pixels = g.createImageData(n, n)
      const a = pixels.data
      for (let i = 0; i < a.length; i += 4) {
        a[i] = 255 * rng()
        a[i + 1] = 255 * rng()
        a[i + 2] = 255 * rng()
        a[i + 3] = 255
      }
      g.putImageData(pixels, 0, 0)
      mix.globalAlpha = [1, .46, .27, .17, .103, .066][k]
      mix.drawImage(octave, 0, 0, side, side)
    }
    const field = surface(atlasSize, atlasSize).getContext('2d', {willReadFrequently: true})
    field.drawImage(canvas, 0, 0, atlasSize, atlasSize)
    cloudMap = field.getImageData(0, 0, atlasSize, atlasSize).data
    cloudSeed = seed
    return cloudMap
  }

  function weatherField(pixels, seed) {
    const noise = minerals(seed)
    const outer = (374 * texScale) ** 2
    const inner = (224 * texScale) ** 2
    const half = atlasSize / 2
    for (let y = 0; y < atlasSize; ++y) {
      const dy = (y - half) ** 2
      if (dy >= outer) continue
      const start = Math.floor(Math.sqrt(Math.max(inner - dy, 0)))
      const end = Math.ceil(Math.sqrt(outer - dy))
      for (const side of [-1, 1]) {
        const x0 = side > 0 ? half + start : half - end
        const x1 = side > 0 ? half + end : half - start
        for (let i = (y * atlasSize + x0) * 4; i < (y * atlasSize + x1) * 4; i += 4) {
          const stain = (noise[i] - 128) * .24 + (noise[i + 1] - 128) * .15
          pixels[i] += stain
          pixels[i + 1] += stain
          pixels[i + 2] += stain * .8
        }
      }
    }
    return pixels
  }

  function incise(pixels, material, seed, cell) {
    const stone = material === 'stone'
    const noise = minerals(seed)
    const rng = randomStream(seed ^ (cell + 1) * 0x524134)
    const row = tileWidth * 4
    // Pack two small relief slopes into the spare alpha byte before adding
    // pigment flecks. This keeps a dark fleck from becoming a deep hole.
    const gain = (stone ? .025 : -.014) * texScale
    const dxMax = Math.ceil(79 * texScale)
    const dyMax = Math.ceil(68 * texScale)
    for (let y = tileHeight / 2 - dyMax; y < tileHeight / 2 + dyMax; ++y) {
      const mid = y * row + tileWidth * 2
      for (let i = mid - dxMax * 4; i < mid + dxMax * 4; i += 4) {
        const dx = Math.round((pixels[i - 4] - pixels[i + 4]) * gain)
        const dy = Math.round((pixels[i - row] - pixels[i + row]) * gain)
        pixels[i + 3] = Math.max(0, Math.min(15, dx + 8)) + 16 * Math.max(0, Math.min(15, dy + 8))
      }
    }
    const x0 = Math.round((400 + cells[cell][0]) * texScale) - tileWidth / 2
    const y0 = Math.round((400 + cells[cell][1]) * texScale) - tileHeight / 2
    let i = 0
    for (let y = 0; y < tileHeight; ++y) {
      let j = (x0 + (y0 + y) * atlasSize) * 4
      for (let x = 0; x < tileWidth; ++x, i += 4, j += 4) {
        const a = noise[j] - 128
        const b = noise[j + 1] - 128
        const c = noise[j + 2] - 128
        const speck = rng()
        if (stone) {
          const vein = Math.max(0, 1 - Math.abs(a + b * .28 - 18) * .18)
          const grain = a * .27 + b * .15 + c * .18 - 29 * vein * clamp(.62 + c / 55)
            + (speck - .5) * 18 - (speck < .014 ? 32 : 0)
          pixels[i] += grain
          pixels[i + 1] += grain * 1.06
          pixels[i + 2] += grain * 1.12 + c * .16
        } else {
          const cloud = a * .36 + b * .19 + c * .26 + (speck - .5) * 7
          pixels[i] += cloud
          pixels[i + 1] += cloud * .93
          pixels[i + 2] += cloud * .52
        }
      }
    }
    return pixels
  }

  // Cracks divide at joints. Each long fracture gets a dim internal reflection,
  // one icy edge and a tapering shard. A second layer catches suspended bubbles.
  function fracture(g, rng, line, dot) {
    g.save()
    g.rotate(rng() * TAU)
    for (let j = 0; j < 35; ++j) {
      const x = (rng() - .5) * 208
      const y = (rng() - .5) * 208
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + 9 + rng() * 65, y - 43)
      g.lineTo(x + 8 + rng() * 36, y + 30 - rng() * 93)
      g.closePath()
      g.fillStyle = j % 2 ? '#baffff27' : '#00367329'
      g.fill()
    }
    function split(x, y, heading, length, strength, depth) {
      let left = length
      let count = 0
      while (left > 1 && count < 30) {
        const run = Math.min(left, (depth ? 14 : 7) + rng() * 16)
        const a = heading + (rng() - .5) * .84
        const tx = Math.cos(a)
        const ty = Math.sin(a)
        const endX = x + tx * run
        const endY = y + ty * run
        const scale = strength * (.35 + .65 * left / length)
        const offset = scale * (7 + 11 * rng())
        const dx = -ty * offset
        const dy = tx * offset
        const glint = g.createLinearGradient(x, y, x + dx, y + dy)
        glint.addColorStop(0, '#dcffffb5')
        glint.addColorStop(1, '#689ed305')
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(endX, endY)
        g.lineTo(endX + dx, endY + dy)
        g.lineTo(x + dx * rng(), y + dy * rng())
        g.closePath()
        g.fillStyle = glint
        g.fill()
        g.beginPath()
        g.moveTo(x - .12 * dx, y - .12 * dy)
        g.lineTo(endX - .07 * dx, endY - .07 * dy)
        line('#0755939c', 1.85 * scale)
        g.beginPath()
        g.moveTo(x, y)
        g.lineTo(endX, endY)
        line('#9cffff4b', scale * 5)
        line('#f6ffffee', scale * 1.38)
        x = endX
        y = endY
        ++count
        left -= run
        if (depth && left > 16 && rng() < .42) {
          const angle = heading + (rng() > .5 ? 1 : -1) * (.75 + rng() * .96)
          split(x, y, angle, 23 + rng() * 74, strength * .58, depth - 1)
        }
      }
    }
    const main = (rng() - .5) * .54
    const branch = (rng() - .5) * .77
    split(-118, (rng() - .5) * 30 - 118 * Math.tan(main), main, 262, 1.54, 2)
    split((rng() - .5) * 68 + 118 * Math.tan(branch), -118, PI / 2 + branch, 228, 1.14, 1)
    split(115, 65 - rng() * 40, 3.06 + rng() * .4, 126, .86, 1)
    for (let cluster = 0; cluster < 10; ++cluster) {
      const cx = 190 * rng() - 95
      const cy = 190 * rng() - 95
      for (let j = 0; j < 9; ++j) {
        const x = cx + (rng() - .5) * 21
        const y = cy + (rng() - .5) * 27
        const r = .35 + rng() ** 3 * 1.14
        dot(x, y, r + .55, '#1155806c')
        dot(x, y, r, '#b6effdce')
        if (r > 1) dot(x, y, r * .51, '#278abfca')
      }
    }
    g.restore()
  }

  const atlasSize = 1280
  const texScale = atlasSize / 800
  const tileWidth = 368
  const tileHeight = 320
  let lastSeed, workspace

  // Draw only the coatings in this view. Exchanging the center stone for ice
  // reuses its neighbors, the dial and exactly the same inclusions in the field.
  function pigment(material, seed, cell) {
    const token = material + '/' + cell
    if (lastSeed !== seed) {
      paintings.clear()
      lastSeed = seed
    }
    if (paintings.has(token)) return paintings.get(token)
    const field = cell < 0
    const width = field ? atlasSize : tileWidth
    const height = field ? atlasSize : tileHeight
    if (!field) workspace ??= surface(width, height)
    const g = (field ? surface(width, height) : workspace).getContext('2d', {willReadFrequently: true})
    g.save()
    g.clearRect(0, 0, width, height)
    g.setTransform(texScale, 0, 0, texScale, width / 2, height / 2)
    g.lineCap = 'round'
    g.lineJoin = 'round'
    const rng = randomStream(seed + Math.imul(cell, 0x25554eb))
    function line(color, width, path) {
      g.strokeStyle = color
      g.lineWidth = width
      if (path) g.stroke(new Path2D(path))
      else g.stroke()
    }
    function dot(x, y, r, color) {
      g.beginPath()
      g.arc(x, y, r, 0, TAU)
      g.fillStyle = color
      g.fill()
    }
    function ring(r, color, width) {
      g.beginPath()
      g.arc(0, 0, r, 0, TAU)
      line(color, width)
    }
    function shade(radius, colors) {
      const paint = g.createRadialGradient(0, 0, 0, 0, 0, radius)
      colors.forEach((color, i) => paint.addColorStop(i / (colors.length - 1), color))
      return paint
    }

    if (field) {
      g.fillStyle = '#0b3a3a'
      g.fillRect(-400, -400, 800, 800)
      dot(0, 0, 334, shade(330, ['#142928', '#103838', '#195351', '#072c2e']))
      ring(351.5, '#060f18', 4)
      ring(368.5, '#060f18', 4)
      ring(354, '#c3924b', .9)
      ring(365.6, '#b38646', 1.3)
      ring(319, '#936e3a', 1.1)
      ring(322, '#805629', 1)
      g.save()
      for (let i = 0; i < 144; ++i) {
        line('#396d60', 1.2, 'M356 -5Q360 0 364 -5M356 0Q360 5 364 0')
        if (i % 3 === 0) line('#e3ae62', 1.3, 'M355 0L360 3L365 0L360 -3Z')
        g.rotate(TAU / 144)
      }
      g.restore()
      g.save()
      for (let i = 0; i < 6; ++i) {
        g.save()
        g.translate(286, 0)
        line('#a27d42', 1.8, 'M-38 0 Q-16 -6 -3 -22 Q11 -8 31 0 Q11 8 -3 22 Q-16 6 -38 0Z')
        line('#efd595', .85, 'M-33 0 Q-15 -4 -3 -18 Q10 -6 26 0 Q10 6 -3 18 Q-15 4 -33 0Z')
        line('#cc9f56', 1.2, 'M-32 0H24 M0 -18Q6 -37 14 -29 Q20 -23 8 -23 Q26 -21 32 -12 M0 18Q6 37 14 29 Q20 23 8 23 Q26 21 32 12')
        dot(13, 24, 1.7, '#e6c38d')
        dot(13, -24, 1.7, '#e6c38d')
        g.restore()
        g.rotate(sixth)
      }
      g.restore()
    } else {
      if (material === 'stone') {
        dot(0, 0, 128, shade(110, ['#e6cea7', '#f0dcbd', '#e0c397', '#e6c8a4', '#d4b187']))
        for (let k = 0; k < 190; ++k) {
          const x = rng() * 210 - 105
          const y = rng() * 210 - 105
          const r = rng() * .9 + .25
          dot(x, y, r, k % 2 ? '#fff7dc86' : '#88522744')
        }
        ring(55, '#fff0c0', .9)
        ring(53, '#81582e', 1.6)
        ring(51, '#fff6e0', 1.2)
        ring(48, '#ab8761', .75)
        for (let j = 0; j < 6; ++j) {
          const petal = 'M9 0C21 -7 26 -16 44 0C26 16 21 7 9 0Z'
          line('#ffefc7', 5.6, petal)
          line('#ad8352', 4.2, petal)
          line('#754622', 1.7, petal)
          line('#fff5d6', 1.1, 'M15 0Q27 -14 40 0Q27 14 15 0Z')
          line('#ad7c45', 1, 'M16 0L24 -2H33L38 0L33 2H24Z')
          dot(31, 0, 1.6, '#805531')
          g.rotate(sixth / 2)
          dot(42, 0, 3.5, '#774a2a')
          dot(42, 0, 1.85, '#fceabc')
          line('#976830', 1.15, 'M21 0L31 -3.3L37 0L31 3.3Z')
          line('#ffefd0', 1.2, 'M22 0H35')
          g.rotate(sixth / 2)
        }
        dot(0, 0, 10.6, '#8f6236')
        ring(8, '#ffd991', 2.5)
        dot(0, 0, 4.2, '#b88350')
        dot(0, 0, 2.4, '#ffedc3')
      } else {
        dot(0, 0, 128, shade(110, ['#438cb5', '#308abe', '#55c7d7', '#2d82af', '#245682']))
        fracture(g, rng, line, dot)
      }
    }
    g.restore()
    const src = g.getImageData(0, 0, width, height).data
    const pixels = field ? weatherField(src, seed) : incise(src, material, seed, cell)
    paintings.set(token, pixels)
    return pixels
  }

  function sculpt(raised, neutral, cue, opposite) {
    const cacheKey = +raised + 2 * neutral + 4 * cue + 8 * (cue && opposite)
    if (geometry.has(cacheKey)) return geometry.get(cacheKey)
    const vertices = []
    const indexes = []
    const probes = []
    let tile = 0

    function vertex(x, y, z, n, coat, ao = 1) {
      const index = vertices.length
      vertices.push({x, y, z, nx: n[0], ny: n[1], nz: n[2], coat, ao, tile})
      return index
    }

    function quad(a, b, c, d) {
      indexes.push(a, b, c, a, c, d)
    }

    // Traverse a lathe profile from the axis out and down. The rolled edge,
    // inset and vertical skirt share the same depth test as the playing surface.
    function turn(x, y, steps, profile) {
      for (let j = 1; j < profile.length; ++j) {
        const [r0, z0] = profile[j - 1]
        const [r1, z1, coat, dark0 = 1, dark1 = 1] = profile[j]
        const [nr, , nz] = unit(z0 - z1, 0, r1 - r0)
        let a, b
        for (let i = 0; i <= steps; ++i) {
          const t = TAU * i / steps
          const u = Math.cos(t)
          const v = Math.sin(t)
          const normal = [u * nr, v * nr, nz]
          const c = vertex(x + r0 * u, y + r0 * v, z0, normal, coat, dark0)
          const d = vertex(x + r1 * u, y + r1 * v, z1, normal, coat, dark1)
          if (i > 0) quad(a, b, d, c)
          a = c
          b = d
        }
      }
    }

    for (let cell = 0; cell < 7; ++cell) {
      tile = cell
      const [x, y] = cells[cell]
      const h = (raised === (cell === 0) ? 1 : -1) * relief
      for (let side = 0; side < 6; ++side) {
        const a = sixth * (side + .5)
        const nx = Math.cos(a)
        const ny = Math.sin(a)
        const corner = (r, s) => [x + nx * r - ny * r * s / Math.sqrt(3), y + ny * r + nx * r * s / Math.sqrt(3)]
        function band(r0, z0, r1, z1, coat, f0 = 1, f1 = 1) {
          const n = unit((z0 - z1) * nx, (z0 - z1) * ny, r1 - r0)
          const first = vertex(...corner(r0, -1), z0, n, coat, f0)
          quad(first, vertex(...corner(r1, -1), z1, n, coat, f1),
            vertex(...corner(r1, 1), z1, n, coat, f1), vertex(...corner(r0, 1), z0, n, coat, f0))
          return first
        }

        // Preserve the same 30-unit run and signed rise for every finish.
        const face = neutral ? plain : glaze
        const top = band(0, h, cap, h, face, 1, neutral ? 1 : .93)
        const bevel = band(cap, h, foot, 0, face, 1, neutral ? 1 : .9)
        if (cell === 0 || side === 0) probes.push({cell, side, top, bevel})
        if (neutral) {
          band(foot, 0, pitch / 2, 0, grout)
        } else {
          // A narrow inlay on the plateau and a shared raised brass curb.
          band(61, h, 62.2, h + .38, bronze, .48, .78)
          band(62.2, h + .38, 63.3, h + 1.02, gold)
          band(63.3, h + 1.02, 65, h + .84, gilt)
          band(65, h + .84, 66.1, h + .4, metal)
          band(66.1, h + .4, cap, h, black)
          band(foot, 0, 98.5, 0, black, .5, .95)
          band(98.5, 0, 99.6, 1.25, metal)
          band(99.6, 1.25, 100.5, 1.55, gold)
          band(100.5, 1.55, 101.4, 1.4, metal)
          band(101.4, 1.4, 102.8, 0, bronze)
          band(102.8, 0, 104, 0, patina, .68, .4)
        }
        // Only the three exposed edges of each peripheral cell reach the field.
        // Explicit strips leave real openings for the seven recessed faces.
        const j = (side - (cell - 1) + 6) % 6
        if (cell > 0 && (j === 0 || j === 1 || j === 5)) {
          let a0, b0
          for (let i = 0; i <= 16; ++i) {
            const [sx, sy] = corner(pitch / 2, i / 8 - 1)
            const ratio = 328 / Math.hypot(sx, sy)
            const mat = neutral ? grout : enamel
            const inner = vertex(sx, sy, 0, up, mat, neutral ? 1 : .8)
            const outer = vertex(sx * ratio, sy * ratio, 0, up, mat)
            if (i > 0) quad(a0, b0, outer, inner)
            a0 = inner
            b0 = outer
          }
        }
      }
    }

    const rim = neutral ? [
      [326, -.4], [332, 1, grout], [348, 1, bezel], [355, 2, grout],
      [376, 2, bezel], [384, 0, bezel], [390, -4, bezel],
      [390, -37, grout], [385, -42, bezel]
    ] : [
      [326, -.5], [328, 2, bronze], [330, 3.4, gold], [332, 3.6, gilt],
      [333.7, 2, metal], [335, .8, black], [336.5, .7, bronze, .52, .76],
      [339.3, 4.8, metal], [342, 5.7, gold], [344, 5.3, gilt],
      [347, 2.2, metal], [349, 1.2, patina], [351, 1.2, bronze, .72, 1],
      [369, 1.2, enamel, .95, .95], [370, 2, bronze], [372, 4, gilt],
      [373, 4.25, gold], [375, 3.5, black], [377, 6, metal],
      [380, 7.5, gold], [383, 7.5, gilt], [386, 6.3, metal],
      [389, 3, bronze], [390, 0, metal], [390, -4, metal, .87, .68],
      [389, -6, patina], [389, -26, teal, .53, .95],
      [390, -28, gilt], [390, -31, metal], [389, -34, bronze],
      [389, -39, black], [386, -43, metal]
    ]
    turn(0, 0, 192, rim)

    if (!neutral) {
      for (let i = 0; i < 6; ++i) {
        const a = i * sixth
        const x = Math.cos(a)
        const y = Math.sin(a)
        turn(286 * x, 286 * y, 24, [
          [0, 7.5], [3, 7.3, jade], [5.6, 6.3, jade], [7.4, 3.8, teal],
          [8.2, 3.6, black], [9.6, 4.4, gold], [11.6, 3.8, metal], [13.2, 0, bronze]
        ])
        for (const t of [a, a + PI / 6]) {
          turn(360 * Math.cos(t), 360 * Math.sin(t), 12, [
            [0, 5.8], [2.5, 5.5, gold], [4, 4, gilt], [4.8, 1.15, bronze]
          ])
        }
      }
    }
    const flightBase = vertices.length
    const flightStart = indexes.length
    const edge = cue && opposite ? -1 : 1
    if (cue) stairs(raised, edge, vertex, quad)
    const flight = {indexes: Uint32Array.from(indexes.slice(flightStart), i => i - flightBase)}
    const mesh = {vertices, indexes: Uint32Array.from(indexes), probes, flight, flightBase, edge}
    geometry.set(cacheKey, mesh)
    return mesh
  }

  // Coordinates run from the higher landing to the lower one. Reversing height
  // rotates the whole flight in its plane. Treads, nosings and risers have depth.
  function stairs(raised, edge, vertex, quad) {
    const sign = (raised ? 1 : -1) * edge
    const ys = [54, 77, 88, 99, 117, 128, 139, 154]
    const zs = [31, 23, 13, 4, -2, -13, -23, -28]
    function point(x, y, z, n, finish, occlusion) {
      return vertex(sign * x, edge * (raised ? y : pitch - y), z,
        [sign * n[0], sign * n[1], n[2]], finish, occlusion)
    }
    function strip(x0, x1, y0, z0, y1, z1, coat, top = 1, bottom = 1) {
      const n = unit(0, z0 - z1, y1 - y0)
      quad(point(x0, y0, z0, n, coat, top), point(x1, y0, z0, n, coat, top),
        point(x1, y1, z1, n, coat, bottom), point(x0, y1, z1, n, coat, bottom))
    }
    for (let i = 0; i < 7; ++i) {
      const z = zs[i]
      const a = ys[i]
      const b = ys[i + 1]
      const w = 15.5 + i * 1.9
      strip(-w, w, a, z + .25, a + 1.5, z, i ? bronze : gold, i ? .43 : 1, .85)
      strip(-w, w, a + 1.5, z, b - 2.8, z, teal, .61, 1)
      strip(-w + 4, w - 4, b - 4, z + .1, b - 3.2, z + .1, black)
      strip(-w, w, b - 2.8, z, b - 1.6, z + 1.1, gold)
      strip(-w, w, b - 1.6, z + 1.1, b, z + .7, gilt)
      strip(-w, w, b, z + .7, b, zs[i + 1], bronze, 1, .51)
      strip(-w, -w + 2.7, a, z + .65, b, z + .65, metal)
      strip(w - 2.7, w, a, z + .65, b, z + .65, metal)
      for (const side of [-1, 1]) {
        const x = side * w
        const n = [side, 0, 0]
        const v = (y, z) => point(x, y, z, n, bronze, .8)
        const p = [v(a, z + .65), v(a, z - 16), v(b, z - 16), v(b, z + .65)]
        quad(...(side < 0 ? p.reverse() : p))
      }
    }
    strip(-15.5, 15.5, 54, 28, 54, 31.25, metal)
  }

  // Project the relief into the camera frame. The third row is depth, with
  // larger values closer to the camera. Its transpose takes lights back to world.
  function prepare(mesh, width, angle, tilt, material, light) {
    const {c, s, ct, st} = camera(angle, tilt)
    const view = [s * st, c * st, ct]
    const ky = ct * key[1] + st * key[2]
    const lamp = light === 'screen' ? [c * key[0] + s * ky, -s * key[0] + c * ky, ct * key[2] - st * key[1]] : key
    const [lx, ly, lz] = lamp
    const [vx, vy, vz] = view
    const [hx, hy, hz] = unit(lx + vx, ly + vy, lz + vz)
    const k = width / 800
    const coats = finishes(material)
    const data = mesh.projected ??= new Float64Array(mesh.vertices.length * 9)
    const vertices = mesh.vertices
    for (let j = 0, i = 0; j < vertices.length; ++j, i += 9) {
      const p = vertices[j]
      const ys = s * p.x + c * p.y
      data[i] = width / 2 + k * (c * p.x - s * p.y)
      data[i + 1] = width / 2 + k * (ct * ys - st * p.z)
      data[i + 2] = st * ys + ct * p.z
      const diffuse = clamp(lx * p.nx + ly * p.ny + lz * p.nz)
      const half = clamp(hx * p.nx + hy * p.ny + hz * p.nz)
      const grazing = 1 - clamp(vx * p.nx + vy * p.ny + vz * p.nz)
      const rim = grazing * grazing * grazing
      const m = p.coat
      const family = m[3]
      const ice = family === 3 && coats[p.tile] === 'ice'
      let value = .35 + diffuse * .8
      let flash = 0
      if (family === 1) {
        const broad = half ** 8
        const bright = broad ** 5
        value = .33 + diffuse * .62 + .29 * broad
        flash = 87 * bright + 143 * bright ** 4 + 37 * rim
      } else if (family === 2 || family === 4 || ice) {
        value = .47 + diffuse * .72
        flash = 51 * half ** 16 + 124 * half ** 71 + 52 * rim
      } else if (family === 3) {
        value = .44 + diffuse * .78
        flash = 21 * half ** 18 + 12 * rim
      }
      if (family < 3) {
        data[i + 3] = (m[0] * value + flash) * p.ao
        data[i + 4] = (m[1] * value + flash) * p.ao
        data[i + 5] = (m[2] * value + flash * (family === 1 ? .82 : 1)) * p.ao
      } else {
        data[i + 3] = value * p.ao
        data[i + 4] = flash * p.ao
        data[i + 5] = ice ? 28 * rim : 0
        if (family === 4) {
          data[i + 6] = (p.x + 400) * texScale
          data[i + 7] = (p.y + 400) * texScale
          data[i + 8] = 1
        } else {
          data[i + 6] = (p.x - cells[p.tile][0]) * texScale + tileWidth / 2
          data[i + 7] = (p.y - cells[p.tile][1]) * texScale + tileHeight / 2
          data[i + 8] = p.tile + (p.nz < .9999 ? 9 : 2)
        }
      }
    }
    const slopes = new Float32Array(256)
    const smooth = new Float32Array(256)
    for (let packed = 0; packed < 256; ++packed) {
      const dx = ((packed & 15) - 8) * .117
      const dy = ((packed >> 4) - 8) * .117
      const nz = 1 / Math.sqrt(1 + dx * dx + dy * dy)
      const cosine = clamp((dx * lx + dy * ly + lz) * nz)
      const gloss = clamp((dx * hx + dy * hy + hz) * nz)
      slopes[packed] = .72 * (cosine - lz) + .18 * (gloss ** 19 - hz ** 19)
    }
    return {lamp, view, data, slopes, smooth}
  }

  // Pixel centers are at half-integers. The upper and left ends of spans are
  // inclusive, so adjacent triangles neither double a sample nor leave a hole.
  // At a half-pixel boundary the same rotated edge can land a few floating
  // point steps either side of a sample. Resolve near ties consistently in
  // internal pixels. Keep the interpolated attributes at the original center.
  const spanBias = 1e-9
  function raster(mesh, projection, target, textures) {
    const {width: w, depth, rgba} = target
    const v = projection.data
    const faces = mesh.indexes
    for (let f = 0; f < faces.length; f += 3) {
      let a = faces[f] * 9
      let b = faces[f + 1] * 9
      let c = faces[f + 2] * 9
      if ((v[b] - v[a]) * (v[c + 1] - v[a + 1]) <= (v[c] - v[a]) * (v[b + 1] - v[a + 1]) + 1e-9) continue
      let tmp
      if (v[a + 1] > v[b + 1]) { tmp = b; b = a; a = tmp }
      if (v[b + 1] > v[c + 1]) { tmp = c; c = b; b = tmp }
      if (v[a + 1] > v[b + 1]) { tmp = b; b = a; a = tmp }
      const x0 = v[a], y0 = v[a + 1]
      const x1 = v[b], y1 = v[b + 1]
      const x2 = v[c], y2 = v[c + 1]
      const start = Math.max(0, Math.ceil(y0 - .5 - spanBias))
      const stop = Math.min(w, Math.ceil(y2 - .5 - spanBias))
      if (start >= stop) continue
      const ab = y0 === y1 ? 0 : (x1 - x0) / (y1 - y0)
      const bc = y1 === y2 ? 0 : (x2 - x1) / (y2 - y1)
      const ac = (x2 - x0) / (y2 - y0)
      const inv = 1 / ((x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0))
      const ux = (y2 - y0) * inv, vx = (y0 - y1) * inv
      const uy = (x0 - x2) * inv, vy = (x1 - x0) * inv
      const z0 = v[a + 2], zu = v[b + 2] - z0, zv = v[c + 2] - z0, dz = ux * zu + vx * zv
      const r0 = v[a + 3], ru = v[b + 3] - r0, rv = v[c + 3] - r0, dr = ux * ru + vx * rv
      const g0 = v[a + 4], gu = v[b + 4] - g0, gv = v[c + 4] - g0, dg = ux * gu + vx * gv
      const b0 = v[a + 5], bu = v[b + 5] - b0, bv = v[c + 5] - b0, db = ux * bu + vx * bv
      const u0 = v[a + 6], uu = v[b + 6] - u0, uv = v[c + 6] - u0, du = ux * uu + vx * uv
      const v0 = v[a + 7], vu = v[b + 7] - v0, vv = v[c + 7] - v0, dv = ux * vu + vx * vv
      const slot = v[a + 8]
      const atlas = textures[slot]
      const stride = slot === 1 ? atlasSize : tileWidth
      const bumps = slot > 1 && slot < 9 ? projection.slopes : projection.smooth
      for (let row = start; row < stop; ++row) {
        const y = row + .5
        const p = x0 + (y - y0) * ac
        const q = y < y1 ? x0 + (y - y0) * ab : x1 + (y - y1) * bc
        const left = Math.max(0, Math.ceil(Math.min(p, q) - .5 - spanBias))
        const right = Math.min(w, Math.ceil(Math.max(p, q) - .5 - spanBias))
        if (left >= right) continue
        const u = (left + .5 - x0) * ux + (y - y0) * uy
        const t = (left + .5 - x0) * vx + (y - y0) * vy
        let z = z0 + u * zu + t * zv
        let r = r0 + u * ru + t * rv
        let g = g0 + u * gu + t * gv
        let blue = b0 + u * bu + t * bv
        let offset = row * w + left
        if (atlas) {
          // Resolve exact texel boundaries to the same side when a half-turn
          // reverses the span. The offset is in texels, below a millionth.
          let tx = u0 + u * uu + t * uv + 1e-7
          let ty = v0 + u * vu + t * vv + 1e-7
          for (let x = left; x < right; ++x, ++offset) {
            if (z > depth[offset]) {
              const tex = (((ty | 0) * stride) + (tx | 0)) * 4
              const k = offset * 4
              depth[offset] = z
              const value = r + bumps[atlas[tex + 3]]
              rgba[k] = value * atlas[tex] + g
              rgba[k + 1] = value * atlas[tex + 1] + g
              rgba[k + 2] = value * atlas[tex + 2] + g + blue
              rgba[k + 3] = 255
            }
            tx += du
            ty += dv
            z += dz
            r += dr
            g += dg
            blue += db
          }
        } else {
          for (let x = left; x < right; ++x, ++offset) {
            if (z > depth[offset]) {
              const k = offset * 4
              depth[offset] = z
              rgba[k] = r
              rgba[k + 1] = g
              rgba[k + 2] = blue
              rgba[k + 3] = 255
            }
            z += dz
            r += dr
            g += dg
            blue += db
          }
        }
      }
    }
  }

  // The stair flight casts onto the treads and the board. Shear into a small
  // light-space depth map centered on the shared edge. Receiver positions are
  // reconstructed from the visible depth, even on a sloping or recessed tile.
  const shadowWidth = 320
  const shadowScale = shadowWidth / 208
  let shadow
  function flightShadow(mesh, projection, frame, cameraPose) {
    const {lamp} = projection
    const lx = lamp[0] / lamp[2], ly = lamp[1] / lamp[2]
    const w = shadowWidth
    const center = mesh.edge * pitch / 2
    const count = mesh.vertices.length - mesh.flightBase
    if (!shadow || shadow.data.length !== count * 9) {
      shadow = {
        width: w, data: new Float64Array(count * 9),
        depth: new Float32Array(w * w), rgba: new Uint8ClampedArray(w * w * 4)
      }
    }
    if (shadow.mesh !== mesh || shadow.lx !== lx || shadow.ly !== ly) {
      shadow.mesh = mesh
      shadow.lx = lx
      shadow.ly = ly
      const data = shadow.data
      for (let j = 0; j < count; ++j) {
        const p = mesh.vertices[mesh.flightBase + j]
        data[j * 9] = w / 2 + shadowScale * (p.x - lx * p.z)
        data[j * 9 + 1] = w / 2 + shadowScale * (p.y - ly * p.z - center)
        data[j * 9 + 2] = p.z
      }
      shadow.depth.fill(-Infinity)
      raster(mesh.flight, shadow, shadow, [null])
    }
    const {c, s, ct, st} = cameraPose
    const {depth, rgba, width} = frame
    const zMap = shadow.depth
    const k = width / 800
    const ox = width / 2 - k * s * center
    const oy = width / 2 + k * ct * c * center
    const radius = k * 132
    const left = Math.max(0, Math.floor(ox - radius))
    const right = Math.min(width, Math.ceil(ox + radius))
    const first = Math.max(0, Math.floor(oy - radius))
    const last = Math.min(width, Math.ceil(oy + radius))
    for (let y = first; y < last; ++y) {
      const sy = (y + .5 - width / 2) / k
      let i = y * width + left
      for (let x = left; x < right; ++x, ++i) {
        const sx = (x + .5 - width / 2) / k
        const vy = ct * sy + st * depth[i]
        const z = ct * depth[i] - st * sy
        const u = w / 2 + shadowScale * (c * sx + s * vy - lx * z)
        const v = w / 2 + shadowScale * (c * vy - s * sx - ly * z - center)
        if (u < 2 || v < 2 || u >= w - 2 || v >= w - 2) continue
        const idx = (u | 0) + w * (v | 0)
        const near = z + 1.45
        const a = zMap[idx - 1] > near
        const b = zMap[idx + 1] > near
        const d = zMap[idx - w] > near
        const e = zMap[idx + w] > near
        const amount = (a + b + d + e + 2 * (zMap[idx] > near)) / 6
        if (amount > 0) {
          rgba[i * 4] *= 1 - .43 * amount
          rgba[i * 4 + 1] *= 1 - .38 * amount
          rgba[i * 4 + 2] *= 1 - .29 * amount
        }
      }
    }
  }

  let frame
  function dial(ctx, {
    size = 800, angle = 0, tilt = 0, raised = true,
    material = 'neutral', light = 'map', cue = false, cueOpposite = false, seed = 3, inspect = false
  } = {}) {
    size = Math.max(1, Math.round(size))
    const neutral = material === 'neutral'
    const mesh = sculpt(!!raised, neutral, !!cue, !!cueOpposite)
    const textures = [null]
    if (!neutral) {
      const tiles = finishes(material).map((kind, cell) => pigment(kind, seed, cell))
      textures.push(pigment('field', seed, -1), ...tiles, ...tiles)
    }
    const w = size <= 576 ? Math.min(768, size * 2) : Math.max(size, Math.min(1800, size * 2))
    if (!frame || frame.width !== w) {
      const image = ctx.createImageData(w, w)
      const scratch = w === size ? null : surface(w, w)
      frame = {width: w, image, depth: new Float32Array(w * w), rgba: image.data, scratch}
    }
    frame.depth.fill(-Infinity)
    frame.rgba.fill(0)
    const projection = prepare(mesh, w, angle, tilt, material, light)
    raster(mesh, projection, frame, textures)
    if (cue) flightShadow(mesh, projection, frame, camera(angle, tilt))
    if (w === size) {
      ctx.putImageData(frame.image, 0, 0)
    } else {
      frame.scratch ??= surface(w, w)
      frame.scratch.getContext('2d').putImageData(frame.image, 0, 0)
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, size, size)
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = 'high'
      ctx.drawImage(frame.scratch, 0, 0, size, size)
      ctx.restore()
    }
    if (inspect) {
      const {lamp, view, data} = projection
      // The first vertex of a cap is its center. Average all four corners
      // of a bevel to sample its interior at apothem 82 and half the rise.
      const sample = (index, count = 1) => {
        const p = mesh.vertices[index]
        const n = [p.nx, p.ny, p.nz]
        let x = 0, y = 0, z = 0
        for (let i = index; i < index + count; ++i) {
          x += data[9 * i]
          y += data[9 * i + 1]
          z += mesh.vertices[i].z
        }
        return {normal: n, xy: [x * size / (w * count), y * size / (w * count)],
          z: z / count, dot: n[0] * lamp[0] + n[1] * lamp[1] + n[2] * lamp[2]}
      }
      return {light: [...lamp], view, faces: mesh.indexes.length / 3,
        samples: mesh.probes.map(({cell, side, top, bevel}) => ({cell, side, top: sample(top), bevel: sample(bevel, 4)}))}
    }
  }

  return {dial, locate}
})()

export function render(ctx, options) {
  return raisedDialArt.dial(ctx, options)
}

export function dialCells(options = {}) {
  return raisedDialArt.locate(options)
}
