/** One player, one item at a time. The caller resolves hits and validates the drop.
 * Use display coordinates. A site hit on a tap and a fit while dragging
 * can use different tests. Cancel on a change of view or interaction mode.
 */
import { Tap } from './selection.mjs'

function token(id) {
  if (Number.isSafeInteger(id) || (typeof id === 'string' && id.length)) return id
  throw TypeError('Use a nonempty string or a safe integer')
}

/** On an item, a tap takes priority over a site behind it. While dragging
 * the caller supplies the candidate drop site underneath the carried item.
 */
export class Pickup {
  #tap
  #method
  #selection = null
  #press = null

  constructor({ method = 'both', travel = 6 } = {}) {
    if (!['tap', 'drag', 'both'].includes(method)) throw RangeError('Unknown pickup method')
    this.#tap = new Tap(travel)
    this.#method = method
  }

  get method() {
    return this.#method
  }
  get owner() {
    return this.#tap.owner
  }
  get selected() {
    return this.#selection?.item ?? null
  }
  get dragging() {
    return this.#press?.dragging ? this.#press.item : null
  }

  /** A false return leaves the pointer free for other controls. */
  begin({ pointer, revision, x, y, item = null, site = null }) {
    if (this.#press) return false
    token(pointer)
    token(revision)
    if (item !== null) token(item)
    if (site !== null) token(site)
    if (this.#selection?.revision !== revision) this.#selection = null
    if (item === null && this.selected === null) return false
    const kind = item !== null ? 'item' : site !== null ? 'site' : 'blank'
    this.#tap.begin(pointer, kind, revision, x, y)
    this.#press = { revision, kind, item, site, dragging: false }
    return true
  }

  /** Deliver every observed point. A trip beyond travel cannot become a tap again. */
  move(pointer, x, y) {
    if (!this.#press || pointer !== this.owner) return null
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      this.cancel(pointer)
      return 'cancel'
    }
    if (this.#tap.move(pointer, x, y)) return 'press'
    this.#selection = null
    if (this.#press.kind !== 'item' || this.#method === 'tap') return 'blocked'
    this.#press.dragging = true
    return 'drag'
  }

  /** Only a drop proposes a change. Apply it once after checking the model.
   * Pass the final fit in drop, even on a release with no intermediate moves.
   */
  finish({ pointer, revision, x, y, item = null, site = null, drop = null }) {
    const p = this.#press
    if (!p || this.owner !== pointer) return null
    const phase = this.move(pointer, x, y)
    if (phase === 'cancel') return { action: 'cancel' }
    const same = this.#tap.finish(pointer, p.kind, revision, x, y)
    const previous = this.selected
    this.#press = this.#selection = null
    if (revision !== p.revision) return { action: 'cancel' }
    if (phase === 'drag')
      return drop === null
        ? { action: 'cancel' }
        : { action: 'drop', method: 'drag', item: p.item, site: token(drop), revision }
    if (!same || this.#method === 'drag') return { action: 'cancel' }
    if (same === 'item' && p.item === item && item !== previous) {
      this.#selection = { item, revision }
      return { action: 'select', item }
    }
    if (same === 'site' && p.site === site && item === null && previous !== null)
      return { action: 'drop', method: 'tap', item: previous, site, revision }
    return { action: 'cancel' }
  }

  /** Pointer-specific cancellation ignores secondary touches and capture
   * loss after release. Omit the argument on blur, menu, escape or suspension.
   */
  cancel(pointer) {
    if (pointer !== undefined && (this.owner === null || this.owner !== pointer)) return false
    const changed = !!(this.#press || this.#selection)
    this.#tap.cancel()
    this.#press = this.#selection = null
    return changed
  }
}
/** Bound a distance threshold from labeled paths. Include press and release.
 * A tap permits equality. An excursion away and back still counts.
 * The small tolerance matches Tap in selection.mjs. Replay the candidate there.
 */
export function travelWindow(paths) {
  let lower = 0
  let upper = Infinity
  let tap = null
  let drag = null
  for (const [i, { method, points }] of Array.from(paths).entries()) {
    if (!['tap', 'drag'].includes(method) || !Array.isArray(points) || points.length < 2)
      throw TypeError('Supply a tap or drag with at least a press and release')
    let peak = 0
    for (const p of points) {
      if (p?.length !== 2 || !Number.isFinite(p[0]) || !Number.isFinite(p[1]))
        throw RangeError('Expected a finite display point')
      peak = Math.max(peak, Math.hypot(p[0] - points[0][0], p[1] - points[0][1]))
    }
    if (!Number.isFinite(peak)) throw RangeError('Rescale display coordinates')
    if (method === 'tap' && (tap === null || peak > lower)) {
      lower = peak
      tap = i
    }
    if (method === 'drag' && peak < upper) {
      upper = peak
      drag = i
    }
  }
  // Pick an interior threshold where possible. Confirm both comparisons using
  // the installed recognizer's tolerance and machine arithmetic.
  const floor = Math.max(0, lower - 1e-9)
  const mid = upper === Infinity || upper <= lower ? lower : lower + (upper - lower) / 2
  const accepts = (x) => lower <= x + 1e-9 && upper > x + 1e-9
  let sample = [mid, lower, floor].find(accepts) ?? null
  if (sample === null && lower < upper && 1e-9 < upper) {
    // Very narrow intervals can round outward on subtracting the tolerance.
    // Find the first representable threshold that accepts the largest tap.
    let a = 0
    let b = lower
    for (;;) {
      const x = a + (b - a) / 2
      if (x === a || x === b) break
      if (x + 1e-9 < lower) a = x
      else b = x
    }
    if (accepts(b)) sample = b
  }
  return { lower, upper, tap, drag, sample }
}
