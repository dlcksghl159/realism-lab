/** Horizontal world coordinates [right, forward]. Positive radians turn +Z toward +X.
 * This reports a first yaw, with no obstacles, acceleration limit or turn cost.
 * slack is a tolerance in world units in each local component, not an angle.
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
function classify(right, forward, slack) {
  if (!finite(slack) || slack < 0) throw RangeError('Nonnegative component tolerance required')
  if (right > slack) return 'R'
  if (right < -slack) return 'L'
  if (forward > slack) return 'ahead'
  return forward < -slack ? 'either' : 'here'
}

/** For the camera and the vessel call this with their own world pivots and headings. */
export function firstTurn({ pivot, heading = 0, target, velocity = [0, 0], after = 0, slack = 1e-10 }) {
  pair(pivot)
  pair(target)
  pair(velocity)
  if (!finite(after) || after < 0) throw RangeError('Use a nonnegative delay')
  const delta = target.map((n, i) => n - pivot[i] + after * velocity[i])
  const [right, forward] = basis(delta, heading)
  const command = classify(right, forward, slack)
  const angle =
    command === 'here' || command === 'either'
      ? null
      : command === 'ahead'
        ? 0
        : Math.atan2(right, forward)
  return { command, angle, right, forward }
}

/** The lamp lies somewhere on a known WORLD ray. Enumerate first turns over a closed distance range.
 * A singleton at a boundary matters. Includes the exact abeam and forward line cases.
 */
export function turnRange({ eye, ray, distances, pivot, heading = 0, slack = 1e-10 }) {
  pair(eye)
  pair(ray)
  pair(pivot)
  const [lo, hi] = pair(distances)
  if (lo < 0 || hi < lo) throw RangeError('Expected an ordered nonnegative range')
  const length = Math.hypot(...ray)
  if (!finite(length) || length <= 0) throw RangeError('Expected a nonzero ray')
  const d = basis(
    ray.map((v) => v / length),
    heading,
  )
  const offset = basis(
    eye.map((n, i) => n - pivot[i]),
    heading,
  )
  const cuts = new Set([lo, hi])
  for (let i = 0; i < 2; i++) {
    if (d[i] === 0) continue
    for (const boundary of [-slack, 0, slack]) {
      const distance = (boundary - offset[i]) / d[i]
      if (distance > lo && distance < hi) cuts.add(distance)
    }
  }
  const ordered = [...cuts].sort((a, b) => a - b),
    examples = []
  function sample(distance) {
    const [right, forward] = pair(offset.map((n, i) => n + d[i] * distance))
    const command = classify(right, forward, slack)
    if (!examples.some((v) => v.command === command))
      examples.push({ distance, command, right, forward })
  }
  ordered.forEach((v, i) => {
    if (i) sample(ordered[i - 1] + 0.5 * (v - ordered[i - 1]))
    sample(v)
  })
  return { commands: examples.map((e) => e.command), examples, unambiguous: examples.length === 1 }
}
