/** Seven pointed leaves on a tapering stem. The same mask feeds both passes. */
import { cutoutMips } from '../../skills/realism-lab/scripts/cutout.mjs'

export function sprig(size = 128) {
  const pigment = new Uint8Array(size * size)
  const mask = new Uint8Array(size * size)
  function stroke(x0, y0, x1, y1, half, tone, stem = false) {
    const dx = x1 - x0,
      dy = y1 - y0,
      r = Math.hypot(dx, dy)
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const x = (i + 0.5) / size - x0,
          y = (j + 0.5) / size - y0,
          k = j * size + i
        const t = (dx * x + dy * y) / (r * r)
        if (t < 0 || t > 1) continue
        const line = (dy * x - dx * y) / r
        const p = stem ? line : line + 0.121 * half * Math.sin(t * 5.623)
        const a = Math.abs(p) / half
        const edge = stem
          ? 1 - 0.6 * t
          : Math.pow(Math.sin(Math.PI * t), 0.739) *
            (1.03 - 0.29 * t + 0.056 * Math.sin(39.5 * t + Math.sign(p)))
        const value = Math.max(0, Math.min(1, 0.5 + (edge - a) * half * size))
        if (value <= 0) continue
        const v = t * 4.7 - 0.724 * a
        const rib = a < 0.046 ? 0.127 : 0.031 * Math.cos(6.28 * v)
        const lum = stem ? 0.547 : tone + t * 0.284 + rib + 0.071 * Math.sign(p)
        pigment[k] = Math.round(Math.min(255, lum * 213))
        mask[k] = Math.max(mask[k], Math.round(255 * value))
      }
  }
  stroke(0.491, 0.015, 0.509, 0.827, 0.018, 0.56, true)
  stroke(0.498, 0.069, 0.029, 0.231, 0.128, 0.63)
  stroke(0.496, 0.126, 0.981, 0.251, 0.122, 0.689)
  stroke(0.501, 0.235, 0.084, 0.544, 0.146, 0.66)
  stroke(0.502, 0.311, 0.942, 0.535, 0.137, 0.576)
  stroke(0.502, 0.406, 0.215, 0.805, 0.129, 0.71)
  stroke(0.498, 0.499, 0.875, 0.819, 0.119, 0.692)
  stroke(0.509, 0.601, 0.506, 0.991, 0.141, 0.793)
  return { mask, pigment }
}

export function sprigMips(size = 128) {
  if (!Number.isInteger(size) || size < 1 || size > 1024 || size & (size - 1))
    throw new RangeError('Use a power of two up to 1024')
  let { mask, pigment } = sprig(size)
  let weight = Float32Array.from(mask, (v, i) => v * pigment[i])
  let count = Float32Array.from(mask)
  return cutoutMips(mask, size, size).map(({ width, height, raw, data }) => {
    if (width !== size) {
      function reduce(src) {
        return Float32Array.from({ length: width * height }, (_, k) => {
          const p = (Math.floor(k / width) * size + (k % width)) * 2
          return src[p] + src[p + 1] + src[p + size] + src[p + size + 1]
        })
      }
      weight = reduce(weight)
      count = reduce(count)
      size = width
    }
    const rgba = new Uint8Array(4 * width * height)
    for (let i = 0; i < raw.length; i++) {
      rgba[4 * i] = raw[i]
      rgba[4 * i + 1] = data[i]
      rgba[4 * i + 2] = count[i] ? Math.round(weight[i] / count[i]) : 177
      rgba[4 * i + 3] = 255
    }
    return { width, height, data: rgba }
  })
}
