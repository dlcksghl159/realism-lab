/** Offline tools for straight segments at fixed times. No easing, steps or rotations.
 * A path is {times:[0,.25,1], values:[[0,0],[1,0],[1,2]]}. Units are yours.
 * Distance is Euclidean on the value vector. Use one consistent space and unit.
 */
function check(path) {
  const { times, values } = path ?? {}
  if (!Array.isArray(times) || !Array.isArray(values) || !times.length || times.length !== values.length)
    throw TypeError('Expected a time and vector for every key')
  const d = values[0]?.length
  for (let i = 0; i < times.length; i++) {
    if (
      !Number.isFinite(times[i]) ||
      (i > 0 && times[i] <= times[i - 1]) ||
      !Number.isFinite(times[i] - times[0])
    )
      throw RangeError('Key times must be finite, strictly increasing and have a finite duration')
    const v = values[i]
    if (!Array.isArray(v) || !d || v.length !== d) throw TypeError('Key dimensions differ')
    for (let j = 0; j < d; j++)
      if (!Number.isFinite(v[j])) throw TypeError('Finite vector components required')
  }
  return d
}
function at(path, i, j, t) {
  const { values: v, times } = path
  if (i === j || t === times[i]) return v[i]
  if (t === times[j]) return v[j]
  const u = (t - times[i]) / (times[j] - times[i])
  return v[i].map((a, k) => {
    const delta = v[j][k] - a
    return Number.isFinite(delta) ? a + u * delta : a * (1 - u) + v[j][k] * u
  })
}
function distance(a, b) {
  let scale = 0,
    sum = 0
  for (let i = 0; i < a.length; i++) {
    const v = Math.abs(a[i] - b[i])
    if (!Number.isFinite(v)) throw RangeError('Rescale the coordinates')
    if (v === 0) continue
    if (v > scale) {
      sum = 1 + sum * (scale / v) ** 2
      scale = v
    } else sum += (v / scale) ** 2
  }
  const value = scale * Math.sqrt(sum)
  if (!Number.isFinite(value)) throw RangeError('Rescale the coordinates')
  return value
}

/** Largest separation between two linear paths on the same interval, including new knots.
 * Between successive times in their union, the difference is affine. Its norm cannot
 * exceed the larger endpoint norm. The first maximum wins. Inputs are never mutated.
 */
export function linearPeak(a, b) {
  if (check(a) !== check(b)) throw RangeError('Paths need matching dimensions')
  const A = a.times,
    B = b.times
  if (A[0] !== B[0] || A.at(-1) !== B.at(-1)) throw RangeError('Match start and end times')
  let i = 0,
    j = 0,
    t = A[0],
    best
  while (Number.isFinite(t)) {
    const source = at(a, i, Math.min(i + 1, A.length - 1), t)
    const result = at(b, j, Math.min(j + 1, B.length - 1), t)
    const error = distance(source, result)
    if (!best || error > best.error)
      best = { time: t, error, source: source.slice(), result: result.slice() }
    if (t === A[i + 1]) i++
    if (t === B[j + 1]) j++
    t = Math.min(A[i + 1] ?? Infinity, B[j + 1] ?? Infinity)
  }
  return best
}

/** Fewest retained source keys under a position tolerance. Pins are key indices.
 * This is a shortest path on a directed acyclic graph. Test candidate edges on
 * demand. Worst case O(n³ d) time, O(n) auxiliary storage apart from the vectors.
 * Intended for short clips offline. Verify the target reader after quantization.
 */
export function thinLinear(path, tolerance, pins = []) {
  check(path)
  const { times, values } = path,
    n = times.length
  if (!Number.isFinite(tolerance) || tolerance < 0)
    throw RangeError('Expected a finite position tolerance')
  if (!Array.isArray(pins)) throw TypeError('Expected a list of indices')
  const anchors = new Set([0, n - 1])
  for (const i of pins) {
    if (!Number.isInteger(i) || i < 0 || i >= n) throw RangeError('Pinned key outside the clip')
    anchors.add(i)
  }
  function fits(left, right) {
    for (let i = left + 1; i < right; i++)
      if (distance(values[i], at(path, left, right, times[i])) > tolerance) return false
    return true
  }
  const previous = new Array(n),
    cost = new Array(n)
  let start = 0
  for (const end of [...anchors].sort((a, b) => a - b)) {
    if (start === end) continue
    if (fits(start, end)) previous[end] = start
    else {
      cost[start] = 0
      for (let j = start + 1; j <= end; j++) {
        cost[j] = Infinity
        for (let i = start; i < j; i++) {
          if (cost[i] + 1 >= cost[j] || !fits(i, j)) continue
          previous[j] = i
          cost[j] = cost[i] + 1
          if (cost[j] === 1) break
        }
      }
    }
    start = end
  }
  const keep = []
  for (let i = n - 1; i !== undefined; i = previous[i]) keep.push(i)
  keep.reverse()
  return { keep, times: keep.map((i) => times[i]), values: keep.map((i) => values[i].slice()) }
}
