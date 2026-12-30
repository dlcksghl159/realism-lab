/** Horizontal world coordinates [right, forward]. Positive radians turn +Z toward +X.
 * This reports a first yaw, with no obstacles, acceleration limit or turn cost.
 * radius is a position tolerance in world units. align is an angle in radians.
 */
const finite = Number.isFinite
function pair(v) {
  if (!Array.isArray(v) || v.length !== 2 || !v.every(finite))
    throw new TypeError('Expected a finite [x, z] pair')
  return v
}
function basis(v, yaw) {
  if (!finite(yaw)) throw new TypeError('Expected a finite yaw in radians')
  const c = Math.cos(yaw),
    s = Math.sin(yaw)
  return pair([v[0] * c - v[1] * s, v[1] * c + v[0] * s])
}
function classify(right, forward, radius, align) {
  if (!finite(radius) || radius < 0) throw RangeError('Nonnegative position radius required')
  if (!finite(align) || align < 0 || align >= Math.PI / 2)
    throw RangeError('Choose an angle from 0 to less than pi/2')
  if (Math.hypot(right, forward) <= radius) return 'here'
  if (Math.abs(right) <= Math.abs(forward) * Math.tan(align)) return forward > 0 ? 'ahead' : 'either'
  return right > 0 ? 'R' : 'L'
}

/** For the camera and the vessel call this with their own world pivots and headings. */
export function firstTurn({
  pivot,
  heading = 0,
  target,
  velocity = [0, 0],
  after = 0,
  radius = 1e-10,
  align = 1e-12,
}) {
  pair(pivot)
  pair(target)
  pair(velocity)
  if (!finite(after) || after < 0) throw RangeError('Use a nonnegative delay')
  const delta = target.map((n, i) => n - pivot[i] + after * velocity[i])
  const [right, forward] = basis(delta, heading)
  const command = classify(right, forward, radius, align)
  const angle =
    command === 'here' || command === 'either'
      ? null
      : command === 'ahead'
        ? 0
        : Math.atan2(right, forward)
  return { command, angle, right, forward }
}

/** The lamp lies somewhere on a known WORLD ray. Probe first turns over a closed distance range.
 * A singleton at a boundary matters. Use returned targets for replay. This is floating-point sampling at cuts and between them.
 */
export function turnRange({ eye, ray, distances, pivot, heading = 0, radius = 1e-10, align = 1e-12 }) {
  pair(eye)
  pair(ray)
  pair(pivot)
  const [lo, hi] = pair(distances)
  if (lo < 0 || hi < lo) throw RangeError('Expected an ordered nonnegative range')
  const length = Math.hypot(...ray)
  if (!finite(length) || length <= 0) throw RangeError('Expected a nonzero ray')
  const axis = ray.map((v) => v / length)
  const d = basis(axis, heading)
  const offset = basis(
    eye.map((n, i) => n - pivot[i]),
    heading,
  )
  const cuts = new Set([lo, hi])
  const cut = (n) => {
    if (n > lo && n < hi) cuts.add(n)
  }
  // Boundary lines of the two alignment cones, and both coordinate axes.
  for (const slope of [-Math.tan(align), 0, Math.tan(align)]) {
    const drift = d[0] - slope * d[1]
    if (drift !== 0) cut((slope * offset[1] - offset[0]) / drift)
  }
  if (d[1] !== 0) cut(-offset[1] / d[1])
  // Intersections with the position disk. Include closest approach for a tangent.
  const scale = Math.hypot(...d)
  const closest = -(offset[0] * d[0] + offset[1] * d[1]) / (scale * scale)
  const lateral = Math.abs(offset[0] * d[1] - offset[1] * d[0]) / scale
  cut(closest)
  if (lateral < radius) {
    const h = (Math.sqrt(radius - lateral) * Math.sqrt(radius + lateral)) / scale
    cut(closest - h)
    cut(closest + h)
  }
  const ordered = [...cuts].sort((a, b) => a - b),
    byAction = new Map()
  function sample(distance, room) {
    const target = eye.map((n, i) => n + axis[i] * distance)
    const v = firstTurn({ pivot, heading, target, radius, align })
    const last = byAction.get(v.command)
    if (!last || last.room < room) byAction.set(v.command, { room, value: { distance, target, ...v } })
  }
  ordered.forEach((v, i) => {
    if (i) sample(ordered[i - 1] + 0.5 * (v - ordered[i - 1]), v - ordered[i - 1])
    sample(v, 0)
  })
  const examples = [...byAction.values()].map((v) => v.value).sort((a, b) => a.distance - b.distance)
  return { commands: examples.map((e) => e.command), examples, unambiguous: examples.length === 1 }
}
