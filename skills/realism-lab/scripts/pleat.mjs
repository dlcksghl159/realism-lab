/** Two straight spans in a meridian. All coordinates and lengths use one unit.
 * A vertical axis points up. r is distance from it. No material law or area constraint.
 */
export function crease(a, b, length) {
  const dr = b.r - a.r,
    h = a.y - b.y
  if (![a.r, a.y, b.r, b.y, length].every(Number.isFinite) || Math.min(a.r, b.r, length, h) <= 0)
    throw RangeError('Use positive radii, a positive rest length and an upper then a lower support')
  const chord = Math.hypot(dr, h)
  if (chord > length + 1e-12 * length) throw RangeError('The span is stretched past its rest length')
  // Two equal links of length length/2 form an isosceles triangle with this chord.
  const depth = 0.5 * Math.sqrt(Math.max(0, (length - chord) * (length + chord)))
  const r = (a.r + b.r) * 0.5 - (depth * h) / chord
  const y = (a.y + b.y) * 0.5 - (depth * dr) / chord
  const room = Math.min(a.y - y, y - b.y)
  if (r <= 0 || room <= 0) throw RangeError('This inward fold crosses the axis or a support')
  return { r, y, room, depth }
}

/** Conservative throw from the top of a lit patch to a bounding plane in back.
 * gap is the minimum screen-to-prop separation along depth. drop runs to the lowest part.
 * The tilt is the shallowest downward ray in degrees from the horizontal normal.
 */
export function spill(gap, drop, degrees, margin = 0) {
  if (
    ![gap, drop, degrees, margin].every(Number.isFinite) ||
    gap <= 0 ||
    drop < 0 ||
    margin < 0 ||
    degrees < 0 ||
    degrees >= 90
  )
    throw RangeError('Use a positive gap, non-negative heights and a downward beam in [0,90)')
  const a = (degrees * Math.PI) / 180
  const clearance = gap * Math.tan(a) - drop
  return {
    clearance,
    enough: clearance > 0 && clearance >= margin,
    angleAtLimit: (Math.atan2(drop + margin, gap) * 180) / Math.PI,
    gapAtLimit: degrees ? (drop + margin) / Math.tan(a) : Infinity,
    relativeIntensity: 1 / Math.cos(a),
  }
}
