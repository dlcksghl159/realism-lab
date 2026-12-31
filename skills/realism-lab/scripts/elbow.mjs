/** Two rigid links against fixed balls. All points share a right-handed frame and unit.
 * Angles are radians around shoulder -> wrist, from the projected guide direction.
 * A touching pose is allowed. Add physical margin to demand a gap.
 */
const pi = Math.PI
const eps = 64 * Number.EPSILON

function number(x) {
  if (!Number.isFinite(x)) throw RangeError('Expected a finite value. Check units and scale.')
  return x
}

function nonnegative(x) {
  if (number(x) < 0) throw RangeError('Radii and margin must be nonnegative')
  return x
}

function xyz(p) {
  if (p?.length !== 3) throw RangeError('Expected an XYZ triple')
  return [number(p[0]), number(p[1]), number(p[2])]
}

const sub = (a, b) => a.map((x, i) => x - b[i])
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const divide = (v, d) => v.map(x => x / d)

// Keep isolated tangencies and both images of the cut at +/-pi.
function cut(ranges, center, half) {
  const out = []
  for (const [start, end] of ranges) {
    for (const mid of [center - 2 * pi, center, center + 2 * pi]) {
      let lo = Math.max(start, mid - half)
      let hi = Math.min(end, mid + half)
      if (lo > hi + eps) continue
      if (lo > hi) lo = hi = Math.min(end, Math.max(start, (lo + hi) / 2))
      const last = out.at(-1)
      if (last && lo <= last[1] + eps) last[1] = Math.max(last[1], hi)
      else out.push([lo, hi])
    }
  }
  return out
}

// The link unit vector must stay at least a given chord away from the center ray.
// A tiny obstacle can round the corresponding cosine to exactly one.
function limit(ranges, frame, ball, margin, end, length, radius, offset) {
  const R = number(ball.radius + radius + margin)
  if (R === 0) return ranges
  const delta = sub(ball.center, end)
  const d = number(Math.hypot(...delta))
  if (d - Math.max(length, R) >= Math.min(length, R)) return ranges
  const gap = d - R
  const tie = eps * Math.min(length, d)
  if (gap < -tie || d === 0) return []

  // If the perpendicular foot runs past the elbow, the rounded end sets the bound.
  const ratio = gap <= tie ? 1 : R / d
  const hOverD = gap <= tie ? 0 : Math.sqrt((gap / d) * (1 + ratio))
  let chord
  if (hOverD <= length / d) chord = ratio * Math.sqrt(2 / (1 + hOverD))
  else {
    const beyond = d - length
    const reach = R < length ? R - beyond : length - gap
    chord = Math.sqrt((reach / length) * (ratio + beyond / d))
  }

  // Shortest and longest possible chord at this axial position on the unit sphere.
  const ray = divide(delta, d)
  const a = dot(ray, frame.u)
  const b = dot(ray, frame.v)
  const lateral = Math.hypot(a, b)
  const radial = frame.radius / length
  const axial = dot(ray, frame.axis) - offset / length
  const near = Math.hypot(axial, lateral - radial)
  const far = Math.hypot(axial, lateral + radial)
  if (chord <= near + eps) return ranges
  if (chord > far + eps) return []
  const half =
    chord >= far - eps
      ? 0
      : 2 * Math.atan2(
          Math.sqrt((far - chord) * (far + chord)),
          Math.sqrt((chord - near) * (chord + near)),
        )
  return cut(ranges, Math.atan2(-b, -a), half)
}

/** upper and lower are lengths. Each ball is {center, radius}.
 * clear means at least one allowed [lo, hi] in [-pi, pi]. blocked still has a circle.
 * unreachable, degenerate and undefined-guide have no usable angle frame.
 */
export function elbowArcs({
  shoulder,
  wrist,
  guide,
  upper,
  lower,
  upperRadius = 0,
  lowerRadius = 0,
  balls = [],
  margin = 0,
}) {
  const s = xyz(shoulder)
  const w = xyz(wrist)
  const g = xyz(guide)
  if (number(upper) <= 0 || number(lower) <= 0) throw RangeError('Use positive link lengths')
  nonnegative(upperRadius)
  nonnegative(lowerRadius)
  nonnegative(margin)
  if (!Array.isArray(balls)) throw TypeError('Expected a list of balls')
  const bounds = Array.from(balls, ball => ({
    center: xyz(ball?.center),
    radius: nonnegative(ball.radius),
  }))

  const delta = sub(w, s)
  const span = number(Math.hypot(...delta))
  const scale = Math.max(upper, lower)
  const d = span / scale
  const sum = upper / scale + lower / scale
  const diff = (upper - lower) / scale
  if (d < Math.abs(diff) - eps || d > sum + eps) return { state: 'unreachable', arcs: [] }
  if (d <= Math.abs(diff) + eps || d >= sum - eps) return { state: 'degenerate', arcs: [] }

  const axis = divide(delta, span)
  const norm = number(Math.hypot(...g))
  if (norm === 0) return { state: 'undefined-guide', arcs: [] }
  const side = cross(axis, divide(g, norm))
  const sine = Math.hypot(...side)
  if (sine <= 1e-8) return { state: 'undefined-guide', arcs: [] }
  // A near-parallel guide amplifies roundoff along the axis. Rebuild the frame.
  const projected = cross(side, axis)
  const u = divide(projected, Math.hypot(...projected))
  const v = cross(axis, u)

  // Difference of squares for the axial offsets. Factored area for the radius.
  const q = diff / d
  const x = ((q * sum + d) / 2) * scale
  const y = ((q * sum - d) / 2) * scale
  const radius = (Math.sqrt((sum - d) * (sum + d) * (1 - q) * (1 + q)) / 2) * scale
  if (!(radius > 0)) throw RangeError('Rescale the arm to represent the bend radius')
  const center = s.map((p, i) => number(p + x * axis[i]))
  const frame = { center, radius, axis, u, v }
  let arcs = [[-pi, pi]]
  for (const ball of bounds) {
    arcs = limit(arcs, frame, ball, margin, s, upper, upperRadius, x)
    arcs = limit(arcs, frame, ball, margin, w, lower, lowerRadius, y)
    if (!arcs.length) break
  }
  return { state: arcs.length ? 'clear' : 'blocked', arcs, ...frame }
}

/** Reconstruct any candidate on the circle, including a rejected pose. */
export function elbowPoint(result, radians) {
  if (result?.state !== 'clear' && result?.state !== 'blocked') {
    throw RangeError('A defined elbow circle is required')
  }
  const c = xyz(result.center)
  const u = xyz(result.u)
  const v = xyz(result.v)
  const r = number(result.radius)
  if (r <= 0) throw RangeError('Use a positive bend radius')
  const a = Math.cos(number(radians))
  const b = Math.sin(radians)
  return c.map((x, i) => number(x + r * (u[i] * a + v[i] * b)))
}
