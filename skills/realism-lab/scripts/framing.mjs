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
