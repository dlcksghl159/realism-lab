/**
 * Critically damped motion along one scalar axis. Times in seconds.
 * Advance to the input timestamp with the OLD goal before retargeting.
 * Keep logical state, focus and clickable areas independent of this ornament.
 */
function validateResponse(x, v, target, omega) {
  if (![x, v, target, omega].every(Number.isFinite) || omega <= 0)
    throw new RangeError('Use finite position, velocity and goal with a positive angular frequency')
}

// Solution to e'' + 2 omega e' + omega² e = 0 for e = x - target.
// Hold the target fixed over this interval. Preserve both state variables.
export function critical({ x, v }, target, omega, seconds) {
  validateResponse(x, v, target, omega)
  if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError('Use a nonnegative interval')
  if (seconds === 0) return { x, v }
  const d = x - target
  const rate = v + omega * d
  const u = omega * seconds
  const decay = Math.exp(-u)
  if (decay === 0) return { x: target, v: 0 }
  // Avoid subtracting nearly equal large coordinates at the start of a move.
  const pos =
    u < 0.5
      ? x + (Math.expm1(-u) + u * decay) * d + v * seconds * decay
      : target + (d + rate * seconds) * decay
  const speed = (v - u * rate) * decay
  if (!Number.isFinite(pos) || !Number.isFinite(speed)) throw new RangeError('Rescale the motion')
  return { x: pos, v: speed }
}

// Project the incoming speed onto the interval giving a monotone approach.
// Apply once when the goal changes. A reversal can still require a velocity cut.
export function approach({ x, v }, target, omega) {
  validateResponse(x, v, target, omega)
  const limit = omega * (target - x)
  return { x, v: Math.min(Math.max(0, limit), Math.max(Math.min(0, limit), v)) }
}

// First strictly future turning point under an unchanged goal, or null.
// An extreme can occur between rendered samples even at high frame rates.
export function firstTurn({ x, v }, target, omega) {
  validateResponse(x, v, target, omega)
  const rate = v + omega * (x - target)
  if (!rate || Math.sign(rate) !== Math.sign(v)) return null
  const seconds = v / rate / omega
  return { seconds, x: critical({ x, v }, target, omega, seconds).x }
}
// Lock an ornament to the line segment between two fixed points. The same
// critical update is applied to each axis, using the same omega on every axis.
// Project the incoming velocity onto the allowed segment of velocity vectors.
export function alongSegment(position, velocity, target, omega) {
  const n = position?.length
  if (![2, 3].includes(n) || velocity?.length !== n || target?.length !== n)
    throw new RangeError('Use matching 2D or 3D vectors')
  let r2 = 0,
    product = 0
  const ray = []
  for (let j = 0; j < n; j++) {
    validateResponse(position[j], velocity[j], target[j], omega)
    const d = target[j] - position[j]
    r2 += d * d
    product += d * velocity[j]
    ray.push(d)
  }
  if (!Number.isFinite(r2) || !Number.isFinite(product)) throw new RangeError('Rescale the motion')
  if (r2 === 0 || product <= 0) return ray.map(() => 0)
  const scale = Math.min(omega, product / r2)
  return ray.map((d) => d * scale)
}

// Candidate times for the greatest distance of a critically damped point
// from the straight segment [position, target]. Hold target and omega fixed.
// Also evaluate the cut times themselves on each side when changing goals.
// The same omega must apply to every component. Ordinary game-scale values.
export function segmentTimes(position, velocity, target, omega, seconds) {
  const n = position?.length
  if (![2, 3].includes(n) || velocity?.length !== n || target?.length !== n)
    throw new RangeError('Use matching 2D or 3D vectors')
  if (!(Number.isFinite(omega) && omega > 0 && Number.isFinite(seconds) && seconds >= 0))
    throw new RangeError('Use a positive angular frequency and a nonnegative span')
  // u = omega t, D = start - target, V = incoming velocity / omega.
  // The point relative to the target is (D + u (D + V)) exp(-u).
  let A = 0,
    B = 0,
    C = 0,
    K = 0
  for (let j = 0; j < n; j++) {
    const d = position[j] - target[j],
      v = velocity[j] / omega
    if (![position[j], velocity[j], target[j]].every(Number.isFinite))
      throw new RangeError('Use finite coordinates')
    A += d * d
    B += d * v
    C += v * v
    K += (d + v) ** 2
  }
  const end = seconds * omega
  if (![A, B, C, K, end].every(Number.isFinite)) throw new RangeError('Rescale the motion')
  const times = new Set([0, seconds])
  function keep(u) {
    if (u > 0 && u < end) times.add(u / omega)
  }
  // Over the interior of the segment, only the normal component matters.
  // Its magnitude is proportional to u exp(-u). This also covers D=0.
  keep(1)

  // For either clamped end the squared distance derivative is continuous
  // at the join with the interior. It suffices to include all the stationary
  // times from the three expressions. Extraneous interior times are harmless.
  function roots(fn, cuts) {
    const result = []
    for (let j = 1; j < cuts.length; j++) {
      let a = cuts[j - 1],
        b = cuts[j]
      const left = fn(a),
        right = fn(b)
      if (left === 0) result.push(a)
      if (right === 0) result.push(b)
      if (!((left < 0 && right > 0) || (left > 0 && right < 0))) continue
      for (let i = 0; i < 60; i++) {
        const mid = (a + b) * 0.5
        if (mid === a || mid === b) break
        const f = fn(mid)
        if (f === 0) {
          a = b = mid
          break
        }
        if (f > 0 === left > 0) a = mid
        else b = mid
      }
      result.push((a + b) * 0.5)
    }
    return result
  }
  // Beyond the target, the stationary equation is quadratic. Solve using
  // the large root and the product of roots to avoid subtractive loss.
  const M = A + B
  if (M < 0 && K > 0) {
    const linear = C - A
    const scale = Math.max(Math.abs(linear), K, Math.abs(B))
    const b = linear / scale,
      k = K / scale,
      c = B / scale
    const disc = b * b + 4 * k * c
    if (disc >= 0) {
      const q = 0.5 * (b + (b < 0 ? -1 : 1) * Math.sqrt(disc))
      keep(q / k)
      if (q !== 0) keep(-c / q)
    }
  }
  if (B > 0 && end > 0) {
    // Before the start, both components shrink for u greater than 1.
    // Solve F(u)=0 on monotone pieces. F'''=(A+2M+Mu)exp(u)>0.
    const bound = Math.min(end, 1)
    const f = (u) => u * (C + B - K * u) + (M * u - B) * Math.expm1(u)
    const d = (u) => C + u * (M - 2 * K) + (A + M * u) * Math.expm1(u)
    const dd = (u) => (A + M + M * u) * Math.exp(u) - 2 * K
    const cuts = roots(dd, [0, bound])
    const turns = roots(d, [0, ...cuts, bound])
    for (const u of roots(f, [0, ...turns, bound])) keep(u)
  }
  return [...times].sort((x, y) => x - y)
}
