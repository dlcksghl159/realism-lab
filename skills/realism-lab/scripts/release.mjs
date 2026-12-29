/** Particle motion after release. World vectors are [x,y,z]. Use seconds,
 * one consistent length unit and drag in inverse seconds. No collisions.
 */
function vector(a) {
  if (a?.length !== 3 || !Number.isFinite(a[0]) || !Number.isFinite(a[1]) || !Number.isFinite(a[2]))
    throw RangeError('Expected three finite coordinates')
  return [a[0], a[1], a[2]]
}
const zero = [0, 0, 0]

// at(t) must sample a single continuous motion. Reused return buffers are OK.
// Choose past or future explicitly on one side of a change of velocity.
export function release(at, time, { step = 0.001, side = 'both', inherit = 1, kick = zero } = {}) {
  if (
    typeof at !== 'function' ||
    ![time, step, inherit].every(Number.isFinite) ||
    !(step > 0) ||
    !['both', 'past', 'future'].includes(side)
  )
    throw RangeError('Invalid release settings')
  const before = side === 'future' ? time : time - step
  const after = side === 'past' ? time : time + step
  if (
    !(after > before) ||
    !Number.isFinite(after - before) ||
    (before === time && side !== 'future') ||
    (after === time && side !== 'past')
  )
    throw RangeError('Rebase the sample times')
  const impulse = vector(kick)
  const p = vector(at(before))
  const position = before === time ? p : vector(at(time))
  const q = after === time ? position : vector(at(after))
  const velocity = vector(p.map((x, i) => ((q[i] - x) / (after - before)) * inherit + impulse[i]))
  return { time, position, velocity }
}

// Solve dv/dt = gravity + drag * (wind - v), with constant inputs.
// A negative age means the caller should still draw the attached object.
export function fly(start, time, { gravity = zero, drag = 0, wind = zero } = {}) {
  const age = time - start?.time
  if (![start?.time, time, age, drag, age * drag].every(Number.isFinite) || drag < 0)
    throw RangeError('Invalid flight settings')
  const p = vector(start.position),
    v = vector(start.velocity),
    a = vector(gravity),
    w = vector(wind)
  if (age < 0) return null
  if (age === 0) return { position: p, velocity: v }
  const x = age * drag
  const blend = -Math.expm1(-x)
  // Integrals of the decaying initial velocity, wind and acceleration.
  // For small x, (age - integral)/drag subtracts two nearly equal values.
  const integral = x === 0 ? age : age * (blend / x)
  const force =
    x < 0.01
      ? age *
        age *
        (1 / 2 +
          x * (-1 / 6 + x * (1 / 24 + x * (-1 / 120 + x * (1 / 720 + x * (-1 / 5040 + x / 40320))))))
      : (age - integral) / drag
  const carried = x < 0.01 ? force * drag : age - integral
  const position = p.map((v0, i) => v0 + v[i] * integral + w[i] * carried + a[i] * force)
  const velocity = v.map((v0, i) => v0 * Math.exp(-x) + w[i] * blend + a[i] * integral)
  return { position: vector(position), velocity: vector(velocity) }
}
