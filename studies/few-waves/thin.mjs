/* A small selection of independent linear waves for a displacement shader.
 * Fit once per design, offline. Preserves listed moments, not a rendered pose.
 * The public rows use metres and seconds. Direction is a world XZ vector.
 */
const TAU = 2 * Math.PI
const finite = Number.isFinite
const bound = (condition, msg) => {
  if (!condition) throw new RangeError(msg)
}

function safe(i) {
  const { length, amplitude, omega: supplied, direction = [1, 0], steepness = 0 } = i
  bound(
    Array.isArray(direction) &&
      direction.length === 2 &&
      direction.every(finite) &&
      [length, amplitude].every(finite) &&
      length > 0 &&
      amplitude >= 0 &&
      steepness === 0,
    'Choose linear waves with nonnegative amplitudes',
  )
  const n = Math.hypot(...direction),
    k = TAU / length,
    omega = supplied === undefined ? Math.sqrt(9.81 * k) : supplied
  const energy = (amplitude * amplitude) / 2
  bound(
    finite(n) &&
      n > 0 &&
      finite(k) &&
      finite(omega) &&
      omega > 0 &&
      finite(energy) &&
      finite(k * k) &&
      k * k > 0 &&
      finite(k * omega) &&
      k * omega > 0 &&
      (energy > 0 || amplitude === 0),
    'Check direction, scale and frequency',
  )
  return { k, omega, energy, dx: direction[0] / n, dz: direction[1] / n }
}

function column({ k, omega, dx, dz }, sigmas) {
  const a = omega * k,
    x = k * dx,
    z = k * dz
  const v = [1, a, a * dx, a * dz, x * x, x * z, z * z]
  const out = []
  for (const s of sigmas) {
    const t = Math.exp(-((s * k) ** 2))
    for (const x of v) out.push(t * x)
  }
  return out
}

function features(items, m) {
  const sums = new Float64Array(m)
  for (const { energy, f } of items) for (let j = 0; j < m; ++j) sums[j] += energy * f[j]
  return sums
}

function scales(sums) {
  const t = []
  for (let j = 0; j < sums.length; j += 7) {
    const a = sums[j],
      b = sums[j + 1],
      q = sums[j + 4] + sums[j + 6]
    bound(
      [a, b, q].every((v) => finite(v) && v > 0),
      'No usable energy at a requested scale',
    )
    t.push(a, b, b, b, q, q, q)
  }
  return t
}

// The m rows have m+1 columns. Eliminate with full pivoting. A dependence
// among fewer columns is enough, so extra free coefficients can stay zero.
function dependence(items, m) {
  const n = m + 1,
    A = new Float64Array(m * n),
    seq = Array.from({ length: n }, (_, j) => j)
  for (let i = 0; i < m; ++i) {
    let largest = 0
    for (let j = 0; j < n; ++j) largest = Math.max(largest, Math.abs(items[j].f[i]))
    if (largest) for (let j = 0; j < n; ++j) A[i * n + j] = items[j].f[i] / largest
  }
  let pivots = 0
  for (let r = 0; r < m; ++r) {
    let y = -1,
      x = -1,
      largest = 5e-14
    for (let i = r; i < m; ++i) {
      for (let j = r; j < n; ++j) {
        const value = Math.abs(A[i * n + j])
        if (value > largest) {
          largest = value
          y = i
          x = j
        }
      }
    }
    if (y < 0) break
    if (y !== r)
      for (let j = r; j < n; ++j) {
        const a = A[r * n + j]
        A[r * n + j] = A[y * n + j]
        A[y * n + j] = a
      }
    if (x !== r) {
      const z = seq[x]
      seq[x] = seq[r]
      seq[r] = z
      for (let i = 0; i < m; ++i) {
        const a = A[i * n + r]
        A[i * n + r] = A[i * n + x]
        A[i * n + x] = a
      }
    }
    for (let i = r + 1; i < m; ++i) {
      const amount = A[i * n + r] / A[r * n + r]
      for (let j = r + 1; j < n; ++j) A[i * n + j] -= amount * A[r * n + j]
    }
    ++pivots
  }
  const z = new Float64Array(n)
  z[seq[pivots]] = 1
  for (let i = pivots - 1; i >= 0; --i) {
    let sum = 0
    for (let j = i + 1; j <= pivots; ++j) sum += A[i * n + j] * z[seq[j]]
    z[seq[i]] = -sum / A[i * n + i]
  }
  return z
}

function reduce(items, m) {
  const z = dependence(items, m)
  let t = Infinity,
    limit = -1
  // A smaller absolute step also minimizes squared change along this line.
  for (const sign of [1, -1])
    for (let j = 0; j <= m; ++j) {
      if (z[j] * sign <= 0) continue
      const a = items[j].energy / z[j]
      if (Math.abs(a) < Math.abs(t)) {
        t = a
        limit = j
      }
    }
  bound(finite(t) && limit >= 0, 'No finite weight update')
  const out = []
  for (let i = 0; i <= m; ++i) {
    if (i === limit) continue
    const row = items[i],
      w = row.energy - t * z[i]
    bound(finite(w) && w >= -1e-12 * row.energy, 'Check the weight range')
    if (w > 0) out.push({ ...row, energy: w })
  }
  return out
}

export function thinWaves(rows, { sigmas = [0, 12] } = {}) {
  bound(Array.isArray(rows) && rows.length > 0, 'Supply waves')
  bound(
    Array.isArray(sigmas) &&
      sigmas.length > 0 &&
      sigmas.length <= 8 &&
      sigmas[0] === 0 &&
      sigmas.every((x, i) => finite(x) && (!i || x > sigmas[i - 1])),
    'Start at zero and increase the filter width',
  )
  const m = 7 * sigmas.length
  const input = rows
    .map((wave, index) => {
      const data = safe(wave)
      return { index, energy: data.energy, f: column(data, sigmas) }
    })
    .filter((x) => x.energy > 0)
  const before = features(input, m),
    scale = scales(before)
  let support = []
  for (const point of input) {
    support.push(point)
    if (support.length > m) support = reduce(support, m)
  }
  const selected = support.map(({ index, energy }) => {
    const amplitude = Math.sqrt(energy) * Math.SQRT2
    return { ...rows[index], amplitude }
  })
  const actual = support.map((item, i) => ({ ...item, energy: safe(selected[i]).energy }))
  const after = features(actual, m)
  const residual = Math.max(...Array.from(after, (v, j) => Math.abs(v - before[j]) / scale[j]))
  bound(
    finite(residual) && residual <= 1e-8,
    'Fit missed a protected sum. Check scales or retain the original waves.',
  )
  return { rows: selected, indices: support.map((r) => r.index), residual }
}
