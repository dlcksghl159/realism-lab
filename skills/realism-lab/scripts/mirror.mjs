/** Column-major matrices acting on column vectors. OpenGL clip volume -w..w.
 * Plane p=[nx,ny,nz,d] retains dot(p,[world,1])>=0. No reversed Z.
 * Only the oblique step depends on the depth convention.
 */
function vector(p, n) {
  if (!p || p.length !== n || !Array.from(p).every(Number.isFinite))
    throw new TypeError('Expected ' + n + ' finite numbers')
}
function plane(p) {
  vector(p, 4)
  const len = Math.hypot(p[0], p[1], p[2])
  if (len < 1e-12) throw new RangeError('Missing plane normal')
  return Array.from(p, (n) => n / len)
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
function mul(m, v) {
  return [0, 1, 2, 3].map((i) => m[i] * v[0] + m[i + 4] * v[1] + m[i + 8] * v[2] + m[i + 12] * v[3])
}

/** Reflect a camera-to-world pose. Negate local right to restore the
 * handedness. Use this camera's own view-projection for texture lookup. */
export function mirrorPose(pose, p) {
  vector(pose, 16)
  const u = plane(p)
  const out = Array.from(pose)
  for (let j = 0; j < 16; j += 4) {
    const l = 2 * dot(u, out.slice(j, j + 4))
    for (let i = 0; i < 3; i++) out[j + i] = (out[j + i] - u[i] * l) * (j === 0 ? -1 : 1)
  }
  return out
}

/** Pull a world-space plane into view space with transpose(cameraToWorld). */
export function inView(pose, p) {
  vector(pose, 16)
  const n = plane(p)
  return [0, 4, 8, 12].map((i) => dot(n, pose.slice(i, i + 4)))
}

/** Replace the near plane. null means skip this capture.
 * Supply a matched projection/inverse, finite far plane and rigid camera.
 * Test all far corners, including off-axis and orthographic views.
 */
export function oblique(projection, inverse, p) {
  vector(projection, 16)
  vector(inverse, 16)
  const n = plane(p)
  if (n[3] >= -1e-7) return null
  let max = 0
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      const v = mul(inverse, [x, y, 1, 1])
      if (v[3] <= 0) throw new RangeError('Expected finite positive far depth')
      max = Math.max(max, dot(v, n))
    }
  if (max <= 1e-7) return null
  const out = Array.from(projection)
  for (let j = 0; j < 4; j++) out[4 * j + 2] = (2 * n[j]) / max - out[4 * j + 3]
  return out
}

/** A convex, ordered world polygon to a conservative NDC rectangle.
 * Clip in homogeneous space before dividing. A corner may be behind the eye.
 * Use the ORIGINAL view-projection, before the oblique near-plane change.
 */
export function visibleRect(vp, rim, pad = 0) {
  vector(vp, 16)
  if (!Array.isArray(rim) || rim.length < 3) throw new TypeError('Expected a convex polygon')
  if (!Number.isFinite(pad) || pad < 0) throw new RangeError('Expected nonnegative NDC padding')
  let poly = rim.map((p) => {
    vector(p, 3)
    return mul(vp, [...p, 1])
  })
  for (let j = 0; j < 3; j++)
    for (const s of [1, -1]) {
      if (poly.length < 3) return null
      let a = poly.at(-1),
        d = a[3] + s * a[j]
      const out = []
      for (const b of poly) {
        const e = b[3] + s * b[j]
        if (d < 0 !== e < 0) {
          const t = d / (d - e)
          out.push(a.map((x, i) => x + (b[i] - x) * t))
        }
        if (e >= 0) out.push(b)
        a = b
        d = e
      }
      poly = out
    }
  if (poly.length < 3) return null
  let x0 = 1,
    y0 = 1,
    x1 = -1,
    y1 = -1
  for (const [x, y, , w] of poly) {
    if (w <= 1e-9) return [-1, -1, 1, 1]
    x0 = Math.min(x0, x / w)
    y0 = Math.min(y0, y / w)
    x1 = Math.max(x1, x / w)
    y1 = Math.max(y1, y / w)
  }
  return x1 <= x0 || y1 <= y0
    ? null
    : [Math.max(-1, x0 - pad), Math.max(-1, y0 - pad), Math.min(1, x1 + pad), Math.min(1, y1 + pad)]
}

/** Rescale the selected NDC rectangle to fill a render target. */
export function crop(projection, rect) {
  vector(projection, 16)
  vector(rect, 4)
  const [l, b, r, t] = rect
  if (r <= l || t <= b) throw new RangeError('Empty crop')
  const out = Array.from(projection)
  for (let j = 0; j < 16; j += 4) {
    out[j] = (out[j] * 2 - (r + l) * out[j + 3]) / (r - l)
    out[j + 1] = (out[j + 1] * 2 - (t + b) * out[j + 3]) / (t - b)
  }
  return out
}
