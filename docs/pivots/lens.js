// Small opaque triangle renderer. Depth in mm, 30 mm near clip, 800 × 500 logical pixels.
const Lens = (() => {
  const pack = (r, g, b) => (255 << 24) | (b << 16) | (g << 8) | r
  const pixel = rgb => pack(rgb >> 16, (rgb >> 8) & 255, rgb & 255)
  const light = (c, amount) => (
    Math.min(255, (c >> 16) * amount) << 16 |
    Math.min(255, ((c >> 8) & 255) * amount) << 8 |
    Math.min(255, (c & 255) * amount)
  )
  const width = 1600, height = 1000
  const depth = new Float32Array(width * height)
  let image, colors

  function sky(r) {
    const band = new Int32Array(2101)
    const stops = [
      [-1, 252, 199, 124], [0.015, 255, 222, 148], [0.115, 255, 189, 136],
      [0.27, 176, 208, 190], [0.62, 74, 163, 177], [1.1, 42, 108, 145],
    ]
    for (let j = 1; j < stops.length; j++) {
      const [a, ar, ag, ab] = stops[j - 1]
      const [b, br, bg, bb] = stops[j]
      for (let k = Math.round(a * 1000); k <= b * 1000; k++) {
        const s = (k * 0.001 - a) / (b - a)
        band[k + 1000] = pack(ar + (br - ar) * s, ag + (bg - ag) * s, ab + (bb - ab) * s)
      }
    }
    // A fixed sun in the world. Compute each view ray directly from the rotating lens.
    const sun = Pivot.apply(Pivot.transpose(r), [0.923, 0.264, -0.28])
    for (let j = 0, n = 0; j < height; j++) {
      const y = (499.5 - j) / 880
      const h = r[1][1] * y - r[1][2]
      const s = sun[1] * y - sun[2]
      for (let i = 0; i < width; i++, n++) {
        const x = (i - 799.5) / 880
        const inv = 1 / Math.sqrt(1 + x * x + y * y)
        const a = (h + r[1][0] * x) * inv
        const dot = (s + sun[0] * x) * inv
        let tint = band[(1000 + a * 1000) | 0]
        if (dot > 0.9974) tint = 0xffc8f9ff
        else if (dot > 0.953) {
          const q = 7.5 * (dot - 0.953)
          const red = tint & 255, green = tint >> 8 & 255, blue = tint >> 16 & 255
          tint = pack(red + (255 - red) * q, green + (236 - green) * q, blue + (151 - blue) * q)
        }
        colors[n] = tint
      }
    }
  }

  // Scan lines interpolate reciprocal depth. The half-open edge rule keeps joins closed.
  function triangle(a, b, c, color) {
    if (a[1] > b[1]) [a, b] = [b, a]
    if (b[1] > c[1]) [b, c] = [c, b]
    if (a[1] > b[1]) [a, b] = [b, a]
    const top = Math.max(0, Math.ceil(a[1] - 0.5)), end = Math.min(height, Math.ceil(c[1] - 0.5))
    if (top >= end) return
    if ((a[0] < 0 && b[0] < 0 && c[0] < 0) || (a[0] > width && b[0] > width && c[0] > width)) return
    for (let y = top; y < end; y++) {
      const h = y + 0.5
      const t = (h - a[1]) / (c[1] - a[1])
      const lo = h < b[1] ? a : b
      const hi = h < b[1] ? b : c
      const q = (h - lo[1]) / (hi[1] - lo[1])
      let x0 = a[0] + (c[0] - a[0]) * t, x1 = lo[0] + (hi[0] - lo[0]) * q
      let z0 = a[2] + (c[2] - a[2]) * t, z1 = lo[2] + (hi[2] - lo[2]) * q
      if (x1 < x0) { [x0, x1] = [x1, x0]; [z0, z1] = [z1, z0] }
      const start = Math.max(0, Math.ceil(x0 - 0.5)), stop = Math.min(width, Math.ceil(x1 - 0.5))
      if (start >= stop) continue
      const dz = (z1 - z0) / (x1 - x0)
      let v = z0 + dz * (start + 0.5 - x0)
      for (let n = y * width + start, last = y * width + stop; n < last; n++) {
        if (v > depth[n]) { depth[n] = v; colors[n] = color }
        v += dz
      }
    }
  }

  const screen = p => [800 + 880 * p[0] / p[2], 500 - 880 * p[1] / p[2], 1 / p[2]]

  function clip(vertices, tint) {
    let previous = vertices[2]
    const visible = []
    for (const p of vertices) {
      if ((p[2] > 30) !== (previous[2] > 30)) {
        const t = (30 - previous[2]) / (p[2] - previous[2])
        visible.push(screen([previous[0] + t * (p[0] - previous[0]), previous[1] + t * (p[1] - previous[1]), 30]))
      }
      if (p[2] > 30) visible.push(screen(p))
      previous = p
    }
    if (visible.length >= 3) triangle(visible[0], visible[1], visible[2], tint)
    if (visible.length === 4) triangle(visible[0], visible[2], visible[3], tint)
  }

  function draw(ctx, scene, eye) {
    if (!image) {
      image = ctx.createImageData(width, height)
      colors = new Uint32Array(image.data.buffer)
    }
    depth.fill(0)
    sky(eye.r)
    const [r, u, b] = Pivot.transpose(eye.r)
    const vertices = scene.points.map(p => {
      const x = p[0] - eye.p[0], y = p[1] - eye.p[1], z = p[2] - eye.p[2]
      return [x * r[0] + y * r[1] + z * r[2], x * u[0] + y * u[1] + z * u[2], -x * b[0] - y * b[1] - z * b[2]]
    })
    const projected = vertices.map(v => v[2] > 30 ? screen(v) : null)
    for (const [a, b, c, tint] of scene.faces) {
      const x = projected[a], y = projected[b], z = projected[c]
      if (x && y && z) triangle(x, y, z, tint)
      else if (x || y || z) clip([vertices[a], vertices[b], vertices[c]], tint)
    }
    ctx.putImageData(image, 0, 0)
  }
  return { draw, pixel, light }
})()
