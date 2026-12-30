/**
 * Critically damped motion along one scalar axis. Times in seconds.
 * Advance to the input timestamp with the OLD goal before retargeting.
 * Keep logical state, focus and clickable areas independent of this ornament.
 */
function validateResponse(x, v, target, omega) {
  if (![x, v, target, omega].every(Number.isFinite) || omega <= 0)
    throw new RangeError('Use finite position, velocity and goal with a positive angular frequency')
}

// Solution to e'' + 2 omega e' + omega² e = 0 for e = x - target.
// Hold the target fixed over this interval. Preserve both state variables.
export function critical({ x, v }, target, omega, seconds) {
  validateResponse(x, v, target, omega)
  if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Use a nonnegative interval')
  if (seconds === 0) return { x, v }
  const d = x - target
  const rate = v + omega * d
  const u = omega * seconds
  const decay = Math.exp(-u)
  if (decay === 0) return { x: target, v: 0 }
  // Avoid subtracting nearly equal large coordinates at the start of a move.
  const pos =
    u < 0.5
      ? x + (Math.expm1(-u) + u * decay) * d + v * seconds * decay
      : target + (d + rate * seconds) * decay
  const speed = (v - u * rate) * decay
  if (!Number.isFinite(pos) || !Number.isFinite(speed)) throw new RangeError('Rescale the motion')
  return { x: pos, v: speed }
}

// Project the incoming speed onto the interval giving a monotone approach.
// Apply once when the goal changes. A reversal can still require a velocity cut.
export function approach({ x, v }, target, omega) {
  validateResponse(x, v, target, omega)
  const limit = omega * (target - x)
  return { x, v: Math.min(Math.max(0, limit), Math.max(Math.min(0, limit), v)) }
}

// First strictly future turning point under an unchanged goal, or null.
// An extreme can occur between rendered samples even at high frame rates.
export function firstTurn({ x, v }, target, omega) {
  validateResponse(x, v, target, omega)
  const rate = v + omega * (x - target)
  if (!rate || Math.sign(rate) !== Math.sign(v)) return null
  const seconds = v / rate / omega
  return { seconds, x: critical({ x, v }, target, omega, seconds).x }
}
// Lock an ornament to the line segment between two fixed points. The same
// critical update is applied to each axis, using the same omega on every axis.
// Project the incoming velocity onto the allowed segment of velocity vectors.
export function alongSegment(position, velocity, target, omega) {
  const n = position?.length
  if (![2, 3].includes(n) || velocity?.length !== n || target?.length !== n)
    throw new RangeError('Use matching 2D or 3D vectors')
  let r2 = 0,
    product = 0
  const ray = []
  for (let j = 0; j < n; j++) {
    validateResponse(position[j], velocity[j], target[j], omega)
    const d = target[j] - position[j]
    r2 += d * d
    product += d * velocity[j]
    ray.push(d)
  }
  if (!Number.isFinite(r2) || !Number.isFinite(product)) throw new RangeError('Rescale the motion')
  if (r2 === 0 || product <= 0) return ray.map(() => 0)
  const scale = Math.min(omega, product / r2)
  return ray.map((d) => d * scale)
}
