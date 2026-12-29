/** Screen-space picking for small UI and board targets.
 * Coordinates, reach and lead all use the same display units. Pass only visible
 * parts, front to back. Rebuild the picker after layout or projection changes.
 */
// Closed edges in display units. Keep the same allowance for every primitive.
const epsilon = 1e-9
const validId = (v) => (typeof v === 'string' && v.length > 0) || Number.isSafeInteger(v)
function positive(v, name) {
  if (!Number.isFinite(v) || v < 0) throw new RangeError(name)
}
function point(x, y) {
  if (!Number.isFinite(x) || !Number.isFinite(y)) throw new TypeError('Expected a finite point')
}

function buildDistance(shape) {
  const { disk, box, polygon } = shape
  if ([disk, box, polygon].filter((v) => v !== undefined).length !== 1)
    throw new TypeError('Expected one shape')
  if (disk !== undefined) {
    if (!Array.isArray(disk) || disk.length !== 3) throw new TypeError('disk = [x, y, radius]')
    const [cx, cy, r] = disk
    point(cx, cy)
    positive(r, 'radius')
    if (!r) throw new RangeError('Zero disk radius')
    return (x, y) => Math.max(0, Math.hypot(x - cx, y - cy) - r)
  }
  if (box !== undefined) {
    if (!Array.isArray(box) || (box.length !== 4 && box.length !== 5))
      throw new TypeError('box = [left, top, right, bottom, corner?]')
    const [left, top, right, bottom, r = 0] = box
    point(left, top)
    point(right, bottom)
    positive(r, 'corner')
    if (left >= right || top >= bottom || Math.min(right - left, bottom - top) < 2 * r)
      throw new RangeError('Box dimensions')
    return (x, y) => {
      const dx = Math.max(left + r - x, x - right + r, 0)
      const dy = Math.max(top + r - y, y - bottom + r, 0)
      return Math.max(0, Math.hypot(dx, dy) - r)
    }
  }

  // A simple polygon, either winding. Implicit closing edge. No holes.
  if (!Array.isArray(polygon) || polygon.length < 3) throw new TypeError('polygon = [[x,y], ...]')
  let area = 0
  for (const p of polygon) {
    if (!Array.isArray(p) || p.length !== 2) throw new TypeError('Expected a vertex')
    point(...p)
  }
  const edges = polygon.map(([x, y], i) => {
    const [u, v] = polygon[(i + 1) % polygon.length]
    const dx = u - x,
      dy = v - y,
      d = dx * dx + dy * dy
    if (!d) throw new RangeError('Repeated vertex')
    area += x * v - u * y
    return { x, y, v, dx, dy, d }
  })
  if (!area || !Number.isFinite(area)) throw new RangeError('Invalid polygon area')
  return (x, y) => {
    let sq = Infinity,
      inside = false
    for (const e of edges) {
      const u = x - e.x,
        v = y - e.y
      if (e.y > y !== e.v > y && u < (e.dx * v) / e.dy) inside = !inside
      const t = Math.max(0, Math.min(1, (u * e.dx + v * e.dy) / e.d))
      sq = Math.min(sq, (u - t * e.dx) ** 2 + (v - t * e.dy) ** 2)
    }
    return inside ? 0 : Math.sqrt(sq)
  }
}

/** Return a query function. An explicit null ID consumes a hit. Equal IDs form
 * a single target. If two parts overlap, their first direct hit wins.
 */
export function makePicker(layers) {
  if (!Array.isArray(layers)) throw new TypeError('Expected a list of visible shapes')
  const list = layers.map((row) => {
    if (!row || (row.id !== null && !validId(row.id)))
      throw new TypeError('Expected a target ID or null')
    return { id: row.id, dist: buildDistance(row) }
  })
  return (x, y) => {
    point(x, y)
    let id = null,
      distance = Infinity,
      other = null,
      next = Infinity
    // Maintain the two nearest distinct IDs, including inert UI.
    for (const a of list) {
      const d = a.dist(x, y)
      if (d <= epsilon) return { id: a.id, distance: 0, other: null, next: null }
      if (d < distance) {
        if (a.id !== id) {
          other = id
          next = distance
        }
        id = a.id
        distance = d
      } else if (a.id !== id && d < next) {
        other = a.id
        next = d
      }
    }
    return {
      id,
      distance: distance === Infinity ? null : distance,
      other,
      next: next === Infinity ? null : next,
    }
  }
}

/** Keep exact hits. In empty space an assist needs a nearby edge and a strict
 * lead over the runner-up, even if that runner-up is outside the reach.
 */
export function resolvePick(measurement, reach = 0, lead = 0) {
  positive(reach, 'reach')
  positive(lead, 'lead')
  const { id, distance, next } = measurement
  if (id === null || distance === null || distance > reach + epsilon) return null
  if (distance === 0) return id
  return next === null || next - distance > lead + epsilon ? id : null
}

/** Single-owner, release-to-confirm taps for discrete actions.
 * Use the same revision only while the same action and item are available.
 * Track every delivered point. A drag past travel permanently disarms this tap.
 */
export class Tap {
  #travel
  #press = null
  constructor(travel) {
    positive(travel, 'travel')
    this.#travel = travel
  }
  get owner() {
    return this.#press?.pointer ?? null
  }
  get armed() {
    return this.#press?.id ?? null
  }
  begin(pointer, id, revision, x, y) {
    if (this.#press || id === null) return false
    if (!validId(pointer) || !validId(id) || !validId(revision))
      throw new TypeError('Invalid pointer, item or revision')
    point(x, y)
    this.#press = { pointer, id, revision, x, y }
    return true
  }
  move(pointer, x, y) {
    const p = this.#press
    if (!p || p.pointer !== pointer) return false
    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      Math.hypot(x - p.x, y - p.y) > this.#travel + epsilon
    )
      p.id = null
    return p.id !== null
  }
  cancel(pointer = this.owner) {
    if (!this.#press || pointer !== this.owner) return false
    this.#press = null
    return true
  }
  finish(pointer, id, revision, x, y) {
    const p = this.#press
    if (!p || p.pointer !== pointer) return null
    this.move(pointer, x, y)
    this.#press = null
    return p.revision === revision && p.id === id ? id : null
  }
}
