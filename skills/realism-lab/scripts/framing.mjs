/** A north-up, Y-up chase camera. Units are arbitrary but shared. Angles in degrees.
 * No roll. A positive Z offset places the eye south of the subject.
 */
const rad = Math.PI / 180

export function framing({ width, height, fov, tilt, vertical, minimumWidth = 0 }) {
  if (
    ![width, height, fov, tilt, vertical, minimumWidth].every(Number.isFinite) ||
    Math.min(width, height, vertical, fov, tilt) <= 0 ||
    minimumWidth < 0 ||
    fov >= 179 ||
    tilt > 90
  )
    throw RangeError('Invalid lens')
  const s = Math.sin(tilt * rad),
    c = Math.cos(tilt * rad)
  const aspect = width / height
  const span = Math.max(vertical, minimumWidth / aspect)
  const distance = (0.5 * span) / Math.tan((fov * rad) / 2)
  if (!Number.isFinite(distance + span * aspect) || distance <= 0 || span * aspect <= 0)
    throw RangeError('Invalid span')
  const rise = s * distance,
    back = c * distance
  return {
    rise,
    back,
    distance,
    span,
    across: span * aspect,
    // World offsets relative to the target. Coordinates from upper left. Test near/far separately.
    project(x, y, z) {
      const depth = distance - s * y - c * z
      if (!Number.isFinite(x + y + z + depth)) throw RangeError('Non-finite point')
      if (depth <= 0) return null
      const k = distance / (span * depth)
      return [0.5 + (x * k) / aspect, 0.5 - (c * y - s * z) * k, depth]
    },
  }
}

/** Return the projected bounds, including min and max depth, or null behind the eye.
 * Use all corners of a convex hull in front of the near plane. For straddling
 * objects clip in homogeneous space before measuring the visible silhouette.
 */
export function projectedBounds(view, points) {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity,
    near = Infinity,
    far = 0
  for (const xyz of points) {
    const p = view.project(...xyz)
    if (!p) return null
    x0 = Math.min(p[0], x0)
    x1 = Math.max(p[0], x1)
    y0 = Math.min(p[1], y0)
    y1 = Math.max(p[1], y1)
    near = Math.min(p[2], near)
    far = Math.max(p[2], far)
  }
  if (!far) throw RangeError('Supply corners')
  return { x0, y0, x1, y1, near, far }
}
/** Fixed camera basis. +X right, +Y up, +Z toward the eye. Each subject is
 * [x,y,z,radius] or a point [x,y,z]. Provide vertical FOV in degrees and
 * margins as fractions [left, top, right, bottom]. Perspective, symmetric lens.
 * Returns null if the far clip rules out every placement. No obstruction test.
 */
export function fitGroup({ subjects, fov, aspect, near, far = Infinity, margins = [0, 0, 0, 0] }) {
  if (
    ![fov, aspect, near].every(Number.isFinite) ||
    fov <= 0 ||
    fov >= 179 ||
    aspect <= 0 ||
    near <= 0 ||
    (far !== Infinity && !Number.isFinite(far)) ||
    far <= near
  )
    throw RangeError('Invalid group lens')
  if (
    !Array.isArray(margins) ||
    margins.length !== 4 ||
    !Array.from(margins).every((x) => Number.isFinite(x) && x >= 0)
  )
    throw RangeError('Invalid margins')
  const [l, t, r, b] = margins
  if (l + r >= 1 || t + b >= 1) throw RangeError('No viewport remains')
  if (!Array.isArray(subjects) || subjects.length === 0) throw RangeError('Empty group')

  const h = Math.tan(fov * rad * 0.5)
  const left = (2 * l - 1) * h * aspect,
    right = (1 - 2 * r) * h * aspect
  const bottom = (2 * b - 1) * h,
    top = (1 - 2 * t) * h
  const ln = Math.hypot(1, left),
    rn = Math.hypot(1, right)
  const bn = Math.hypot(1, bottom),
    tn = Math.hypot(1, top)
  let xLow = -Infinity,
    xHigh = Infinity,
    yLow = -Infinity,
    yHigh = Infinity
  let nearest = -Infinity,
    farthest = Infinity
  for (const s of subjects) {
    if (
      !Array.isArray(s) ||
      (s.length !== 3 && s.length !== 4) ||
      !Array.from(s).every(Number.isFinite) ||
      s[3] < 0
    )
      throw RangeError('Invalid subject')
    const [x, y, z, a = 0] = s
    // At eye depth d the right plane gives xEye >= xLow - right*d.
    // The left plane gives xEye <= xHigh - left*d. Likewise for y.
    xLow = Math.max(xLow, x + right * z + a * rn)
    xHigh = Math.min(xHigh, x + left * z - a * ln)
    yLow = Math.max(yLow, y + top * z + a * tn)
    yHigh = Math.min(yHigh, y + bottom * z - a * bn)
    nearest = Math.max(nearest, z + a + near)
    farthest = Math.min(farthest, z - a + far)
  }
  nearest = Math.max(nearest, (xLow - xHigh) / (right - left), (yLow - yHigh) / (top - bottom))
  if (
    ![xLow, xHigh, yLow, yHigh, nearest].every(Number.isFinite) ||
    (far !== Infinity && !Number.isFinite(farthest))
  )
    throw RangeError('Unrepresentable group')
  if (nearest > farthest) return null
  const inside = (q, a, b) => Math.max(a, Math.min(q, b))
  function place([x = 0, y = 0, z = nearest] = []) {
    if (![x, y, z].every(Number.isFinite)) throw RangeError('Invalid eye')
    const d = inside(z, nearest, farthest)
    const p = [
      inside(x, xLow - right * d, xHigh - left * d),
      inside(y, yLow - top * d, yHigh - bottom * d),
      d,
    ]
    if (!p.every(Number.isFinite)) throw RangeError('Unrepresentable eye')
    return p
  }
  return { nearest, farthest, place }
}
