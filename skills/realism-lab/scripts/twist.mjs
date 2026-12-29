/** Turn a grip about a moving local Z axis. Angles in radians. See animation.md. */
const pi = Math.PI
const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x))

// In coordinates of this socket, q is the previous socket's orientation.
// The closest roll maximises the absolute quaternion dot. Array order xyzw.
// An exact half-turn across Z has no preferred roll.
export function closestRoll(q, fallback = 0) {
  if (
    !q ||
    q.length !== 4 ||
    !Array.from(q).every(Number.isFinite) ||
    !(Math.abs(Math.hypot(...q) - 1) < 1e-5) ||
    !Number.isFinite(fallback)
  )
    throw RangeError('Supply a unit quaternion and finite fallback')
  const [, , z, w] = q
  return z * z + w * w < 1e-12 ? wrap(fallback) : wrap(2 * Math.atan2(z, w))
}

// Intersect a circular interval with the preceding images of feasible future rolls.
// Duplicate boundary images matter for a narrow interval across +/-pi.
function prior(ranges, center, half, step, extent) {
  const candidates = []
  for (const x of [center - 2 * pi, center, center + 2 * pi]) {
    if (x - half > pi || x + half < -pi) continue
    for (const [lo, hi] of ranges)
      for (const delta of [-2 * pi, 0, 2 * pi]) {
        const a = Math.max(-extent, x - half, lo + delta - step)
        const b = Math.min(extent, x + half, hi + delta + step)
        if (a <= b) candidates.push([a, b])
      }
  }
  const union = []
  for (const c of candidates.sort((a, b) => a[0] - b[0])) {
    const last = union.at(-1)
    if (!last || last[1] < c[0]) union.push(c)
    else last[1] = Math.max(last[1], c[1])
  }
  return union
}

/** Supply current then future samples. Each has a preferred local 'angle', allowed
 * symmetric deviation 'half' and 'carry' from the preceding socket to this one.
 * The first carry includes the previous hand roll. Others use bare sockets.
 * Prefer staying inside the allowed intervals. Relax the turn limit if necessary.
 * This limits the added twist. Shaft motion can still turn the complete hand.
 */
export function planRoll(samples, limit, iterations = 10) {
  if (
    !Array.isArray(samples) ||
    !samples.length ||
    !Number.isFinite(limit) ||
    limit < 0 ||
    limit > pi ||
    !Number.isSafeInteger(iterations) ||
    iterations < 1 ||
    iterations > 32
  )
    throw RangeError('Need samples, a turn limit in [0, pi] and 1 to 32 iterations')
  let offset = 0
  const sequence = samples.map(({ angle, half, carry }) => {
    if (![angle, half, carry].every(Number.isFinite) || half < 0 || half > pi)
      throw RangeError('Need finite angles and a half width in [0, pi]')
    offset = wrap(offset + wrap(carry))
    return { center: wrap(wrap(angle) - offset), half }
  })
  function fit(step) {
    let ranges = [[-pi, pi]]
    for (let i = sequence.length - 1; i >= 0; i--) {
      const { center, half } = sequence[i]
      ranges = prior(ranges, center, half, step, Math.min(pi, (i + 1) * step))
      if (!ranges.length) return null
    }
    const c = sequence[0].center
    let choice = 0,
      cost = Infinity
    for (const [lo, hi] of ranges) {
      for (const x of [c, c - 2 * pi, c + 2 * pi]) {
        const at = Math.max(lo, Math.min(hi, x))
        const error = Math.abs(x - at)
        if (error < cost || (error === cost && Math.abs(at) < Math.abs(choice))) {
          cost = error
          choice = at
        }
      }
    }
    return { angle: wrap(wrap(samples[0].carry) + choice), twist: choice, limit: step }
  }
  let result = fit(limit)
  if (result) return result
  let low = limit,
    high = pi
  result = fit(pi)
  for (let i = 0; i < iterations; i++) {
    const mid = (low + high) / 2
    const candidate = fit(mid)
    if (candidate) {
      result = candidate
      high = mid
    } else low = mid
  }
  return result
}
/** Return a perpendicular pole direction for a two-bone solve.
 * All three directions in one right-handed frame. Spin about reference in radians.
 * Null is an ambiguous pose. Preflight the entire animation including transitions. */
export function bendGuide(reference, tangent, reach, angle, margin = 0.05) {
  const unit = (v) => {
    if (v?.length !== 3 || !Array.from(v).every(Number.isFinite))
      throw RangeError('Expected finite XYZ components')
    const n = Math.hypot(...v)
    if (!Number.isFinite(n)) throw RangeError('Direction overflow')
    return n ? Array.from(v, (x) => x / n) : null
  }
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  if (!Number.isFinite(angle) || !(margin >= 0 && margin < 2) || !Number.isFinite(margin))
    throw RangeError('Expected radians and a margin in [0,2)')
  const r = unit(reference),
    g = unit(tangent),
    d = unit(reach)
  if (!r || !d || !g) return null
  const safety = 1 + dot(r, d)
  if (safety <= Math.max(margin, 1e-8)) return null
  const z = dot(g, r)
  const u = g.map((a, i) => a - z * r[i])
  if (Math.hypot(...u) < 1e-6) return null
  const t = unit(u)
  const pole = t.map((x, i) => {
    const j = (i + 1) % 3,
      k = (i + 2) % 3
    return x * Math.cos(angle) + (r[j] * t[k] - r[k] * t[j]) * Math.sin(angle)
  })
  // Shortest rotation from r to d applied to a tangent of r.
  const s = dot(pole, d) / safety
  return unit(pole.map((x, i) => x - s * (r[i] + d[i])))
}
