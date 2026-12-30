/** Opaque sRGB swatches. (0,0) is the upper left pixel. */
export const W = 384,
  H = 216
export const mix = (a, b, u) => {
  const v = 1 - u
  return (
    (Math.round((a >> 16) * v + (b >> 16) * u) << 16) |
    (Math.round(((a >> 8) & 255) * v + ((b >> 8) & 255) * u) << 8) |
    Math.round((a & 255) * v + (b & 255) * u)
  )
}
export function random(seed) {
  let s = seed >>> 0
  return (lo, hi) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return lo + Math.floor((s / 4294967296) * (hi - lo + 1))
  }
}
export function paint(pixels = new Uint32Array(W * H)) {
  const dot = (x, y, ink) => {
    if (x >= 0 && y >= 0 && x < W && y < H) pixels[y * W + x] = ink
  }
  const box = (x, y, w, h, c) => {
    const left = Math.max(0, x),
      right = Math.min(W, x + w)
    if (left >= right) return
    for (let j = Math.max(y, 0); j < Math.min(H, y + h); j++)
      pixels.fill(c, j * W + left, j * W + right)
  }
  const rule = (x, y, w, c) => box(x, y, w, 1, c)
  function line(x0, y0, x1, y1, c, d = 1) {
    const count = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))
    if (!count) {
      box(x0, y0, d, d, c)
      return
    }
    for (let i = 0; i <= count; i++)
      box(x0 + Math.round(((x1 - x0) * i) / count), y0 + Math.round(((y1 - y0) * i) / count), d, d, c)
  }
  function oval(x, y, a, b, c) {
    for (let j = -b; j <= b; j++) {
      const e = Math.floor((a + 0.45) * Math.sqrt(1 - (j * j) / (b + 0.38) ** 2))
      rule(x - e, y + j, 2 * e + 1, c)
    }
  }
  function inkPath(c, ...pts) {
    for (let i = 2; i < pts.length; i += 2) line(pts[i - 2], pts[i - 1], pts[i], pts[i + 1], c)
  }
  // Horizontal spans at integral y, lower vertex excluded.
  function shape(c, ...pts) {
    const edges = []
    for (let i = 0; i < pts.length; i += 2) {
      const j = (i + 2) % pts.length
      if (pts[i + 1] < pts[j + 1]) edges.push([pts[i], pts[i + 1], pts[j], pts[j + 1]])
      if (pts[i + 1] > pts[j + 1]) edges.push([pts[j], pts[j + 1], pts[i], pts[i + 1]])
    }
    const ys = pts.filter((_, i) => i % 2 === 1)
    for (let y = Math.max(Math.min(...ys), 0); y < Math.min(H, Math.max(...ys)); y++) {
      const cuts = []
      for (const [x0, y0, x1, y1] of edges)
        if (y >= y0 && y < y1) cuts.push(Math.round(x0 + ((x1 - x0) * (y - y0)) / (y1 - y0)))
      cuts.sort((a, b) => a - b)
      for (let k = 0; k < cuts.length; k += 2) rule(cuts[k], y, cuts[k + 1] - cuts[k], c)
    }
  }
  function stamp(x, y, s, table, mirror = false) {
    const rows = s.trim().split(/\s+/)
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j]
      for (let i = 0; i < row.length; i++) {
        const idx = row[i]
        if (idx === '.') continue
        if (table[idx] === undefined) throw Error('Missing ink ' + idx)
        dot(x + (mirror ? row.length - 1 - i : i), y + j, table[idx])
      }
    }
  }
  return { pixels, box, dot, line, oval, rule, shape, inkPath, stamp }
}
export function rgba(data, bytes = new Uint8ClampedArray(data.length * 4)) {
  for (let i = 0; i < data.length; i++) {
    const c = data[i],
      k = i * 4
    bytes[k] = c >> 16
    bytes[k + 1] = (c >> 8) & 255
    bytes[k + 2] = c & 255
    bytes[k + 3] = 255
  }
  return bytes
}
export function gray(c) {
  // Fixed-point luma approximation in encoded space. No color vision simulation.
  return ((c >> 16) * 54 + ((c >> 8) & 255) * 183 + (c & 255) * 19 + 128) >> 8
}
export function copyInGray(data) {
  return data.map((c) => gray(c) * 0x010101)
}
