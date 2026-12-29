/**
 * Approximate a short, fixed-topology position cache with additive morph targets.
 * Rows are packed xyz triples in the same vertex order. Fit offline, check on new
 * frames, and sample the actual imported mesh. No normals or topology changes.
 *
 * Choose orthogonal directions at the largest remaining whole-frame errors.
 * Return float32 deltas and weights in [0,1]. Weights do NOT sum to one.
 * Engines must evaluate base + sum(weight * delta) without renormalization.
 */
export function morphs(rows, limit = 8) {
  if (!Number.isInteger(limit) || limit < 1) throw RangeError('Use a positive shape budget')
  if (!Array.isArray(rows) || !rows.length) throw RangeError('Empty cache')
  const size = rows[0]?.length
  if (!Number.isSafeInteger(size) || !(size > 0) || size % 3 !== 0)
    throw RangeError('Expected xyz triples')
  for (const r of rows) {
    if (r?.length !== size) throw RangeError('Inconsistent sample size')
    for (const x of r)
      if (!Number.isFinite(x) || !Number.isFinite(Math.fround(x))) throw RangeError('Invalid position')
  }
  const dot = (x, y) => {
    let value = 0
    for (let j = 0; j < size; j++) value += x[j] * y[j]
    return value
  }
  const add = (x, y, s) => {
    for (let j = 0; j < size; j++) x[j] += s * y[j]
  }
  const rest = Float64Array.from(rows[0])
  const work = rows.map((row) => {
    const a = Float64Array.from(row)
    add(a, rest, -1)
    return a
  })
  const axes = [],
    selected = [],
    targets = [],
    coefficients = rows.map(() => [])
  let threshold = 0
  for (let i = 0; i < Math.min(size, rows.length - 1, limit); i++) {
    let error = 0,
      k = -1
    for (const [j, x] of work.entries()) {
      const d = dot(x, x)
      if (d > error) {
        k = j
        error = d
      }
    }
    if (error <= threshold) break
    if (i === 0) threshold = error * 1e-22
    const axis = work[k].slice()
    for (const b of axes) add(axis, b, -dot(b, axis))
    const length = Math.sqrt(dot(axis, axis))
    if (length * length <= threshold) break
    for (let j = 0; j < size; j++) axis[j] /= length
    const scores = work.map((x) => dot(axis, x))
    let min = 0,
      max = 0
    for (const score of scores) {
      min = Math.min(min, score)
      max = Math.max(max, score)
    }
    if (!(max > min)) break
    for (const [j, x] of work.entries()) {
      add(x, axis, -scores[j])
      coefficients[j].push((scores[j] - min) / (max - min))
    }
    add(rest, axis, min)
    axes.push(axis)
    selected.push(k)
    targets.push(Float32Array.from(axis, (v) => v * (max - min)))
  }
  const base = Float32Array.from(rest)
  if ([base, ...targets].some((r) => !r.every(Number.isFinite)))
    throw RangeError('Morph range exceeds float32')
  const weights = coefficients.map((r) => Float32Array.from(r))
  return { base, targets, weights, selected }
}

/**
 * Move the all-zero bind shape toward a representative, well-opened sample
 * without changing the animation. For each selected target replace (b,d,w)
 * with (b+d,-d,1-w). Inspect normals again in the destination renderer.
 */
export function rebase(model, sample) {
  const { base, targets, weights } = model
  if (!Number.isInteger(sample) || sample < 0 || sample >= weights.length)
    throw RangeError('Unknown sample')
  const b = Float64Array.from(base)
  const flip = Array.from(weights[sample], (x) => x > 0.5)
  const adjusted = targets.map((d, i) => {
    if (!flip[i]) return d.slice()
    for (let j = 0; j < b.length; j++) b[j] += d[j]
    return d.map((x) => -x)
  })
  const rest = Float32Array.from(b)
  if (!rest.every(Number.isFinite)) throw RangeError('Rebasing exceeded float32')
  return {
    ...model,
    base: rest,
    targets: adjusted,
    weights: weights.map((row) => row.map((x, i) => (flip[i] ? 1 - x : x))),
  }
}
