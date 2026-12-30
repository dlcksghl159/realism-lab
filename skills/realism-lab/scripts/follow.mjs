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

// Use this when all you have is the last and current resolved positions.
export function followLine(camera, x0, x1, dt, halfLife) {
  if (![camera, x0, x1].every(Number.isFinite)) throw new RangeError('Use finite coordinates')
  const [e, f] = weights(dt, halfLife)
  if (dt === 0) return camera
  return x1 - e * (x0 - camera) - f * (x1 - x0)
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
