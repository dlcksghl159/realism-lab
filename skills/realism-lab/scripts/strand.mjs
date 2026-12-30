/**
 * A pinned strand of point masses and compliant distance constraints.
 * Consistent metres, kilograms, seconds. Use XY or XYZ throughout.
 * This is a diagnostic reference. No twist, bend, collision or gameplay forces.
 */
export function strand(points, masses, compliance = 0) {
  const dims = points?.[0]?.length
  const n = points?.length
  if (![2, 3].includes(dims) || n < 2 || n !== masses?.length + 1)
    throw new RangeError('Give one mass for each free point after the root')
  if (!Number.isFinite(compliance) || compliance < 0)
    throw new RangeError('Use nonnegative compliance in metres per newton per edge')
  function vector(p) {
    if (p?.length !== dims || !Array.from(p).every(Number.isFinite))
      throw new RangeError('Use finite vectors of the same dimension')
    return Array.from(p)
  }
  const pos = Array.from(points, vector)
  const vel = pos.map(() => Array(dims).fill(0))
  const w = [
    0,
    ...Array.from(masses, (m) => {
      if (!Number.isFinite(m) || m <= 0 || !Number.isFinite(1 / m))
        throw new RangeError('Use positive finite masses')
      return 1 / m
    }),
  ]
  const norm = pos.slice(1).map((p, i) => p.map((x, j) => x - pos[i][j]))
  const rest = norm.map((d) => {
    const length = Math.hypot(...d)
    if (!Number.isFinite(length) || length <= 0) throw new RangeError('Separate adjacent points')
    for (let j = 0; j < dims; j++) d[j] /= length
    return length
  })
  const previous = pos.map((p) => p.slice())
  const lambda = new Float64Array(n - 1)
  function sweep(alpha) {
    for (let i = 0; i < n - 1; i++) {
      const a = pos[i],
        b = pos[i + 1],
        direction = norm[i]
      let r2 = 0
      for (let j = 0; j < dims; j++) r2 += (b[j] - a[j]) ** 2
      const length = Math.sqrt(r2)
      // If the two points coincide, reuse the last resolved direction.
      if (length > 1e-12 * rest[i]) {
        for (let j = 0; j < dims; j++) direction[j] = (b[j] - a[j]) / length
      }
      const increment = (rest[i] - length - alpha * lambda[i]) / (w[i] + w[i + 1] + alpha)
      lambda[i] += increment
      for (let j = 0; j < dims; j++) {
        const delta = increment * direction[j]
        a[j] -= w[i] * delta
        b[j] += w[i + 1] * delta
      }
    }
  }
  // pin(fraction) returns the root at a fraction of THIS time interval.
  // acceleration is uniform. drag is a velocity loss rate in inverse seconds.
  function step(seconds, pin, acceleration, { substeps = 1, passes = 1, drag = 0 } = {}) {
    if (!(Number.isFinite(seconds) && seconds > 0 && Number.isFinite(drag) && drag >= 0))
      throw new RangeError('Use a positive interval and a nonnegative damping rate')
    if (![passes, substeps].every((k) => Number.isSafeInteger(k) && k > 0))
      throw new RangeError('Use positive integer pass and substep counts')
    const h = seconds / substeps
    const alpha = compliance / (h * h)
    if (!Number.isFinite(alpha)) throw new RangeError('Rescale the interval or compliance')
    const g = vector(acceleration)
    const fade = Math.exp(-drag * h)
    for (let k = 1; k <= substeps; k++) {
      const root = vector(pin(k / substeps))
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < dims; j++) {
          previous[i][j] = pos[i][j]
          if (i === 0) pos[i][j] = root[j]
          else pos[i][j] += h * (fade * vel[i][j] + h * g[j])
        }
      }
      lambda.fill(0)
      for (let pass = 0; pass < passes; pass++) sweep(alpha)
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < dims; j++) vel[i][j] = (pos[i][j] - previous[i][j]) / h
      }
    }
  }
  // Translation across an edit or cut. Never integrate the jump as motion.
  function relocate(root, stop = false) {
    const delta = vector(root).map((x, j) => x - pos[0][j])
    for (let i = 0; i < n; i++)
      for (let j = 0; j < dims; j++) {
        pos[i][j] += delta[j]
        if (stop) vel[i][j] = 0
      }
  }
  // The caller can inspect pos and vel until the next step.
  return { pos, vel, rest: Object.freeze(rest), step, relocate }
}
