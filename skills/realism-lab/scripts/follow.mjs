/**
 * A first-order camera on a piecewise moving target.
 * Keep coordinates in a fixed basis and use seconds throughout.
 * These functions handle one scalar axis. Split at collisions, cuts and turns.
 */
function weights(dt, halfLife) {
  if (!(Number.isFinite(dt) && dt >= 0 && Number.isFinite(halfLife) && halfLife > 0)) {
    throw new RangeError('Use a nonnegative duration and positive half-life')
  }
  const z = (Math.LN2 * dt) / halfLife
  if (z === 0) return [1, 1, 0.5]
  // Integral weights on the initial gap, velocity and acceleration.
  const f = -Math.expm1(-z) / z
  const g = z < 0.001 ? 0.5 + z * (-1 / 6 + z * (1 / 24 + z * (-1 / 120 + z / 720))) : (1 - f) / z
  return [Math.exp(-z), f, g]
}

// Advance one scalar toward a goal that traveled from start to end at a
// constant speed during seconds. Use equal endpoints for a stationary goal.
// Reinitialize x and both endpoints after a cut, cancel or new grab.
export function followLine(x, start, end, seconds, halfLife) {
  if (![x, start, end, seconds, halfLife].every(Number.isFinite) ||
      seconds < 0 || halfLife <= 0)
    throw new RangeError('Use finite positions, nonnegative time and positive half-life')
  if (seconds === 0 || (x === start && x === end)) return x

  const u = (seconds / halfLife) * Math.LN2
  const p = -Math.expm1(-u)
  // All three coefficients are nonnegative and sum to one. Scale extreme
  // inputs before taking differences, and keep roundoff inside the hull.
  const largest = Math.max(Math.abs(x), Math.abs(start), Math.abs(end))
  const scale = largest > 1e300 || largest < 1e-300 ? largest : 1
  const a = x / scale, b = start / scale, c = end / scale
  let result
  if (u < 0.5) {
    // Weight of the new endpoint. Direct subtraction loses a short step.
    let w
    if (u < 0.01) {
      w = u * (1/2 - u * (1/6 - u * (1/24 - u * (1/120 - u * (1/720 - u/5040)))))
    } else w = 1 - p / u
    result = a + ((p - w) * (b - a) + w * (c - a))
  } else {
    // Retain both a tiny memory of x and the trailing part of the ramp.
    const decay = Math.exp(-u)
    const trail = p * (halfLife / seconds) / Math.LN2
    result = decay * a + (trail - decay) * b + (1 - trail) * c
  }
  return Math.max(Math.min(x, start, end), Math.min(Math.max(x, start, end), result * scale))
}

// If the path is known, preserve the camera across changes in acceleration.
export function followArc({ x, v, c }, a, dt, halfLife) {
  if (![x, v, c, a].every(Number.isFinite)) throw new RangeError('Use finite state and acceleration')
  const [e, f, g] = weights(dt, halfLife)
  if (dt === 0) return { x, v, c }
  const next = x + dt * (v + 0.5 * a * dt)
  return { x: next, v: v + a * dt, c: next - (e * (x - c) + dt * (v * f + dt * a * g)) }
}

// Free travel under a single shared acceleration limit. Consume the ramp and
// the coast separately. Resolve actual contacts before committing a free path.
export function steer(states, goal, limit, dt, halfLife) {
  if (
    !Array.isArray(states) ||
    !states.length ||
    goal?.length !== states.length ||
    ![limit, ...goal].every(Number.isFinite) ||
    !(limit > 0)
  )
    throw new RangeError('Use one finite target speed per axis and a positive limit')
  const delta = states.map((s, i) => goal[i] - s.v)
  const reach = Math.hypot(...delta) / limit
  if (!Number.isFinite(reach)) throw new RangeError('Rescale the speed and acceleration')
  const ramp = Math.min(dt, reach)
  return states.map((s, i) => {
    let next = followArc(s, reach > 0 ? delta[i] / reach : 0, ramp, halfLife)
    if (reach <= dt) next = followArc({ ...next, v: goal[i] }, 0, dt - ramp, halfLife)
    return next
  })
}
