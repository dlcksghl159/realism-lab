/** Binary projected layers on a rectangular subset of a viewport. */
import { Vector3 } from 'three'
export function maskFor(
  { points, triangles },
  matrix,
  w,
  h,
  dx = 0.5,
  dy = 0.5,
  canvasWidth = w,
  canvasHeight = h,
) {
  const out = new Uint8Array(w * h)
  const v = new Vector3()
  const flat = new Float64Array(points.length)
  for (let i = 0; i < points.length; i += 3) {
    v.fromArray(points, i).applyMatrix4(matrix)
    // This narrow harness rejects geometry crossing the near or far plane.
    if (!(Math.abs(v.z) < 1)) throw RangeError('Clip the geometry first')
    flat[i] = (1 + v.x) * 0.5 * canvasWidth - dx
    flat[i + 1] = (1 - v.y) * 0.5 * canvasHeight - dy
  }
  for (let i = 0; i < triangles.length; i += 3) {
    const a = 3 * triangles[i],
      b = 3 * triangles[i + 1],
      c = 3 * triangles[i + 2]
    const x0 = flat[a],
      x1 = flat[b],
      x2 = flat[c]
    const y0 = flat[a + 1],
      y1 = flat[b + 1],
      y2 = flat[c + 1]
    const left = Math.max(0, Math.ceil(Math.min(x0, x1, x2)))
    const right = Math.min(w - 1, Math.floor(Math.max(x0, x1, x2)))
    const top = Math.max(0, Math.ceil(Math.min(y0, y1, y2)))
    const bottom = Math.min(h - 1, Math.floor(Math.max(y0, y1, y2)))
    if (left > right || top > bottom) continue
    const area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0)
    if (!area) continue
    const sign = area > 0 ? 1 : -1
    const ax = (y0 - y1) * sign,
      ay = (x1 - x0) * sign
    const bx = (y1 - y2) * sign,
      by = (x2 - x1) * sign
    const cx = (y2 - y0) * sign,
      cy = (x0 - x2) * sign
    for (let y = top; y <= bottom; y++) {
      const start = (left - x0) * ax + (y - y0) * ay
      const middle = (left - x1) * bx + (y - y1) * by
      const end = (left - x2) * cx + (y - y2) * cy
      let offset = y * w + left
      for (let x = 0; x <= right - left; x++, offset++) {
        if (!out[offset] && start + x * ax >= 0 && middle + x * bx >= 0 && end + x * cx >= 0)
          out[offset] = 1
      }
    }
  }
  return out
}
