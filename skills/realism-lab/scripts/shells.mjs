/** Conservative radial interval for a rigid triangle soup.
 * All positions and the pivot are in the same space and units.
 * supply at least a small absolute tolerance for float and import errors.
 * No translations, nonuniform scale, skinning or morph targets after measurement.
 */
export function radialBounds(positions, indices, center, margin, skip = () => false) {
  if (
    !positions ||
    !indices ||
    positions.length % 3 ||
    indices.length % 3 ||
    center?.length !== 3 ||
    !Array.from(center).every(Number.isFinite) ||
    !Number.isFinite(margin) ||
    margin <= 0
  )
    throw RangeError('Expected xyz, triangle indices, pivot and positive margin')
  let coarse = Infinity,
    coarseFace = -1,
    inner = Infinity,
    outer = 0,
    kept = 0,
    omitted = 0,
    loFace = -1,
    hiFace = -1
  const r = new Float64Array(9)
  for (let k = 0; k < indices.length; k += 3) {
    for (let j = 0; j < 3; j++) {
      const index = indices[k + j]
      if (!Number.isSafeInteger(index) || index < 0 || index >= positions.length / 3)
        throw RangeError('Invalid vertex')
      for (let a = 0; a < 3; a++) {
        const p = positions[3 * index + a]
        if (!Number.isFinite(p)) throw RangeError('Invalid coordinate')
        r[j * 3 + a] = p - center[a]
      }
    }
    if (skip(k / 3, indices[k], indices[k + 1], indices[k + 2])) {
      omitted++
      continue
    }
    kept++
    const x = r[0] + r[3] + r[6],
      y = r[1] + r[4] + r[7],
      z = r[2] + r[5] + r[8]
    const len = Math.hypot(x, y, z)
    if (!Number.isFinite(len)) throw RangeError('Overflow')
    // Any unit direction provides a lower bound via the smallest signed projection.
    const nx = len ? x / len : 0,
      ny = len ? y / len : 0,
      nz = len ? z / len : 0
    let foot = Infinity
    for (let j = 0; j < 9; j += 3) {
      const projection = r[j] * nx + r[j + 1] * ny + r[j + 2] * nz
      const radius = Math.hypot(r[j], r[j + 1], r[j + 2])
      if (!Number.isFinite(projection + radius)) throw RangeError('Overflow')
      foot = Math.min(foot, projection)
      if (radius > outer || hiFace === -1) {
        outer = radius
        hiFace = k / 3
      }
    }
    if (foot < coarse) {
      coarse = foot
      coarseFace = k / 3
    }
    // A large triangle on a plinth may span the axis but stay far below the pivot.
    // Its enclosing box gives an independent lower bound for all points inside it.
    let box2 = 0
    for (let a = 0; a < 3; a++) {
      const low = Math.min(r[a], r[a + 3], r[a + 6])
      const high = Math.max(r[a], r[a + 3], r[a + 6])
      box2 += Math.max(0, low, -high) ** 2
    }
    if (!Number.isFinite(box2)) throw RangeError('Overflow')
    const bound = Math.max(foot, Math.sqrt(box2))
    if (bound < inner) {
      inner = bound
      loFace = k / 3
    }
  }
  if (!kept || !Number.isFinite(outer + margin)) throw RangeError('Empty or invalid mesh')
  return {
    coarse: Math.max(0, coarse - margin),
    coarseFace,
    inner: Math.max(0, inner - margin),
    outer: outer + margin,
    kept,
    omitted,
    loFace,
    hiFace,
  }
}

/** A positive result separates two shells under every common-center rotation.
 * Zero or negative gives no answer about intersection.
 */
export function radialGap(inside, outside) {
  const a = inside?.outer,
    b = outside?.inner
  if (![a, b].every((n) => Number.isFinite(n) && n >= 0)) throw RangeError('Invalid intervals')
  return b - a
}
