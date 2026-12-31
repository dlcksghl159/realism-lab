/**
 * Read motion in a height pass along a straight line. Metres, seconds, radians.
 * XZ directions and wavelengths match swell.mjs. Assumes random independent
 * phases, linear displacement and an isotropic spatial filter before slicing.
 */
export function encounter(
  rows,
  {
    axis = [1, 0],
    velocity = [0, 0],
    sigma = 0,
    gravity = 9.81,
    spacing = 0,
    step = 0,
    margin = 0.1,
  } = {},
) {
  const finite = Number.isFinite
  const pair = (v) => Array.isArray(v) && v.length === 2 && finite(v[0]) && finite(v[1])
  if (
    !Array.isArray(rows) ||
    !pair(axis) ||
    !pair(velocity) ||
    ![sigma, gravity, spacing, step, margin].every(finite) ||
    sigma < 0 ||
    gravity <= 0 ||
    spacing < 0 ||
    step < 0 ||
    margin < 0
  )
    throw RangeError('Check the axes, times, lengths and gravity')
  const mag = Math.hypot(...axis)
  if (!finite(mag) || mag === 0) throw RangeError('Choose a nonzero screen axis')
  const [x, z] = axis.map((c) => c / mag)
  let energy = 0,
    base = 0,
    across = 0,
    drift = 0,
    squared = 0,
    numerator = 0
  let spaceRisk = false,
    timeRisk = false
  const response = (k, d) => (k === 0 ? 0 : !d || k * d === 0 ? k : Math.sin(k * d) / d)
  for (const { length, amplitude, direction = [1, 0], omega: given, steepness = 0 } of rows) {
    if (
      !pair(direction) ||
      ![length, amplitude].every(finite) ||
      length <= 0 ||
      amplitude < 0 ||
      steepness !== 0
    )
      throw RangeError('Use linear components with positive wavelength and nonnegative amplitude')
    const n = Math.hypot(...direction)
    const k = (2 * Math.PI) / length
    const omega = given === undefined ? Math.sqrt(gravity * k) : given
    if (!finite(n) || n <= 0 || !finite(omega) || omega <= 0 || !finite(k))
      throw RangeError('Check direction and frequency')
    const [dx, dz] = direction.map((c) => c / n)
    const E = 0.5 * amplitude ** 2 * Math.exp(-((sigma * k) ** 2))
    if (!finite(E)) throw RangeError('Rescale the wave energy')
    if (E === 0) continue
    const right = k * (x * dx + z * dz)
    const travel = k * (dx * velocity[0] + dz * velocity[1])
    const seen = omega - travel
    energy += E
    base += E * omega * k
    across += E * omega * right
    squared += E * right * right
    drift += E * right * travel
    numerator += E * response(right, spacing) * response(seen, step)
    spaceRisk ||= Math.abs(right) * spacing >= Math.PI
    timeRisk ||= Math.abs(seen) * step >= Math.PI
  }
  const sign = (value) =>
    value === null || value === 0 || Math.abs(value) < margin ? 0 : Math.sign(value)
  const scale = (amount) => (base > 0 ? amount / base : null)
  const fixed = scale(across),
    moving = scale(across - drift),
    sampled = spacing || step ? scale(numerator) : moving
  const zeroSpeed = squared > 0 ? across / squared : null
  if (
    ![energy, base, across, drift, squared, numerator, fixed, moving, sampled, zeroSpeed].every(
      (y) => y === null || finite(y),
    )
  )
    throw RangeError('Rescale the inputs')
  // zeroSpeed is for a pure camera move ALONG axis. At a perpendicular
  // velocity the same offset need not vanish. Signs are cue directions.
  return {
    height: 4 * Math.sqrt(energy),
    fixed,
    moving,
    sampled,
    zeroSpeed,
    fixedSign: sign(fixed),
    movingSign: sign(moving),
    sampledSign: sign(sampled),
    spaceRisk,
    timeRisk,
  }
}
