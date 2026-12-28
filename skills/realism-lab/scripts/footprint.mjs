/** Visibility on a flat XZ receiver. Angles are in radians. The open interiors
 * of axis-aligned boxes block. Clip the circular range per fragment when drawing.
 */
const point = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite)

function walls(rects, x, z) {
  if (!Array.isArray(rects)) throw TypeError('Expected an array of blockers')
  const result = []
  for (const row of rects) {
    if (!Array.isArray(row) || row.length !== 4 || !row.every(Number.isFinite))
      throw TypeError('Expected four finite box coordinates')
    const [l, b, r, t] = row
    if (l >= r || b >= t) throw RangeError('Use boxes of positive area')
    if (l <= x && x <= r && b <= z && z <= t) throw RangeError('Move the origin off the obstacle')
    for (const [a, c, u, v] of result)
      if (l < u && a < r && b < v && c < t) throw RangeError('Split overlapping boxes first')
    result.push(row)
  }
  return result
}

// Only the nearest entering edge in an OPEN angular interval is needed.
// For disjoint boxes its identity can change only at an endpoint bearing.
function firstFace(x, z, u, v, boxes) {
  let best = Infinity,
    plane = null
  for (const [l, b, r, t] of boxes) {
    if ((u === 0 && (x <= l || x >= r)) || (v === 0 && (z <= b || z >= t))) continue
    const a = u > 0 ? l : r,
      c = v > 0 ? b : t
    const nearX = u === 0 ? -Infinity : (a - x) / u
    const nearZ = v === 0 ? -Infinity : (c - z) / v
    const farX = u === 0 ? Infinity : ((u > 0 ? r : l) - x) / u
    const farZ = v === 0 ? Infinity : ((v > 0 ? t : b) - z) / v
    const near = Math.max(nearX, nearZ)
    if (near >= 0 && near < Math.min(best, farX, farZ)) {
      best = near
      plane = nearX > nearZ ? [0, a, Math.sign(u)] : [1, c, Math.sign(v)]
    }
  }
  return plane
}

function trim(polygon, [axis, edge, sign]) {
  const retained = []
  let p = polygon.at(-1)
  let d = (p[axis] - edge) * sign
  for (const q of polygon) {
    const e = (q[axis] - edge) * sign
    if ((d < 0 && e > 0) || (e < 0 && d > 0)) {
      const f = d / (d - e)
      const hit = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]
      hit[axis] = edge
      retained.push(hit)
    }
    if (e <= 0) retained.push(q)
    p = q
    d = e
  }
  return retained
}

/** Intermediate polygons for inspection only. Use warningTriangles for drawing. */
export function clippedWedges({ origin, forward, range, halfAngle, boxes = [], intervals = 12 }) {
  if (!point(origin) || !point(forward) || !(Math.hypot(...forward) > 0))
    throw RangeError('Use a finite origin and a nonzero forward direction')
  if (
    !Number.isFinite(range) ||
    range <= 0 ||
    !Number.isFinite(halfAngle) ||
    halfAngle <= 0 ||
    halfAngle > Math.PI
  )
    throw RangeError('Expected a positive range and a half angle up to pi')
  if (
    !Number.isSafeInteger(intervals) ||
    intervals < 1 ||
    intervals > 4096 ||
    (2 * halfAngle) / intervals > Math.PI / 2
  )
    throw RangeError('Choose 1 to 4096 intervals of at most a quarter turn each')
  const [x, z] = origin
  const source = walls(boxes, x, z)
  const heading = Math.atan2(forward[0], -forward[1])
  const angles = Array.from({ length: intervals + 1 }, (_, i) => halfAngle * ((2 * i) / intervals - 1))
  for (const [l, b, r, t] of source) {
    for (const a of [l, r])
      for (const c of [b, t]) {
        const d = Math.atan2(a - x, z - c) - heading
        const theta = Math.atan2(Math.sin(d), Math.cos(d))
        if (theta > -halfAngle && theta < halfAngle) angles.push(theta)
      }
  }
  angles.sort((a, b) => a - b)
  const polygons = []
  for (let j = 1; j < angles.length; j++) {
    const a = angles[j - 1] + heading,
      b = angles[j] + heading
    if (b <= a) continue
    const mid = (a + b) * 0.5
    const face = firstFace(x, z, Math.sin(mid), -Math.cos(mid), source)
    const far = range / Math.cos((b - a) * 0.5)
    const end = (t) => [x + Math.sin(t) * far, z - Math.cos(t) * far]
    let wedge = [[x, z], end(b), end(a)]
    if (face) wedge = trim(wedge, face)
    polygons.push(wedge)
  }
  return polygons
}

/** Return a flat list of [x,z] vertices, three for each upward-facing triangle.
 * Give the projected fragments a final XZ distance <= range test. The uncut
 * triangles intentionally cover just beyond the circle. Increase intervals to
 * limit overdraw. Cost includes pairwise validation and one box scan per gap.
 */
export function warningTriangles(input) {
  const polygons = clippedWedges(input)
  const [x, z] = input.origin
  const distance = (p) => Math.hypot(p[0] - x, p[1] - z)
  for (const poly of polygons) {
    const j = poly.findIndex((p) => p[0] === x && p[1] === z)
    if (j < 0) throw RangeError('Origin lost to rounding')
    poly.push(...poly.splice(0, j))
  }
  const divided = new Set()
  const count = input.halfAngle === Math.PI ? polygons.length : polygons.length - 1
  for (let i = 0; i < count; i++) {
    // The high-angle side of this polygon touches the low-angle side of the next.
    const left = polygons[i]
    const right = polygons[(i + 1) % polygons.length]
    const a = left[1],
      b = right.at(-1)
    const gap = distance(a) - distance(b)
    if (Math.abs(gap) <= 1e-12 * input.range) right[right.length - 1] = a
    else if (gap > 0) {
      left.splice(1, 0, b)
      divided.add(left)
    } else {
      right.push(a)
      divided.add(right)
    }
  }
  const result = []
  const emit = (a, b, c) => result.push(a.slice(), b.slice(), c.slice())
  for (const poly of polygons) {
    if (!divided.has(poly)) {
      for (let j = 2; j < poly.length; j++) emit(poly[0], poly[j - 1], poly[j])
      continue
    }
    // With collinear edge points, fanning from an old corner can lose the split.
    const middle = [0, 1].map(
      (i) => poly.reduce((v, p) => v + (p[i] - input.origin[i]), 0) / poly.length + input.origin[i],
    )
    for (let j = 0; j < poly.length; j++) emit(middle, poly[j], poly[(j + 1) % poly.length])
  }
  return result
}
