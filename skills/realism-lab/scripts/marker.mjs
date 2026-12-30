/**
 * Closest integer center for one floating HUD label among rectangular obstacles.
 * Top-left origin. Rectangles are [left, top, right, bottom] in one coordinate
 * system. Include all arrow directions and any desired gap in the half extents.
 * The closed footprint may touch edges. Null means no valid placement.
 */
export function slot(view, ideal, half, occupied = [], previous = null, resistance = 0) {
  function point(p) {
    return Array.isArray(p) && p.length === 2 && Array.from(p).every(Number.isFinite)
  }
  const valid = (b) =>
    Array.isArray(b) &&
    b.length === 4 &&
    Array.from(b).every(Number.isFinite) &&
    b[0] <= b[2] &&
    b[1] <= b[3]
  if (
    !valid(view) ||
    !point(ideal) ||
    !point(half) ||
    Math.min(...half) <= 0 ||
    !Array.isArray(occupied) ||
    !Array.from(occupied).every(valid) ||
    (previous !== null && !point(previous)) ||
    !Number.isFinite(resistance) ||
    resistance < 0
  )
    throw new RangeError('Expected finite bounds, positive half extents and nonnegative resistance')
  const [a, b] = half
  const l = Math.ceil(view[0] + a),
    t = Math.ceil(view[1] + b)
  const r = Math.floor(view[2] - a),
    d = Math.floor(view[3] - b)
  if (r < l || d < t) return null
  const w = previous ? resistance : 0
  const [x0, y0] = ideal.map((q, i) => (previous ? q / (1 + w) + previous[i] * (w / (1 + w)) : q))
  const x = Math.min(r, Math.max(l, Math.round(x0))),
    y = Math.min(d, Math.max(t, Math.round(y0)))
  const fits = (x, y) =>
    !occupied.some(([u, v, s, f]) => x > u - a && x < s + a && y > v - b && y < f + b)
  if (fits(x, y)) return [x, y]
  // Each axis has a constant set of blockers between adjacent inflated edges.
  // Only the unconstrained minimum and the first legal integers at boundaries
  // can minimize a separable strictly convex cost in each region.
  const xs = new Set([x]),
    ys = new Set([y])
  for (const [u, v, s, f] of occupied) {
    xs.add(Math.floor(u - a)).add(Math.ceil(s + a))
    ys.add(Math.floor(v - b)).add(Math.ceil(f + b))
  }
  let best = null,
    score = Infinity
  for (const i of xs) {
    if (i < l || i > r) continue
    for (const j of ys) {
      if (j < t || j > d) continue
      const cost = (i - x0) ** 2 + (j - y0) ** 2
      if (cost < score && fits(i, j)) {
        best = [i, j]
        score = cost
      }
    }
  }
  return best
}
/**
 * Check a composed HUD against projected landmarks. Coordinates share the
 * view's top-left axes and units. Use one box per painted text run. Repeating
 * an overlay id reports just its tightest gap for each landmark.
 *
 * A positive gap leaves space. Zero touches. A negative gap measures how far
 * the disk would have to move to clear that one box. Clipping to the screen
 * is a separate test. A warning margin includes tangency.
 */
export function measureHud(view, landmarks, overlays, padding = 0) {
  const bounds = (b) =>
    Array.isArray(b) &&
    b.length === 4 &&
    Array.from(b).every(Number.isFinite) &&
    b[0] <= b[2] &&
    b[1] <= b[3]
  const named = (entry) => typeof entry?.id === 'string' && entry.id.trim().length > 0
  if (
    !bounds(view) ||
    view[0] === view[2] ||
    view[1] === view[3] ||
    !Array.isArray(landmarks) ||
    !Array.isArray(overlays) ||
    !Number.isFinite(padding) ||
    padding < 0
  )
    throw new RangeError('Expected a positive viewport, two arrays and a nonnegative margin')
  const [left, top, right, bottom] = view
  const boxes = []
  for (const box of overlays) {
    if (!named(box) || !bounds(box.rect)) throw new RangeError('Expected a named rectangle')
    const [a, b, c, d] = box.rect
    const l = Math.max(left, a),
      t = Math.max(top, b),
      r = Math.min(right, c),
      f = Math.min(bottom, d)
    if (l < r && t < f) boxes.push({ id: box.id, l, t, r, f })
  }
  let closest = null
  const blocked = [],
    clipped = [],
    seen = new Set()
  for (const spot of landmarks) {
    if (
      !named(spot) ||
      seen.has(spot.id) ||
      ![spot.x, spot.y, spot.radius].every(Number.isFinite) ||
      spot.radius < 0
    )
      throw new RangeError(
        'Expected a unique named landmark with a finite center and nonnegative radius',
      )
    const { id: target, x, y, radius } = spot
    seen.add(target)
    if (x - radius < left || y - radius < top || x + radius > right || y + radius > bottom)
      clipped.push(target)
    const gaps = new Map()
    for (const { id, l, t, r, f } of boxes) {
      const dx = Math.max(l - x, x - r),
        dy = Math.max(t - y, y - f)
      const gap =
        Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - radius
      if (!Number.isFinite(gap)) throw new RangeError('Gap exceeds finite screen units')
      if (!gaps.has(id) || gap < gaps.get(id)) gaps.set(id, gap)
    }
    for (const [overlay, gap] of gaps) {
      const match = { target, overlay, gap }
      if (!closest || gap < closest.gap) closest = match
      if (gap <= padding) blocked.push(match)
    }
  }
  return { blocked, clipped, closest }
}
