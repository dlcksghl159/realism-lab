/** Relief for an invented archipelago. Baked once, below the live targets. */
export function rng(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}
function noise(seed) {
  const rand = rng(seed)
  const size = 256
  const grid = Float32Array.from({ length: size * size }, () => rand() * 2 - 1)
  return (x, y) => {
    const a = Math.floor(x),
      b = Math.floor(y)
    const u = x - a,
      v = y - b,
      s = u * u * (3 - 2 * u),
      t = v * v * (3 - 2 * v)
    const x0 = a & 255,
      x1 = (a + 1) & 255,
      y0 = (b & 255) << 8,
      y1 = ((b + 1) & 255) << 8
    return (
      (1 - t) * ((1 - s) * grid[y0 + x0] + s * grid[y0 + x1]) +
      t * ((1 - s) * grid[y1 + x0] + s * grid[y1 + x1])
    )
  }
}
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))
function smooth(x) {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
function terrain(seed) {
  const n = noise(seed)
  // Bends and eroded spurs. Distinct forms for the main island and outlying capes.
  const ridges = [
    [24, 7, 83, 60, 0.92, 0.4],
    [83, 128, 75, 34, 0.7, 0.92],
    [129, 171, 61, 51, 1, 0.4],
    [80, 225, 78, 32, 0.85, -0.35],
    [192, 210, 27, 76, 0.66, 0.13],
    [309, 60, 55, 55, 0.91, -0.7],
    [236, 91, 82, 16, 0.65, -0.43],
    [336, 196, 97, 32, 0.9, -0.94],
    [333, 262, 77, 48, 0.77, 0.2],
    [125, 37, 51, 13, 0.46, -0.15],
    [202, 16, 35, 15, 0.44, 0.83],
    [-40, 180, 45, 100, 0.6, -1.1],
  ].map(([x, y, w, h, k, t]) => [
    x,
    y,
    Math.cos(t) / w,
    Math.sin(t) / w,
    -Math.sin(t) / h,
    Math.cos(t) / h,
    k,
  ])
  return (x, y) => {
    const X = x + 24 * n(x / 51, y / 59) + 6 * n(y / 16 + 30, x / 16) + 1.3 * n(x / 4, y / 4)
    const Y = y + 14 * n(-x / 46, y / 49 + 37) + 4 * n(x / 13, y / 13) + 1.5 * n(y / 3, x / 3)
    let h = -0.62
    for (let i = 0; i < ridges.length; i++) {
      const r = ridges[i],
        dx = X - r[0],
        dy = Y - r[1]
      const a = dx * r[2] + dy * r[3],
        b = dx * r[4] + dy * r[5]
      h = Math.max(h, (1 - a * a - b * b) * r[6] - 0.22)
    }
    const u = x + 0.15 * (X - x),
      v = y + 0.23 * (Y - y)
    const warp = 6 * n(X / 20, Y / 20) + 2 * n(X / 7, Y / 7)
    const a = u + warp,
      b = v - warp
    const etched =
      0.15 * (0.5 - Math.abs(n(a / 15, b / 15))) +
      0.095 * (0.48 - Math.abs(n(a / 6, b / 6))) +
      0.04 * (0.43 - Math.abs(n(a / 2.8, b / 2.8))) +
      0.023 * n(u, v) +
      0.009 * n(3 * x, 3 * y)
    return h + 0.13 * n(X / 28, Y / 28) + etched
  }
}
export function paintIsland(ctx, scale) {
  const w = 360 * scale,
    h = 270 * scale,
    count = w * h
  const data = ctx.createImageData(w, h)
  const hf = terrain(15432)
  const random = rng(168),
    n = noise(203948)
  const heights = new Float32Array(count)
  for (let j = 0, k = 0; j < h; j++)
    for (let i = 0; i < w; i++, k++) heights[k] = hf(i / scale, j / scale)
  function colour(r, g, b) {
    red = r
    green = g
    blue = b
  }
  function mix(r, g, b, t) {
    red += (r - red) * t
    green += (g - green) * t
    blue += (b - blue) * t
  }
  let red, green, blue
  for (let j = 0, k = 0; j < h; j++) {
    for (let i = 0; i < w; i++, k++) {
      const z = heights[k],
        u = i / scale,
        v = j / scale
      if (z >= 0) {
        colour(239, 221, 166)
        mix(172, 184, 120, smooth((z - 0.022) * 5.4))
        mix(48, 107, 82, smooth((z - 0.14) * 3.3))
        mix(121, 117, 85, smooth((z - 0.42) * 7))
        mix(246, 237, 202, smooth((z - 0.57) * 6))
        const dx = heights[i === w - 1 ? k : k + 1] - heights[i === 0 ? k : k - 1]
        const dy = heights[j === h - 1 ? k : k + w] - heights[j === 0 ? k : k - w]
        const shade = clamp(2.8 * scale * (dx + dy), -0.52, 0.53) * smooth(z * 12)
        const contours = 1 - Math.min(1, Math.abs(z / 0.09 - Math.round(z / 0.09)) * 12)
        const mod = 1 + shade - 0.23 * contours
        red *= mod
        green *= mod
        blue *= mod
        if (z < 0.024) mix(255, 245, 204, 0.76)
      } else {
        colour(34, 92, 110)
        const c = smooth((0.7 + z) * 1.5)
        mix(70, 150, 152, c)
        mix(143, 194, 178, smooth((0.34 + z) * 3))
        const wave = (1 - smooth(Math.abs(z * 15 - Math.round(z * 15)) * 10)) * c * c
        mix(236, 243, 210, wave * 0.51)
        mix(253, 249, 225, smooth((0.05 + z) * 21) * 0.91)
      }
      const line = Math.abs(n(u * 0.18 + 2, v * 5)) * (z < 0 ? 13 : 5)
      const d = line + (random() - 0.56) * 21 + (n(u * 0.6, v * 0.6) + n(u * 0.05, v * 0.056)) * 8
      const off = 4 * k
      data.data[off] = red + d
      data.data[off + 1] = green + d
      data.data[off + 2] = blue + d
      data.data[off + 3] = 255
    }
  }
  ctx.putImageData(data, 0, 0)
  const heightAt = (x, y) => heights[Math.floor(y * scale) * w + Math.floor(x * scale)]
  const c = ctx
  c.save()
  c.scale(scale, scale)
  // Cartographic grid with registration crosses and slope hatching.
  c.beginPath()
  for (let i = 0; i <= 360; i += 30) {
    c.moveTo(i, 0)
    c.lineTo(i, 270)
    c.moveTo(0, i)
    c.lineTo(360, i)
  }
  c.lineWidth = 0.27
  c.strokeStyle = 'rgba(246,232,175,.37)'
  c.stroke()
  c.strokeStyle = '#faffdd9a'
  c.lineWidth = 0.47
  c.beginPath()
  for (let x = 30; x < 360; x += 30)
    for (let y = 30; y < 270; y += 30) {
      c.moveTo(x - 1.6, y)
      c.lineTo(x + 1.6, y)
      c.moveTo(x, y - 1.6)
      c.lineTo(x, y + 1.6)
    }
  c.stroke()
  c.lineWidth = 0.32
  c.strokeStyle = '#082e2696'
  c.beginPath()
  for (let i = 0; i < 3500; i++) {
    const x = random() * 360,
      y = random() * 270,
      l = 0.8 + random() * 1.25,
      z = heightAt(x, y)
    if (z < 0.21 || z > 0.43) continue
    c.moveTo(x - 0.28 * l, y)
    c.lineTo(x, y - l)
    c.lineTo(x + 0.28 * l, y)
  }
  c.stroke()
  function trace(d, water = false) {
    const p = new Path2D(d)
    c.save()
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.strokeStyle = water ? '#163e51a8' : '#665c379e'
    c.lineWidth = water ? 1.3 : 2.3
    if (water) c.setLineDash([1.25, 2])
    c.stroke(p)
    c.strokeStyle = water ? '#ffefd2' : '#ffdb93'
    c.lineWidth = water ? 0.7 : 1.36
    c.stroke(p)
    if (!water) {
      c.setLineDash([2.1, 1.15])
      c.lineWidth = 0.68
      c.strokeStyle = '#a04c26'
      c.stroke(p)
    }
    c.restore()
  }
  trace('M-3 20 Q9 27 18 37 L36 43 Q55 38 72 48 L85 50 L117 59 Q138 59 146 49 T159 26 V-2')
  trace(
    'M19 153 Q33 131 47 129 T80 114 Q86 113 95 123 L123 129 105 147 C114 153 110 163 131 158 S151 170 168 162 Q199 148 201 106 L212 75',
    true,
  )
  trace('M36 43 Q37 75 56 84 T80 114 M117 59 C154 67 155 92 164 99 S187 110 201 106', true)
  trace(
    'M-1 224 Q29 223 37 215 T56 209 Q76 212 80 220 L94 229 Q116 243 120 239 T142 239 Q155 233 167 233 L195 229 191 191 Q171 187 147 189 C109 193 92 184 105 147',
  )
  trace('M212 75 Q228 92 245 89 T286 70 L311 65 L353 53 364 55')
  trace(
    'M191 191 Q233 171 252 170 T298 140 Q307 122 321 115 T311 65 M195 229 Q220 253 260 225 T314 195 L332 209 343 166',
    true,
  )
  trace('M298 140 Q300 158 315 170 T343 166 M314 195 Q312 213 314 225 T322 244 L320 271')
  const labels = [
    ['LYNX   RIDGE', 69, 19, 0.14],
    ['T H E    S O U N D', 214, 47, -0.33],
    ['SABLE   BAY', 229, 141, -0.15],
    ['MOSS   FELL', 137, 203, 0.18],
    ['I V O R Y    R E A C H', 153, 260, 0],
    ['CAPE   ROOK', 310, 249, 0.12],
    ['FOG   BANK', 37, 101, 0.15],
    ['NORTH   PASS', 295, 96, -0.1],
  ]
  for (const [s, x, y, a] of labels) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.font = 'bold 5px Georgia, serif'
    c.textAlign = 'center'
    c.lineWidth = 1.1
    c.lineJoin = 'round'
    c.strokeStyle = '#16352dbb'
    c.strokeText(s, 0, 0)
    c.fillStyle = '#fff6d7'
    c.fillText(s, 0, 0)
    c.restore()
  }
  c.restore()
}
