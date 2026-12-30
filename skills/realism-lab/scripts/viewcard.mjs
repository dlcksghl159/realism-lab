/** Do two 3D anchors share one screen position? Right handed. Y up, camera looks down -Z.
 * Coordinates and camera centers share any length unit. f is the focal length in pixels.
 * Images are measured from the optical center with Y down. Positive yaw turns to the right.
 */
const finite = (...values) => {
  if (!values.every(Number.isFinite)) throw new TypeError('Expected finite coordinates')
}
function axial(depth) {
  if (!(depth > 0 && Number.isFinite(depth)))
    throw new RangeError('Expected a positive depth in front of the eye')
  return depth
}

export function pinhole(p, { x = 0, y = 0, z, f, yaw = 0 }) {
  finite(p.x, p.y, p.z, x, y, z, f, yaw)
  axial(f)
  const a = (yaw * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a),
    w = p.x - x,
    d = z - p.z
  const v = axial(c * d + s * w)
  return { x: (f * (w * c - s * d)) / v, y: (f * (y - p.y)) / v }
}

// Back-project from the source eye onto a world plane parallel to its unrotated image.
export function card(p, { x = 0, y = 0, z }, planeZ) {
  finite(p.x, p.y, p.z, x, y, z, planeZ)
  const t = axial(z - planeZ) / axial(z - p.z)
  return { x: x + (p.x - x) * t, y: y + (p.y - y) * t, z: planeZ }
}

// Choose a common depth for a parallel lateral shift. Positive camera distances, not Z coordinates.
export function planeDepth(near, far) {
  axial(near)
  axial(far)
  if (near > far) throw new RangeError('Near depth exceeds far depth')
  return near / (0.5 + (0.5 * near) / far)
}

export function parallax(f, travel, depth, proxyDepth) {
  finite(travel)
  return axial(f) * Math.abs(travel) * Math.abs(1 / axial(depth) - 1 / axial(proxyDepth))
}
// The last permitted lateral displacement for a budget in reference pixels.
// Scope is correspondence only. This cannot test view-dependent shading or newly exposed surfaces.
export function limit(f, pixels, near, far, proxyDepth = planeDepth(near, far)) {
  if (!Number.isFinite(pixels) || pixels < 0 || near > far)
    throw new RangeError('Check the budget and the depth interval')
  const cost = Math.max(parallax(f, 1, near, proxyDepth), parallax(f, 1, far, proxyDepth))
  return cost === 0 ? Infinity : pixels / cost
}
// Each mark tolerates its own shift in pixels. Collapse equal budgets to the two
// extreme depths, then test every potentially binding pair. The witness is a
// pair of original indexes. The multiplier is diagnostic, not a permission to
// change a budget. Use common scene units, axial depths and parallel cameras.
export function fitPlane(f, travel, marks) {
  if (!Array.isArray(marks) || !marks.length) throw new RangeError('Pass at least one mark')
  finite(travel)
  const weight = axial(f) * Math.abs(travel)
  finite(weight)
  const groups = new Map()
  let left = 0,
    right = Infinity
  for (let i = 0; i < marks.length; i++) {
    const { depth, pixels } = marks[i]
    // Form intervals in pixel coordinates. Dividing the tolerance first can
    // split an exact contact into two adjacent binary floating point values.
    const point = { i, rate: weight / axial(depth), pixels }
    if (travel && point.rate === 0) throw new RangeError('Choose a representable travel and depth')
    finite(point.rate, pixels)
    if (pixels < 0) throw new RangeError('Pixel budgets must be nonnegative')
    const range = groups.get(pixels) || { min: point, max: point }
    if (point.rate < range.min.rate) range.min = point
    if (point.rate > range.max.rate) range.max = point
    groups.set(pixels, range)
    if (weight) {
      left = Math.max(left, point.rate - pixels)
      right = Math.min(right, point.rate + pixels)
    }
  }
  let factor = 0,
    pair = null,
    depth = marks[0].depth
  for (const { max: a } of groups.values())
    for (const { min: b } of groups.values()) {
      if (!weight || a.rate <= b.rate) continue
      const denom = a.pixels + b.pixels
      finite(denom)
      const ratio = denom === 0 ? Infinity : (a.rate - b.rate) / denom
      if (ratio > factor) {
        factor = ratio
        pair = [a.i, b.i]
        depth = Number.isFinite(ratio)
          ? weight / (a.rate * (b.pixels / denom) + b.rate * (a.pixels / denom))
          : null
      }
    }
  const interval = !weight ? [0, Infinity] : left <= right ? [weight / right, weight / left] : null
  return { factor, depth, pair, interval }
}
