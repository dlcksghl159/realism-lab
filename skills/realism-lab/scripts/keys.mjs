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
// Measure a tree of moving joints with unit scale, linear local translations
// and shortest-arc quaternion interpolation. One probe may have several
// influences. Its point in each joint's bind space can be different.
export function skinErrors(parents, probes, times, frames) {
  const joints = parents?.length
  if (
    !Array.isArray(parents) ||
    !joints ||
    !Array.from(parents).every((p, i) => Number.isInteger(p) && p >= -1 && p < i)
  )
    throw RangeError('Put parents before children and use -1 for roots')
  if (
    !Array.isArray(times) ||
    times.length < 2 ||
    !Array.isArray(frames) ||
    times.length !== frames.length ||
    !Array.from(times).every((v, i) => Number.isFinite(v) && (!i || v > times[i - 1])) ||
    !Number.isFinite(times.at(-1) - times[0])
  )
    throw RangeError('Supply an ordered time grid and a matching pose per instant')
  if (!Array.isArray(probes) || !probes.length) throw RangeError('Supply one or more skin probes')
  const vec = (a, n) => tuple(a, n) && Array.from(a).every(Number.isFinite)
  const marks = Array.from(probes, (influences) => {
    if (!Array.isArray(influences) || !influences.length) throw RangeError('Supply probe influences')
    let total = 0
    const row = Array.from(influences, (item) => {
      if (
        !item ||
        !Number.isInteger(item.joint) ||
        item.joint < 0 ||
        item.joint >= joints ||
        !vec(item.point, 3) ||
        !Number.isFinite(item.weight) ||
        item.weight < 0
      )
        throw RangeError('Expected a joint, local point and nonnegative weight')
      total += item.weight
      return { joint: item.joint, point: item.point.slice(), weight: item.weight }
    })
    if (Math.abs(total - 1) > 1e-5) throw RangeError('Skin weights must sum to one')
    for (const entry of row) entry.weight /= total
    return row
  })
  const poses = Array.from(frames, (row) => {
    if (!Array.isArray(row) || row.length !== joints)
      throw RangeError('Supply a local pose for every joint')
    return Array.from(row, (m) => {
      if (!m || !vec(m.p, 3) || !vec(m.q, 4)) throw RangeError('Expected p in XYZ and q in XYZW')
      return { p: m.p.slice(), q: norm(m.q) }
    })
  })
  const parent = parents.slice(),
    grid = times.slice()
  function place(local) {
    const solved = []
    for (let i = 0; i < joints; i++) {
      const a = solved[parent[i]],
        b = local[i]
      solved.push(a ? { p: transform(a.p, a.q, b.p), q: compose(a.q, b.q) } : b)
    }
    return marks.map((row) => {
      const r = [0, 0, 0]
      for (const { joint, point, weight } of row) {
        const { p, q } = solved[joint]
        const v = transform(p, q, point)
        for (let i = 0; i < 3; i++) r[i] += weight * v[i]
      }
      if (!r.every(Number.isFinite)) throw RangeError('Non-finite probe location')
      return r
    })
  }
  const source = poses.map(place)
  const valid = (i) => Number.isInteger(i) && i >= 0 && i < grid.length
  function between(a, b, time) {
    if (!valid(a) || !valid(b) || a >= b || !Number.isFinite(time) || time < grid[a] || time > grid[b])
      throw RangeError('Time must lie between ordered keys')
    const t = (time - grid[a]) / (grid[b] - grid[a])
    return place(
      poses[a].map((m, j) => {
        const u = poses[b][j]
        return { p: m.p.map((x, k) => x * (1 - t) + u.p[k] * t), q: interpolate(m.q, u.q, t) }
      }),
    )
  }
  function errors(i, a, b) {
    if (!valid(i)) throw RangeError('Invalid sample')
    return between(a, b, grid[i]).map(([x, y, z], j) => {
      const p = source[i][j]
      return Math.hypot(x - p[0], y - p[1], z - p[2])
    })
  }
  return {
    between,
    errors,
    at(i) {
      if (!valid(i)) throw RangeError('Invalid sample')
      return source[i].map((p) => p.slice())
    },
    markers(i, a, b) {
      let worst = 0
      for (const d of errors(i, a, b)) worst = Math.max(worst, d)
      return worst
    },
  }
}
/** Return one group of virtual markers per joint. Feed it the complete skin.
 * The largest corner displacement bounds an affine point displacement at the
 * same time. This requires fixed, nonnegative weights summing to one.
 * Input points are already in each contributing joint's bind space.
 */
export function skinBounds(vertices) {
  if (!vertices || typeof vertices[Symbol.iterator] !== 'function')
    throw RangeError('Supply the skinned vertices')
  const boxes = new Map()
  for (const item of vertices) {
    const influences = item?.influences,
      tolerance = item?.tolerance
    if (
      !(tolerance > 0) ||
      !Number.isFinite(tolerance) ||
      !Array.isArray(influences) ||
      !influences.length
    )
      throw RangeError('Supply a positive tolerance and influences per vertex')
    let total = 0
    for (const entry of influences) {
      if (
        !entry ||
        !Number.isSafeInteger(entry.joint) ||
        entry.joint < 0 ||
        !tuple(entry.point, 3) ||
        !Array.from(entry.point).every(Number.isFinite) ||
        !Number.isFinite(entry.weight) ||
        entry.weight < 0
      )
        throw RangeError('Invalid influence')
      const { point, joint, weight } = entry
      if (!weight) continue
      total += weight
      if (!boxes.has(joint))
        boxes.set(joint, { joint, low: Array.from(point), high: Array.from(point), tolerance })
      const box = boxes.get(joint)
      for (let i = 0; i < 3; i++) {
        box.low[i] = Math.min(box.low[i], point[i])
        box.high[i] = Math.max(box.high[i], point[i])
      }
      box.tolerance = Math.min(box.tolerance, tolerance)
    }
    if (Math.abs(total - 1) > 1e-5) throw RangeError('Skin weights must sum to one')
  }
  if (!boxes.size) throw RangeError('Empty skin')
  return Array.from(boxes.values())
    .sort((a, b) => a.joint - b.joint)
    .map(({ joint, low, high, tolerance }) => {
      const points = [[]]
      for (let i = 0; i < 3; i++) {
        const n = points.length
        for (let k = 0; k < n; k++) {
          if (low[i] !== high[i]) points.push(points[k].concat(high[i]))
          points[k].push(low[i])
        }
      }
      return {
        joint,
        low,
        high,
        tolerance,
        corners: points.map((point) => [{ joint, point, weight: 1 }]),
      }
    })
}
