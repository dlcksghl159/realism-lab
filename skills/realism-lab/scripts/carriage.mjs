/** Rigid two-axle bodies following an open planar path in units of arc length.
 * Increasing station goes from the first vehicle towards the last.
 * Supply a local path without folds and extend it past the end axles.
 */
function requirePositive(x) {
  if (!Number.isFinite(x) || x <= 0) throw new RangeError('Expected a positive distance')
}
function read(path, s) {
  const p = path(s)
  if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1]))
    throw new RangeError('Path ends inside vehicle')
  return [p[0], p[1]]
}
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
export const offset = (pose, along, across = 0) => [
  pose.x + pose.c * along - pose.s * across,
  pose.z + pose.s * along + pose.c * across,
]

/** Root of a locally increasing function. Use an interpolated step with a
 * bisection fallback near the ends. Reject a sampled fold or missing bracket.
 */
function zero(value, low, high, tol) {
  let a = low,
    b = high,
    fa = value(a)
  if (Math.abs(fa) <= tol) return a
  let fb = value(b)
  if (fa > 0 || fb < -tol) throw new RangeError('No local root')
  if (Math.abs(fb) <= tol) return b
  for (let j = 0; j < 44; j++) {
    const u = -fa / (fb - fa)
    const t = a + (b - a) * (j % 3 === 2 && (u < 0.05 || u > 0.95) ? 0.5 : u)
    const f = value(t)
    if (f < fa - tol || f > fb + tol) throw new RangeError('Non-monotone local path')
    if (Math.abs(f) <= tol) return t
    if (f > 0) {
      b = t
      fb = f
    } else {
      a = t
      fa = f
    }
  }
  throw new RangeError('Distance solve failed')
}
export function axlePose(path, station, span, tolerance = 1e-6) {
  requirePositive(span)
  requirePositive(tolerance)
  if (!Number.isFinite(station) || tolerance >= span * 0.01) throw new RangeError('Station or tolerance')
  let a, b, d
  const half = zero(
    (h) => {
      a = read(path, station - h)
      b = read(path, station + h)
      d = gap(a, b)
      return d - span
    },
    span * 0.5,
    span * 0.75,
    tolerance,
  )
  // zero leaves its last accepted sample in a and b.
  const c = (b[0] - a[0]) / d,
    s = (b[1] - a[1]) / d
  return { station, half, x: (a[0] + b[0]) * 0.5, z: (a[1] + b[1]) * 0.5, c, s, angle: Math.atan2(s, c) }
}

/** front and back are distances from the axle midpoint to each pivot.
 * Each body faces towards decreasing station. The drawbar is free to rotate.
 */
export function convoy(path, station, bodies, link, tolerance = 1e-6) {
  requirePositive(link)
  requirePositive(tolerance)
  if (!Array.isArray(bodies) || !bodies.length || tolerance >= link * 0.01)
    throw new RangeError('Convoy settings')
  const out = []
  for (const car of bodies) {
    requirePositive(car.front)
    requirePositive(car.back)
    let pose
    const last = out.at(-1)
    if (!last) pose = axlePose(path, station, car.span, tolerance * 0.1)
    else {
      const nominal = last.station + bodies[out.length - 1].back + link + car.front
      const f = (s) => {
        pose = axlePose(path, s, car.span, tolerance * 0.1)
        return gap(last.rearPin, offset(pose, -car.front)) - link
      }
      const error = f(nominal)
      const r = link * 0.7
      if (Math.abs(error) > tolerance) {
        if (error > 0) zero(f, nominal - r, nominal, tolerance)
        else zero(f, nominal, nominal + r, tolerance)
      }
    }
    pose.frontPin = offset(pose, -car.front)
    pose.rearPin = offset(pose, car.back)
    out.push(pose)
  }
  return out
}
