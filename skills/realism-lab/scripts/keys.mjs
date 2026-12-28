/** Preserve endpoints and optional event keys, then split the worst interval.
 * error(i, left, right) returns the cost of interpolating sample i from those two keys.
 * This is an offline greedy allocation. Verify the delivered animation separately.
 */
export function retainKeys(count, budget, error, required = [], stopAt = null) {
  if (stopAt !== null && (!Number.isFinite(stopAt) || stopAt < 0))
    throw RangeError('Expected a finite nonnegative tolerance')
  if (
    !Number.isSafeInteger(count) ||
    count < 2 ||
    !Number.isSafeInteger(budget) ||
    budget < 2 ||
    budget > count ||
    typeof error !== 'function' ||
    !Array.isArray(required) ||
    !required.every((i) => Number.isSafeInteger(i) && i >= 0 && i < count)
  )
    throw RangeError('Expected a sample count, a key budget, an error function and valid indices')
  const retained = [...new Set([0, count - 1, ...required])].sort((a, b) => a - b)
  if (retained.length > budget) throw RangeError('Budget cannot hold all required keys')
  if (stopAt === null && budget === count) return Array.from({ length: count }, (_, i) => i)
  const heap = []
  const better = (a, b) => a.cost > b.cost || (a.cost === b.cost && a.index < b.index)
  function submit(left, right) {
    if (right - left < 2) return
    let cost = -1,
      index = -1
    for (let i = left + 1; i < right; i++) {
      const d = error(i, left, right)
      if (!Number.isFinite(d) || d < 0) throw RangeError('Expected a finite nonnegative error')
      if (d > cost) {
        cost = d
        index = i
      }
    }
    const item = { left, right, index, cost }
    let k = heap.length
    while (k > 0) {
      const parent = Math.floor((k - 1) / 2)
      if (!better(item, heap[parent])) break
      heap[k] = heap[parent]
      k = parent
    }
    heap[k] = item
  }
  function pop() {
    const item = heap[0]
    const last = heap.pop()
    if (heap.length) {
      let i = 0
      while (2 * i + 1 < heap.length) {
        let j = 2 * i + 1
        if (j + 1 < heap.length && better(heap[j + 1], heap[j])) j++
        if (!better(heap[j], last)) break
        heap[i] = heap[j]
        i = j
      }
      heap[i] = last
    }
    return item
  }
  for (let i = 1; i < retained.length; i++) submit(retained[i - 1], retained[i])
  while (retained.length < budget) {
    if (stopAt !== null && heap[0].cost <= stopAt) break
    const { left, right, index } = pop()
    retained.push(index)
    if (retained.length < budget) {
      submit(left, index)
      submit(index, right)
    }
  }
  return retained.sort((a, b) => a - b)
}

const tuple = (a, n) => Array.isArray(a) && a.length === n && a.every(Number.isFinite)
const norm = (q) => {
  if (!tuple(q, 4)) throw RangeError('Expected a quaternion [x,y,z,w]')
  const n = Math.hypot(...q)
  if (!Number.isFinite(n) || n === 0) throw RangeError('Quaternion needs a finite nonzero norm')
  return q.map((x) => x / n)
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]
function interpolate(a, b, t) {
  const d = dot(a, b),
    s = d < 0 ? -1 : 1
  const theta = Math.acos(Math.min(1, Math.abs(d)))
  if (theta < 1e-7) return norm(a.map((x, i) => x * (1 - t) + s * t * b[i]))
  const k = 1 / Math.sin(theta),
    u = Math.sin((1 - t) * theta) * k,
    v = s * Math.sin(t * theta) * k
  return a.map((x, i) => x * u + b[i] * v)
}
const compose = ([x, y, z, w], [a, b, c, d]) => [
  x * d + w * a + y * c - z * b,
  y * d + w * b + z * a - x * c,
  z * d + w * c + x * b - y * a,
  w * d - x * a - y * b - z * c,
]
function transform([a, b, c], [x, y, z, w], [i, j, k]) {
  const u = 2 * (y * k - z * j),
    v = 2 * (z * i - x * k),
    t = 2 * (x * j - y * i)
  return [a + i + w * u + y * t - z * v, b + j + w * v + z * u - x * t, c + k + w * t + x * v - y * u]
}
function probes(links, rotations) {
  let p = [0, 0, 0],
    q = [0, 0, 0, 1]
  const out = []
  for (let j = 0; j < links.length; j++) {
    const link = links[j]
    p = transform(p, q, link.offset)
    q = compose(q, rotations[j])
    for (const point of link.points) out.push(transform(p, q, point))
  }
  return out
}

/** Each link follows the preceding one with fixed local offset, unit scale and a
 * variable local rotation in XYZW order. All rotations share one time grid.
 * Returned marker errors use the input length unit. Angle errors use radians.
 */
export function rigidErrors(links, times, frames) {
  if (
    !Array.isArray(links) ||
    !links.length ||
    links.some(
      (l) =>
        !l || !tuple(l.offset, 3) || !Array.isArray(l.points) || !l.points.every((p) => tuple(p, 3)),
    ) ||
    !links.some((l) => l.points.length)
  )
    throw RangeError('Supply rigid links and one or more local points')
  if (
    !Array.isArray(times) ||
    times.length < 2 ||
    !times.every((t, i) => Number.isFinite(t) && (!i || t > times[i - 1])) ||
    !Number.isFinite(times.at(-1) - times[0]) ||
    !Array.isArray(frames) ||
    frames.length !== times.length
  )
    throw RangeError('Use one pose per strictly increasing time')
  const keys = frames.map((row) => {
    if (!Array.isArray(row) || row.length !== links.length) throw RangeError('Use one rotation per link')
    return row.map(norm)
  })
  const points = keys.map((q) => probes(links, q))
  function mix(i, a, b) {
    const t = (times[i] - times[a]) / (times[b] - times[a])
    return keys[a].map((q, j) => interpolate(q, keys[b][j], t))
  }
  return {
    angle(i, a, b) {
      const trial = mix(i, a, b)
      let worst = 0
      for (let j = 0; j < trial.length; j++) {
        const p = trial[j],
          q = keys[i][j],
          sign = dot(p, q) < 0 ? -1 : 1
        const d = Math.hypot(
          p[0] - sign * q[0],
          p[1] - sign * q[1],
          p[2] - sign * q[2],
          p[3] - sign * q[3],
        )
        worst = Math.max(worst, 4 * Math.asin(Math.min(1, d / 2)))
      }
      return worst
    },
    markers(i, a, b) {
      const trial = probes(links, mix(i, a, b))
      let worst = 0
      for (let j = 0; j < trial.length; j++) {
        const p = trial[j],
          q = points[i][j]
        worst = Math.max(worst, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))
      }
      return worst
    },
  }
}
