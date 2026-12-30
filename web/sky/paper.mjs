/** A tiny triangle builder. Colours are in the palette's display space. */
const swatch = new Map()
export function rgb(c) {
  if (typeof c !== 'string') return c
  if (!swatch.has(c))
    swatch.set(
      c,
      [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255),
    )
  return swatch.get(c)
}
export function mix(a, b, t) {
  const x = rgb(a),
    y = rgb(b)
  return [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]
}
export const tint = (a, t) => mix('000000', a, t)
export function seed(x) {
  return (lo = 0, hi = 1) => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    return lo + (hi - lo) * (x / 4294967296)
  }
}
export function paper() {
  let data = new Float32Array(18 * 32768),
    n = 0
  function vertex(p, col) {
    if (n === data.length) {
      const next = new Float32Array(data.length * 2)
      next.set(data)
      data = next
    }
    const c = rgb(col)
    data[n++] = p[0]
    data[n++] = p[1]
    data[n++] = p[2]
    data[n++] = c[0]
    data[n++] = c[1]
    data[n++] = c[2]
  }
  const tri = (a, b, c, x, y = x, z = x) => {
    vertex(a, x)
    vertex(b, y)
    vertex(c, z)
  }
  const quad = (a, b, c, d, x, y = x, z = x, w = x) => {
    tri(a, b, c, x, y, z)
    tri(c, d, a, z, w, x)
  }
  function brick(
    x,
    y,
    z,
    w,
    h,
    d,
    color,
    top = tint(color, 1.4),
    left = tint(color, 0.74),
    right = tint(color, 1.24),
  ) {
    const a = [x - w / 2, y, z - d / 2],
      b = [x + w / 2, y, z - d / 2],
      c = [x + w / 2, y, z + d / 2],
      e = [x - w / 2, y, z + d / 2]
    const up = (p) => [p[0], y + h, p[2]]
    const f = up(a),
      g = up(b),
      i = up(c),
      j = up(e)
    quad(a, b, g, f, color)
    quad(b, c, i, g, right)
    quad(c, e, j, i, color)
    quad(e, a, f, j, left)
    quad(f, g, i, j, top)
    quad(e, c, b, a, left)
  }
  function tube(x, y, z, r, s, h, color, segments = 10, tilt = 0) {
    const at = (k, R, H) => [x + Math.cos(k) * R, y + H, z + Math.sin(k) * R]
    for (let i = 0; i < segments; i++) {
      const a = (i * Math.PI * 2) / segments + tilt,
        b = ((i + 1) * Math.PI * 2) / segments + tilt
      const m = (a + b) * 0.5,
        q = 0.26 * Math.cos(m) + 0.96 * Math.sin(m)
      const wall = tint(color, 0.92 + 0.12 * q + 0.58 * Math.max(0, q))
      if (r) tri(at(a, r, 0), at(b, r, 0), at(a, s, h), wall)
      if (s) {
        tri(at(a, s, h), at(b, s, h), at(b, r, 0), wall)
        tri(at(a, s, h), at(b, s, h), [x, y + h, z], tint(color, 1.46))
      }
    }
  }
  return { tri, quad, brick, tube, finish: () => data.subarray(0, n) }
}
