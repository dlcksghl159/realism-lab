/** Convert a named layout from HUD Check or a DOMRect into edge coordinates. */
export function hudEdges(box) {
  if (!box || typeof box !== 'object' || Array.isArray(box))
    throw new TypeError('Give x, y, width and height as named fields')
  const { x, y, width, height } = box
  if (![x, y, width, height].every(Number.isFinite) || width < 0 || height < 0)
    throw new RangeError('Expected finite coordinates and nonnegative dimensions')
  const right = x + width,
    bottom = y + height
  if (
    !Number.isFinite(right) ||
    !Number.isFinite(bottom) ||
    (width > 0 && right === x) ||
    (height > 0 && bottom === y)
  )
    throw new RangeError('Layout exceeds available coordinate precision')
  return [x, y, right, bottom]
}

/**
 * Check a composed HUD against projected landmarks. Coordinates share the
 * view's top-left axes and units. Use one box per painted text run. Repeating
 * an overlay id reports just its tightest gap for each landmark.
 * The view and every rect are [left, top, right, bottom]. Use hudEdges
 * for a named box with x, y, width and height from a HUD Check report.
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
      const gap = Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - radius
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
