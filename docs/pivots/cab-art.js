// Low-poly orchard and two cabs. All geometry is authored here in millimetres.
const CabArt = (() => {
  const { pixel, light } = Lens
  const tau = 2 * Math.PI
  const cache = new Map()

  function build(cab) {
    const points = [], faces = []
    let local = null, seed = 82634
    const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
    const point = p => points.push(local ? Pivot.point(local, p) : p) - 1
    function polygon(vertices, color) {
      const ids = vertices.map(point)
      for (let i = 2; i < ids.length; i++) faces.push([ids[0], ids[i - 1], ids[i], pixel(color)])
    }
    const quad = (a, b, c, d, color) => polygon([a, b, c, d], color)
    function block(x, y, z, w, h, d, color) {
      const X = x + w, Y = y + h, Z = z + d
      const ids = [
        [x, y, z], [X, y, z], [X, y, Z], [x, y, Z],
        [x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z],
      ].map(point)
      function side(a, b, c, d, shade) {
        const ink = pixel(light(color, shade))
        faces.push([ids[a], ids[b], ids[c], ink], [ids[a], ids[c], ids[d], ink])
      }
      side(0, 1, 2, 3, 0.56)
      side(4, 5, 6, 7, 1.19)
      side(0, 3, 7, 4, 0.84)
      side(1, 2, 6, 5, 1.09)
      side(0, 1, 5, 4, 1.04)
      side(2, 3, 7, 6, 0.94)
    }
    // Axis 0, 1 and 2 give discs normal to X, Y and Z respectively.
    function disc(p, r, color, axis = 1, count = 12, squeeze = 1) {
      const v = []
      for (let j = 0; j < count; j++) {
        const q = [...p], angle = j * tau / count
        q[(axis + 1) % 3] += Math.cos(angle) * r
        q[(axis + 2) % 3] += Math.sin(angle) * r * squeeze
        v.push(q)
      }
      polygon(v, color)
    }
    function stump(x, y, z, r, r2, height, color, count = 9) {
      const at = (a, dy, radius) => [x + Math.cos(a) * radius, y + dy, z + Math.sin(a) * radius]
      for (let j = 0; j < count; j++) {
        const a = j * tau / count, b = (j + 1) * tau / count
        const shade = 0.91 + 0.26 * Math.cos(a + 0.6)
        quad(at(a, 0, r), at(b, 0, r), at(b, height, r2), at(a, height, r2), light(color, shade))
      }
      if (r2) disc([x, y + height, z], r2, light(color, 1.16), 1, count)
    }

    // Broken ridgelines on three depth layers.
    for (const [r, level, base] of [[101000, 12900, 0xb99b92], [84500, 7500, 0x828c89], [67600, 2800, 0x5d796a]]) {
      let last, ridge
      for (let j = 0; j <= 144; j++) {
        const a = j * tau / 144
        const y = level * (0.92 + 0.36 * Math.sin(7 * a) + 0.25 * Math.sin(12 * a) + rand() * 0.3)
        const v = [Math.sin(a) * r, y, -Math.cos(a) * r]
        const b = [v[0] * 0.77, -1800, v[2] * 0.77]
        if (j) {
          const shade = (last[1] - y) / level
          polygon([last, v, ridge], light(base, 0.99 + 0.16 * shade))
          polygon([ridge, b, v], light(base, 0.95 + 0.07 * shade))
        }
        last = v
        ridge = b
      }
    }

    // The headland crosses the road. Ploughed rows stop at the edge.
    block(-59000, -900, -59000, 118000, 899, 118000, 0xb49053)
    const crop = [0xeab457, 0xd99c42, 0xb2ad57, 0xfac663, 0xb88442, 0xce9e48]
    for (let i = 0; i < 37; i++) {
      const x = 2660 + i * 1410
      const color = crop[Math.floor(i / 4) % crop.length]
      for (const side of [-1, 1]) {
        const u = x * side
        block(u - 652, 0, -44800, 1304, 83 + rand() * 32, 80200, light(color, 0.76))
        block(u - 557, 78, -44800, 1114, 80 + rand() * 32, 80200, color)
        for (let k = 0; k < 12; k++) {
          block(u - 510 + rand() * 710, 200, rand() * 48000 - 32000, 130, 16, 240 + rand() * 720, 0xffdc79)
        }
      }
    }
    for (const x of [-850, 860]) {
      block(x - 190, 1, -50000, 380, 2, 81000, 0x94653f)
      block(x + 120, 4, -50000, 50, 2, 81000, 0xc38b54)
    }

    function cypress(x, z, h, color) {
      disc([x - h * 0.28, 220, z + 440], h * 0.102, 0x947141, 1, 9, 3.7)
      stump(x, 0, z, 170, 160, h * 0.42, 0x714633, 6)
      stump(x, h * 0.17, z, 80, h * 0.115, h * 0.23, light(color, 0.67), 7)
      stump(x, h * 0.4, z, h * 0.115, 50, h * 0.6, color, 7)
    }
    for (let k = 0; k < 64; k++) {
      const angle = rand() * tau
      cypress(Math.sin(angle) * 49000, Math.cos(angle) * 49000, 3300 + rand() * 5600, 0x456858)
    }

    function citrus(x, z, r) {
      disc([x - 800, 226, z + 230], r * 0.86, 0x8a7137, 1, 10, 1.54)
      stump(x, 0, z, r * 0.115, r * 0.079, r * 1.4, 0x825139, 6)
      const top = r * 1.65
      for (let k = 0; k < 4; k++) {
        const a = k * 2.09
        const dx = k === 3 ? 0 : Math.cos(a) * r * 0.48
        const dz = k === 3 ? 0 : Math.sin(a) * r * 0.48
        const y = top + r * (k === 3 ? 0.43 : -rand() * 0.2)
        const green = k === 3 ? 0x8da644 : k === 2 ? 0x618840 : 0x557944
        stump(x + dx, y - r * 0.49, z + dz, r * 0.24, r * 0.69, r * 0.46, light(green, 0.58), 6)
        stump(x + dx, y - r * 0.03, z + dz, r * 0.69, r * 0.37, r * 0.49, green, 6)
        // Attach fruit to an actual face on this lobe, including on a close pass.
        for (let j = 0; j < 4; j++) {
          const t = 0.03 + rand() * 0.53
          const angle = (Math.floor(rand() * 6) + 0.5) * tau / 6
          const extent = Math.cos(tau / 12) * r * (0.69 - 0.32 * t) + 25
          const u = x + dx + Math.cos(angle) * extent, v = z + dz + Math.sin(angle) * extent
          const sy = y + r * (-0.03 + 0.49 * t)
          stump(u, sy - 75, v, 52, 91, 84, 0xe77725, 5)
          stump(u, sy + 9, v, 91, 58, 66, 0xffae25, 5)
        }
      }
    }
    for (let i = 0; i < 13; i++) {
      citrus(-5800, 13700 - i * 4130, 1300 + rand() * 720)
      if (i < 2 || i > 6) citrus(8700, 15300 - i * 4710, 1150 + rand() * 670)
    }
    citrus(9100, -6450, 1320)
    citrus(8960, 5780, 1510)
    // A few rows of cut straw on the near headland.
    for (const z of [-8100, -7300, 2810, 3610]) {
      block(12300, 202, z, 1600, 660, 784, 0xd78536)
      for (let v = z + 126; v < z + 750; v += 508) {
        block(12280, 207, v, 1640, 683, 53, 0x875338)
      }
    }
    for (const x of [-2120, 2120]) {
      for (let i = 0; i < 23; i++) {
        const z = 19000 - 3010 * i
        block(x, 0, z, 140, 1160, 140, 0x966345)
        block(x - 12, 1080, z - 12, 164, 90, 164, 0xffdf9c)
        block(x - 14, 750, z - 15, 168, 185, 170, 0xca5537)
        block(x + 35, 450, z - 3010, 72, 115, 3010, 0x8b603b)
        block(x + 35, 880, z - 3010, 72, 94, 3010, 0xde9e55)
      }
    }

    // Plaster packing house, a slate roof, a silo and a small door in the gable.
    block(-4900, 0, -34800, 13100, 5410, 7000, 0xb55234)
    for (let x = -4750; x < 8100; x += 430) block(x, 0, -27800, 56, 5400, 70, 0x8d402d)
    block(-800, 0, -27720, 4900, 4100, 240, 0xf3dfab)
    block(-500, 0, -27470, 4300, 3800, 70, 0x2e4b49)
    block(1640, 0, -27370, 70, 3800, 70, 0xf3dfab)
    block(-5030, 5100, -34920, 13420, 360, 7440, 0xffdf97)
    const gable = [[-5420, 5380, -27440], [1650, 8590, -27440], [8740, 5380, -27440]]
    polygon(gable, 0x9f492f)
    for (let i = 0; i < 2; i++) {
      const a = gable[i], b = gable[i + 1]
      quad([a[0], a[1], -26700], [b[0], b[1], -26700], [b[0], b[1], -35400], [a[0], a[1], -35400], i ? 0x234b50 : 0x193a48)
    }
    disc([1650, 6410, -27420], 618, 0xf7db91, 2)
    disc([1650, 6410, -27390], 435, 0x214747, 2)
    stump(10000, 0, -33200, 2510, 2510, 9100, 0xb3b79d, 12)
    for (let i = 0; i < 8; i++) stump(10000, 1100 * i, -33200, 2540, 2540, 82, 0x637d71, 12)
    stump(10000, 9110, -33200, 2670, 220, 1680, 0x9a4a33, 12)
    for (const x of [-9800, -8400, 12900, 14780]) cypress(x, -28360, 7800 + rand() * 3200, 0x326355)

    // A wind pump east of both cabs. The sails are rigid tapering polygons.
    const mx = 33800, mz = 9820
    stump(mx, 0, mz, 2760, 1840, 8150, 0xf6d597, 12)
    stump(mx, 0, mz, 2780, 2670, 1220, 0xb15c39, 12)
    stump(mx, 8040, mz, 2450, 80, 2630, 0xa7482f, 12)
    stump(mx, 7290, mz, 2120, 2120, 470, 0x345559, 12)
    block(mx - 2450, 3070, mz - 335, 270, 1260, 670, 0x29484a)
    block(mx - 2820, 0, mz - 541, 245, 2090, 1082, 0x633625)
    const plane = mx - 2850
    for (let i = 0; i < 4; i++) {
      const a = i * tau / 4 + 0.51
      const vane = (d, s, x) => [plane + x, 7620 + Math.cos(a) * d - Math.sin(a) * s, mz + Math.sin(a) * d + Math.cos(a) * s]
      quad(vane(1100, 0, 0), vane(1100, -510, 0), vane(5990, -1270, 0), vane(5990, 0, 0), 0xffefc1)
      quad(vane(0, -135, -40), vane(0, 135, -40), vane(6280, 97, -40), vane(6280, -97, -40), 0x743e2d)
      for (let d = 1800; d < 6100; d += 925) {
        quad(vane(d, 0, -25), vane(d, -345 - 0.15 * d, -25), vane(d + 54, -345 - 0.15 * d, -25), vane(d + 54, 0, -25), 0xb88351)
      }
    }
    disc([plane - 96, 7620, mz], 411, 0x633326, 0)
    disc([plane - 138, 7620, mz], 242, 0xd89a51, 0)
    for (const z of [-14500, -12000, -11090, 14800, 17500, 18800]) cypress(18800, z, 6600 + rand() * 2700, 0x39664e)
    for (let i = 0; i < 32; i++) {
      const z = 24500 - i * 1690
      block(14330, 170, z, 130, 1290, 130, 0x834636)
      block(14210, 1100, z, 137, 130, 1710, 0xe1a95b)
    }

    // The cab is rigid in the neutral seat frame. The sight bolt never follows the eye.
    local = Pivot.origin(cab)
    const dark = 0x102d35, steel = 0x31565b, brass = 0xdba055, cream = 0xffedbf
    const paint = cab === 'A' ? 0xea8721 : 0x337f83
    for (const x of [-800, 728]) {
      for (const z of [-810, 590]) {
        block(x, -940, z, 72, 1490, 79, dark)
        block(x + 7, -930, z + 74, 59, 1440, 14, steel)
        block(x + 12, -936, z + 91, 10, 1480, 5, brass)
      }
      block(x, 420, -830, 84, 139, 1490, dark)
      block(x + 1, 405, -830, 82, 20, 1490, paint)
      block(x, -897, -850, 78, 594, 1520, dark)
      block(x - 14, -352, -833, 113, 102, 1490, steel)
      block(x - 18, -288, -830, 111, 19, 1480, paint)
    }
    block(-810, 394, -823, 1620, 140, 98, dark)
    block(-809, 383, -838, 1620, 26, 109, paint)
    block(-810, 518, -830, 1620, 60, 1500, steel)
    block(-810, -844, -849, 1620, 568, 146, dark)
    block(-810, -328, -768, 1620, 57, 75, steel)
    block(-810, -304, -768, 1620, 12, 82, paint)
    // Front bonnet and side work light.
    block(-381, -733, -2330, 762, 375, 1530, paint)
    block(-346, -362, -2240, 692, 18, 1360, 0x27454b)
    for (let i = 0; i < 12; i++) block(-323, -343, -2190 + i * 94, 646, 10, 38, 0x61726a)
    stump(745, -674, -1680, 80, 80, 1176, dark)
    for (const y of [-173, 160, 420]) stump(745, y, -1680, 87, 87, 32, steel)
    stump(745, 501, -1680, 110, 80, 66, steel)
    for (let z = -680; z < 560; z += 166) {
      disc([709, -278, z], 6.5, cream, 0, 6)
      disc([722, 443, z], 8, 0x547477, 0, 6)
    }
    // A tall sight rod, etched every two centimetres, with a fixed hexagonal boss.
    block(728, -290, -79, 21, 716, 38, dark)
    block(727, -287, -74, 3, 694, 28, brass)
    for (let i = -12; i <= 19; i++) {
      block(723, i * 20 - 21, -74, 3, i % 5 ? 2 : 4, i % 5 ? 9 : 23, dark)
    }
    disc([722, -20, -60], 22, dark, 0, 6)
    disc([721, -20, -60], 16, 0xffd76a, 0, 6)
    disc(Pivot.bolt, 10, 0x773d28, 0, 6)
    block(588, -457, 228, 137, 29, 35, brass)
    block(588, -475, 426, 137, 29, 35, brass)
    block(580, -468, 222, 33, 36, 242, dark)
    // Dash, amber indicator and a steering wheel with three cast spokes.
    block(-399, -616, -667, 798, 435, 154, steel)
    block(-384, -558, -514, 768, 387, 33, dark)
    block(-384, -180, -667, 768, 16, 190, paint)
    for (let x = -351; x < 352; x += 702) {
      disc([x, -205, -478], 8, brass, 2, 6)
      for (let k = 0; k < 3; k++) disc([x, -240 - k * 31, -478], 9, [0xa8451d, 0xf9cd52, 0x83e5b1][k], 2, 8)
    }
    for (const x of [-242, 0, 242]) {
      const y = -251, z = -473
      disc([x, y, z], 71, brass, 2, 28)
      disc([x, y, z + 4], 63, 0x182e35, 2, 28)
      for (let j = 0; j < 19; j++) {
        const a = 2.6 + j * 0.227
        disc([x + 49 * Math.cos(a), y - 49 * Math.sin(a), z + 6], j % 3 ? 2.6 : 4.3, cream, 2, 6)
      }
      const dx = (x === 0 ? 1 : -1) * 27
      polygon([[x - 7, y, z + 8], [x + 7, y, z + 8], [x + dx, y + 36, z + 8]], 0xfa632c)
      disc([x, y, z + 10], 7, brass, 2)
    }
    function rim(a, r) {
      return [r * Math.cos(a), -270 + r * Math.sin(a), -390 - 0.26 * r * Math.sin(a)]
    }
    for (let j = 0; j < 52; j++) {
      const a = tau * j / 52, b = tau * (j + 1) / 52
      quad(rim(a, 176), rim(a, 151), rim(b, 151), rim(b, 176), j === 12 || j === 13 ? 0xf39f31 : 0x102830)
      quad(rim(a, 180), rim(a, 176), rim(b, 176), rim(b, 180), steel)
    }
    for (let j = 0; j < 3; j++) {
      const a = 0.48 + tau * j / 3
      quad(rim(a - 0.1, 153), rim(a + 0.1, 153), rim(a + 0.4, 16), rim(a - 0.4, 16), steel)
    }
    disc([0, -270, -364], 46, 0x182e30, 2, 20)
    disc([0, -270, -362], 24, brass, 2, 8)
    return { points, faces }
  }

  function draw(ctx, cab, rig, guides) {
    if (!cache.has(cab)) cache.set(cab, build(cab))
    Lens.draw(ctx, cache.get(cab), rig.eye)
    if (!guides) return
    const mark = Pivot.project(rig.expected, rig.mark)
    if (!mark) return
    ctx.save()
    ctx.translate(...mark)
    ctx.beginPath()
    ctx.arc(0, 0, 19, 0, tau)
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2)
      ctx.moveTo(0, 13)
      ctx.lineTo(0, 26)
    }
    ctx.lineWidth = 5
    ctx.strokeStyle = '#0a2c36'
    ctx.stroke()
    ctx.lineWidth = 2.4
    ctx.strokeStyle = '#8dffed'
    ctx.stroke()
    ctx.restore()
  }
  return { draw }
})()
