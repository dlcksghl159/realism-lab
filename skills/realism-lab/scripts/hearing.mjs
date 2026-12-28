/** First arrival on a single XZ floor. Use integer coordinates in a common
 * unit. Boxes are [minX,minZ,maxX,maxZ]. Rebuild on geometry changes.
 * This is an authored hearing rule. It does not simulate a sound field.
 */
const LIMIT = 10_000_000
const EPS = 1e-8

function read(raw, count) {
  if (!Array.isArray(raw) || raw.length !== count) throw new TypeError('Invalid dimensions')
  const values = [...raw]
  if (!values.every((n) => Number.isSafeInteger(n) && Math.abs(n) <= LIMIT))
    throw new RangeError('Use signed integer coordinates within 10 million units')
  return values
}

function box(raw) {
  const b = read(raw, 4)
  if (b[0] >= b[2] || b[1] >= b[3]) throw new RangeError('Box needs positive area')
  return b
}
function inside([x, z], [l, b, r, t]) {
  return x > l && x < r && z > b && z < t
}
function distance(a, b) {
  return Math.hypot(b[0] - a[0], b[1] - a[1])
}

// Open interiors block. A tangent segment or a run along a face is allowed.
function blocked([x, z], [u, v], solids) {
  const dx = u - x,
    dz = v - z
  for (const [l, b, r, t] of solids) {
    if (Math.max(x, u) <= l || Math.min(x, u) >= r || Math.max(z, v) <= b || Math.min(z, v) >= t)
      continue
    if (!dx || !dz) return true
    const lo = Math.max((dx > 0 ? l - x : r - x) / dx, (dz > 0 ? b - z : t - z) / dz)
    const hi = Math.min((dx > 0 ? r - x : l - x) / dx, (dz > 0 ? t - z : b - z) / dz)
    if (lo < hi) return true
  }
  return false
}

/** Construct a static visibility graph. Use disjoint rectangular footprints.
 * A box may touch the floor boundary. Two solids may not touch each other.
 */
export function hearingFloor(bounds, boxes) {
  const floor = box(bounds)
  if (!Array.isArray(boxes)) throw new TypeError('Expected obstacles')
  const solids = Array.from(boxes, box)
  const nodes = []
  for (let i = 0; i < solids.length; i++) {
    const [l, b, r, t] = solids[i]
    if (l < floor[0] || b < floor[1] || r > floor[2] || t > floor[3])
      throw new RangeError('Obstacle outside floor')
    for (let j = 0; j < i; j++) {
      const [x, y, u, v] = solids[j]
      if (l <= u && x <= r && b <= v && y <= t)
        throw new RangeError('Merge touching solids or leave a gap')
    }
    for (const p of [
      [l, b],
      [l, t],
      [r, b],
      [r, t],
    ])
      if (inside(p, floor)) nodes.push(p)
  }
  // Ordering independent of the input array for equal-length alternatives.
  nodes.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const edges = nodes.map(() => [])
  for (let i = 0; i < nodes.length; i++)
    for (let j = 0; j < i; j++) {
      if (blocked(nodes[i], nodes[j], solids)) continue
      const cost = distance(nodes[i], nodes[j])
      edges[i].push([j, cost])
      edges[j].push([i, cost])
    }
  function free(raw) {
    const p = read(raw, 2)
    if (
      !inside(p, floor) ||
      solids.some(([l, b, r, t]) => p[0] >= l && p[0] <= r && p[1] >= b && p[1] <= t)
    )
      throw new RangeError('Point must be in free space')
    return p
  }
  // Compute one tree per listener pose, then query any number of noises.
  function listen(point) {
    const origin = free(point)
    const costs = nodes.map((p) => (blocked(origin, p, solids) ? Infinity : distance(origin, p)))
    const prev = nodes.map(() => -1)
    const seen = nodes.map(() => false)
    for (;;) {
      let here = -1,
        best = Infinity
      for (let i = 0; i < nodes.length; i++)
        if (!seen[i] && costs[i] < best) {
          best = costs[i]
          here = i
        }
      if (here < 0) break
      seen[here] = true
      for (const [j, w] of edges[here])
        if (!seen[j] && best + w < costs[j] - EPS) {
          costs[j] = best + w
          prev[j] = here
        }
    }
    function path(raw) {
      const source = free(raw)
      if (!blocked(origin, source, solids))
        return { length: distance(origin, source), points: [[...origin], source] }
      let length = Infinity,
        last = -1
      for (let i = 0; i < nodes.length; i++) {
        if (costs[i] >= length) continue
        const via = costs[i] + distance(nodes[i], source)
        if (via < length - EPS && !blocked(nodes[i], source, solids)) {
          length = via
          last = i
        }
      }
      if (last === -1) return null
      const points = [source]
      for (let j = last; j >= 0; j = prev[j]) points.push([...nodes[j]])
      // Remove collinear vertices so the first reported point is a turn.
      points.push([...origin])
      points.reverse()
      for (let i = points.length - 2; i > 0; i--) {
        const [a, b] = points[i - 1],
          [x, z] = points[i],
          [c, d] = points[i + 1]
        if ((x - a) * (d - z) === (z - b) * (c - x)) points.splice(i, 1)
      }
      return { length, points }
    }
    function hear(source, range) {
      if (!Number.isFinite(range) || range < 0) throw new RangeError('Invalid path budget')
      const route = path(source)
      if (!route || route.length > range + EPS) return null
      return { point: route.points[1], direct: route.points.length === 2 }
    }
    // Keep path() for instrumentation. Only expose hear() results to a guard.
    return { path, hear }
  }
  return { listen }
}

/** Project a measured point onto an XZ listener frame. Positive pan is right.
 * Use matching localized caption strings in the game. Equal-power panning
 * alone cannot distinguish sources directly ahead and behind.
 */
export function direction(listener, heading, point) {
  const [x, z] = read(listener, 2),
    [u, v] = read(point, 2)
  if (!Array.isArray(heading) || heading.length !== 2) throw new TypeError('Expected XZ forward')
  const [fx, fz] = heading
  const scale = Math.hypot(fx, fz)
  if (!Number.isFinite(fx) || !Number.isFinite(fz) || !Number.isFinite(scale) || scale === 0)
    throw new RangeError('Invalid forward vector')
  const dx = u - x,
    dz = v - z
  if (dx === 0 && dz === 0) return { pan: 0, sector: 'here' }
  const a = fx / scale,
    b = fz / scale
  const side = dz * a - dx * b
  const angle = Math.atan2(side, dx * a + dz * b)
  const index = (Math.floor((angle * 4) / Math.PI + 0.5) + 8) % 8
  const sector = [
    'ahead',
    'ahead-right',
    'right',
    'behind-right',
    'behind',
    'behind-left',
    'left',
    'ahead-left',
  ][index]
  return { pan: Math.max(-1, Math.min(1, side / Math.hypot(dx, dz))), sector }
}

/** Choose one currently eligible arrival for a sustained sound. Filter by
 * open geometry and range before calling. Keep one key per event and ear.
 * Returns a key only. Never cache an old position when retaining a key.
 */
export function chooseArrival(options, previous = null, margin = 0) {
  if (!Array.isArray(options)) throw new TypeError('Expected an array of open paths')
  if (previous !== null && (typeof previous !== 'string' || !previous))
    throw new TypeError('Expected a previous path key or null')
  if (!Number.isFinite(margin) || margin < 0) throw new RangeError('Invalid switch margin')
  let best = null,
    held = null
  const seen = new Set()
  for (const route of options) {
    if (!route || typeof route.key !== 'string' || !route.key || seen.has(route.key))
      throw new TypeError('Use distinct nonempty path keys')
    if (!Number.isFinite(route.length) || route.length < 0) throw new RangeError('Invalid route length')
    seen.add(route.key)
    if (route.key === previous) held = route
    if (!best || route.length < best.length || (route.length === best.length && route.key < best.key))
      best = route
  }
  if (!best) return null
  if (held && held.length - best.length <= margin) return held.key
  return best.key
}
