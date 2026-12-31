/** Measure heading and foot placement in separate frames. No engine, clock or units assumed. */
function wrap(t, period) {
  if (!Number.isFinite(t)) throw new TypeError('Expected a finite phase')
  const r = t % period
  return r < 0 ? (r + period) % period : r || 0
}

/** Reflect the phase at the instant of a direction change, before the next step.
 * Assumes equally spaced steps and a linear, centered stance starting at zero.
 */
export function turnPhase(tick, stanceTicks = 8, period = 24) {
  if (
    !Number.isFinite(period) ||
    !Number.isFinite(stanceTicks) ||
    stanceTicks < 0 ||
    stanceTicks >= period
  ) {
    throw new RangeError('Expected 0 <= stanceTicks < period')
  }
  return wrap(stanceTicks - wrap(tick, period), period)
}

/** Thimble's 24-tick Run includes first and last contact. Names stay with the rig. */
export function runSupport(tick) {
  const phase = wrap(tick, 24)
  const age = phase % 12
  return age > 8
    ? { foot: null, age: null, remaining: null }
    : { foot: phase < 12 ? 'near' : 'far', age, remaining: 8 - age }
}

/** Each pair gives [base, tip] in the same space. project(p) returns [u,v] in pixels
 * or null for an unavailable point. A zero-width arrow is always ambiguous.
 */
export function screenFacing(project, wantedPair, shownPair, minWidth = 1) {
  if (!Number.isFinite(minWidth) || minWidth < 0) throw new RangeError('Invalid pixel threshold')
  function x(point) {
    const p = project(point)
    if (p == null) return null
    if (!Number.isFinite(p[0]) || !Number.isFinite(p[1])) {
      throw new TypeError('Expected finite pixel coordinates or null')
    }
    return p[0]
  }
  function width(pair) {
    if (pair?.length !== 2) throw new TypeError('Expected two endpoints')
    const a = x(pair[0])
    const b = x(pair[1])
    if (a === null || b === null) return null
    const dx = b - a
    if (!Number.isFinite(dx)) throw new RangeError('Projected width overflow')
    return dx
  }
  const wantedDx = width(wantedPair)
  const shownDx = width(shownPair)
  const small = dx => dx === 0 || Math.abs(dx) < minWidth
  let state
  if (wantedDx === null || shownDx === null) state = 'clipped'
  else if (small(wantedDx) || small(shownDx)) state = 'ambiguous'
  else state = Math.sign(wantedDx) === Math.sign(shownDx) ? 'match' : 'wrong'
  return { state, wantedDx, shownDx }
}

/** Compare two {center,toe,heel} samples expressed in the same support frame.
 * unordered is the smaller worst endpoint shift with or without swapping ends.
 * This is a segment test. It says nothing about the rest of the sole or foot identity.
 */
export function footChange(before, after) {
  const d = before.center?.length
  function distance(a, b) {
    if ((d !== 2 && d !== 3) || a?.length !== d || b?.length !== d) {
      throw new TypeError('Use 2D or 3D points of equal dimension')
    }
    const diff = []
    for (let i = 0; i < d; ++i) {
      if (!Number.isFinite(a[i]) || !Number.isFinite(b[i])) throw new TypeError('Invalid point')
      diff.push(b[i] - a[i])
    }
    const length = Math.hypot(...diff)
    if (!Number.isFinite(length)) throw new RangeError('Distance overflow')
    return length
  }
  const center = distance(before.center, after.center)
  const toe = distance(before.toe, after.toe)
  const heel = distance(before.heel, after.heel)
  const swapped = Math.max(distance(before.toe, after.heel), distance(before.heel, after.toe))
  return { center, toe, heel, unordered: Math.min(Math.max(toe, heel), swapped) }
}
