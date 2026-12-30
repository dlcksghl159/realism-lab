/**
 * Sample a horizontally displaced wave in a side view or a 3D scene.
 * Right-handed XYZ, Y up. Use local metres, seconds and radians.
 * "label" follows a mesh vertex. "at" asks what is under a world point.
 * A visual surface and its velocity do not model the forces on a hull.
 */
export function swell(rows, gravity = 9.81) {
  if (!Array.isArray(rows) || !Number.isFinite(gravity) || gravity <= 0) {
    throw new RangeError('Use wave descriptions and positive gravity')
  }
  let compression = 0,
    slope = 0
  const waves = Object.freeze(
    rows.map((row) => {
      const { length, amplitude, steepness, direction = [1, 0], phase = 0 } = row
      if (
        direction?.length !== 2 ||
        ![length, amplitude, steepness, phase, ...direction].every(Number.isFinite) ||
        length <= 0 ||
        amplitude < 0
      ) {
        throw new RangeError('Use positive wavelengths, nonnegative amplitudes and XZ directions')
      }
      const n = Math.hypot(...direction)
      const k = (2 * Math.PI) / length
      const omega = row.omega === undefined ? Math.sqrt(gravity * k) : row.omega
      if (n === 0 || ![n, k, omega, steepness / k].every(Number.isFinite)) {
        throw new RangeError('Use a nonzero direction and a finite frequency and wave number')
      }
      compression += Math.abs(steepness)
      slope += amplitude * k
      return Object.freeze({
        k,
        omega,
        phase,
        amplitude,
        steepness,
        dx: direction[0] / n,
        dz: direction[1] / n,
      })
    }),
  )
  // This sufficient bound gives a one-to-one horizontal map, even on crossing seas.
  if (!(compression < 1 && Number.isFinite(slope))) {
    throw new RangeError('Keep the sum of absolute steepnesses below one and use finite slopes')
  }

  function sample(u, v, t) {
    let x = u,
      y = 0,
      z = v,
      xx = 1,
      xz = 0,
      zz = 1,
      yu = 0,
      yv = 0,
      vx = 0,
      vy = 0,
      vz = 0
    for (const w of waves) {
      const { dx, dz, k, omega, amplitude, steepness } = w
      const theta = k * (dx * u + dz * v) - omega * t + w.phase
      const sn = Math.sin(theta),
        cs = Math.cos(theta)
      const stretch = steepness * cs,
        shift = (-steepness / k) * sn,
        g = -amplitude * k * sn
      x += shift * dx
      y += amplitude * cs
      z += shift * dz
      xx -= stretch * dx * dx
      xz -= stretch * dx * dz
      zz -= stretch * dz * dz
      yu += g * dx
      yv += g * dz
      vx += (omega / k) * stretch * dx
      vy += omega * amplitude * sn
      vz += (omega / k) * stretch * dz
    }
    const det = xx * zz - xz * xz
    if (!(det > 0)) throw new RangeError('Ill-conditioned wave query. Reduce steepness or rescale.')
    return { u, v, x, y, z, xx, xz, zz, yu, yv, det, vx, vy, vz }
  }

  function unpack(q) {
    const { u, v, x, y, z, xx, xz, zz, yu, yv, det, vx, vy, vz } = q
    const gx = (zz * yu - xz * yv) / det,
      gz = (xx * yv - xz * yu) / det
    const d = Math.hypot(gx, 1, gz)
    const rise = vy - gx * vx - gz * vz
    if (![x, y, z, d, rise].every(Number.isFinite))
      throw new RangeError('Rescale the wave or local origin')
    // At a moving horizontal point, add gx*xSpeed + gz*zSpeed to rise.
    return {
      u,
      v,
      x,
      y,
      z,
      normal: [-gx / d, 1 / d, -gz / d],
      gradient: [gx, gz],
      velocity: [vx, vy, vz],
      rise,
    }
  }
  const finite = (...args) => {
    if (!args.every(Number.isFinite)) throw new RangeError('Use finite position and time')
  }
  function label(u, v, t) {
    finite(u, v, t)
    return unpack(sample(u, v, t))
  }

  // Tolerance applies to both the horizontal residual and a conservative
  // vertical error bound in exact arithmetic. Check "ok" before using the result.
  function at(x, z, t, { tolerance = 1e-7, steps = 24 } = {}) {
    finite(x, z, t, tolerance)
    if (!(tolerance > 0 && Number.isSafeInteger(steps) && steps >= 0))
      throw new RangeError('Use a positive tolerance and nonnegative integer step limit')
    let q = sample(x, z, t),
      evaluations = 1
    for (let i = 0; ; i++) {
      const a = q.x - x,
        b = q.z - z
      const residual = Math.hypot(a, b)
      const heightBound = (slope * residual) / (1 - compression)
      const ok = Math.max(residual, heightBound) <= tolerance
      if (ok || i === steps) return { ...unpack(q), ok, steps: i, evaluations, residual, heightBound }
      // Near a sharp crest the map can be one-to-one and still turn a
      // small world error into a huge move. Try successively shorter steps.
      const du = (q.zz * a - q.xz * b) / q.det
      const dv = (q.xx * b - q.xz * a) / q.det
      let next
      for (let f = 1; f >= 1 / 256; f *= 0.5) {
        const candidate = sample(q.u - du * f, q.v - dv * f, t)
        evaluations++
        if (Math.hypot(candidate.x - x, candidate.z - z) <= (1 - 0.25 * f) * residual) {
          next = candidate
          break
        }
      }
      // A fixed-point step contracts the residual to at most S times
      // its previous value, with S the sum of absolute steepnesses.
      if (!next) {
        next = sample(q.u - a, q.v - b, t)
        evaluations++
      }
      q = next
    }
  }
  return Object.freeze({ waves, compression, slope, label, at })
}

// Upper bound in exact arithmetic for the height missed by linear
// interpolation on one horizontal chord of a swell() surface. Inputs are
// solutions sea.at(...), queried at the same time and on the same line.
// h is the distance in the XZ plane between the requested points, in metres.
export function chordBound(sea, time, h, a, b) {
  if (!a?.ok || !b?.ok || !(h > 0 && Number.isFinite(h) && Number.isFinite(time)))
    throw new RangeError('Use two converged samples, one time and a positive span')
  // The norm of the inverse horizontal Jacobian is globally at most L.
  const S = sea.compression,
    L = 1 / (1 - S)
  let inv = L,
    curvature = 0
  const phases = sea.waves.map(({ dx, dz, k, omega, amplitude, steepness, phase }) => {
    const at = (q) => k * (dx * q.u + dz * q.v) - omega * time + phase
    const x = at(a),
      y = at(b),
      c = Math.cos(x),
      d = Math.cos(y)
    return {
      dx,
      dz,
      k,
      amplitude,
      r: Math.abs(steepness),
      high: steepness >= 0 ? Math.max(c, d) : Math.max(-c, -d),
      absCos: Math.max(Math.abs(c), Math.abs(d)),
      absSin: Math.max(Math.abs(Math.sin(x)), Math.abs(Math.sin(y))),
    }
  })
  // From the nearer endpoint, bound horizontal travel in label space.
  // Bound sine and cosine on that interval by their 1-Lipschitz property.
  // The next round uses the improved bound on the inverse Jacobian.
  for (let step = 0; step < 3; step++) {
    const distance = (inv * h) / 2 + L * Math.max(a.residual, b.residual)
    let xx = 1,
      xz = 0,
      zz = 1,
      G = 0,
      H = 0,
      F = 0
    for (const { dx, dz, k, r, amplitude, high, absCos, absSin } of phases) {
      const drift = k * distance
      const contraction = r * Math.min(1, high + drift)
      xx -= contraction * dx * dx
      xz -= contraction * dx * dz
      zz -= contraction * dz * dz
      const sn = Math.min(1, absSin + drift)
      G += amplitude * k * sn
      H += amplitude * k * k * Math.min(1, absCos + drift)
      F += r * k * sn
    }
    const floor = (xx + zz - Math.hypot(xx - zz, 2 * xz)) / 2
    inv = Math.min(inv, 1 / Math.max(1 - S, floor))
    curvature = (H + G * F * inv) * inv * inv
  }
  const bound = (curvature * h * h) / 8 + Math.max(a.heightBound, b.heightBound)
  if (!Number.isFinite(bound)) throw new RangeError('Rescale the scene or reduce steepness')
  return bound
}

// Endpoint estimate only. A crest can fit entirely between the two samples.
// Use for display decisions, with a separate measurement on your scene.
export function slopeEstimate(a, b, h, dx = 1, dz = 0) {
  if (
    !a?.ok ||
    !b?.ok ||
    !(h > 0 && Number.isFinite(h)) ||
    Math.abs(Math.hypot(dx, dz) - 1) > 1e-8 ||
    ![dx, dz].every(Number.isFinite)
  )
    throw new RangeError('Use two converged samples, a positive span and a unit direction')
  const slope = (q) => q.gradient[0] * dx + q.gradient[1] * dz
  const chord = (b.y - a.y) / h
  return (Math.max(Math.abs(slope(a) - chord), Math.abs(slope(b) - chord)) * h) / 4
}
