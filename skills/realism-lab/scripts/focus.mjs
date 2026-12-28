/** Build a directional menu from one active scope. Pass all its enabled items in
 * sequential order, including scrollable content. Reveal the chosen item on move.
 * Rectangles use one coordinate system, origin at top left, positive extents.
 */
const directions = ['up', 'right', 'down', 'left']
function cost(a, b, axis, sign) {
  const dist = sign * (b[axis] - a[axis])
  if (dist <= 0) return Infinity
  const other = 1 - axis
  const slide = Math.abs(b[other] - a[other])
  const run = dist - (a[axis + 2] + b[axis + 2])
  const side = slide - (a[other + 2] + b[other + 2])
  // Reject a step into an adjacent column with only a tiny rise.
  if (run < 0 && side >= 0 && dist < slide * 0.58) return Infinity
  // Prefer shared rows and columns. Penalize edge gaps more than centre offsets.
  return Math.max(0, run) + 2.5 * Math.max(0, side) + 0.18 * dist + 0.33 * slide
}

export function focusMap(items) {
  if (!items.length) throw RangeError('Empty scope')
  const edges = new Map()
  const explicit = new Map()
  const rects = items.map(({ id, x, y, width, height }) => {
    if (typeof id !== 'string' || !id || edges.has(id)) throw RangeError('Use distinct names')
    if (
      ![x, y, width, height, x + width, y + height].every(Number.isFinite) ||
      Math.min(width, height) <= 0
    )
      throw RangeError('Use visible rectangles')
    edges.set(id, {})
    return [x + width / 2, y + height / 2, width / 2, height / 2]
  })
  items.forEach(({ id, links }, i) => {
    const row = edges.get(id)
    explicit.set(id, new Set(Object.keys(links ?? {})))
    const n = items.length
    row.next = items[(i + 1) % n].id
    row.previous = items[(i + n - 1) % n].id
    directions.forEach((dir, k) => {
      if (links && Object.hasOwn(links, dir)) {
        const to = links[dir]
        if (to !== null && !edges.has(to)) throw RangeError('Link to missing control')
        row[dir] = to ?? id
        return
      }
      let best = Infinity
      row[dir] = id
      rects.forEach((b, j) => {
        const value = cost(rects[i], b, k % 2 === 0 ? 1 : 0, k === 0 || k === 3 ? -1 : 1)
        if (value < best) {
          best = value
          row[dir] = items[j].id
        }
      })
    })
  })
  function move(id, dir) {
    const row = edges.get(id)
    if (!row || !Object.hasOwn(row, dir)) throw RangeError('Unknown item or direction')
    return row[dir]
  }
  // Optional one-step memory. Keep the result only across consecutive arrow
  // moves in the same layout. Explicit neighbors and slider ownership win.
  function walk(id, dir, previous = null) {
    const regular = move(id, dir)
    const k = directions.indexOf(dir)
    const reverse =
      k >= 0 &&
      previous?.to === id &&
      previous.dir === directions[(k + 2) % 4] &&
      previous.from !== id &&
      edges.has(previous.from) &&
      !explicit.get(id).has(dir)
    return { from: id, to: reverse ? previous.from : regular, dir }
  }

  // Only arrows by default. Test the recovery route separately.
  function audit(start, steps = directions) {
    if (!edges.has(start)) throw RangeError('Unknown entry')
    const reverse = new Map(Array.from(edges.keys(), (id) => [id, []]))
    const forward = new Map()
    for (const id of edges.keys()) {
      const choices = steps.map((dir) => move(id, dir))
      forward.set(id, choices)
      for (const to of choices) reverse.get(to).push(id)
    }
    const missing = (graph) => {
      const visited = new Set([start])
      for (const id of visited) for (const to of graph.get(id)) visited.add(to)
      return Array.from(edges.keys()).filter((id) => !visited.has(id))
    }
    return { unreachable: missing(forward), noReturn: missing(reverse) }
  }
  return { move, walk, audit }
}

/** After changing input owners wait for a neutral sample. Time in milliseconds.
 * Reports one direction per poll, never the accumulated repeats of a stalled frame.
 */
export class MenuStick {
  constructor({ engage = 0.6, release = 0.33, delay = 390, interval = 140 } = {}) {
    if (
      ![engage, release, delay, interval].every(Number.isFinite) ||
      release < 0 ||
      engage <= release ||
      engage > 1 ||
      delay < 0 ||
      interval <= 0
    )
      throw RangeError('Bad stick settings')
    Object.assign(this, { engage, release, delay, interval })
    this.reset()
  }
  reset() {
    this.armed = false
    this.last = null
    this.due = 0
  }
  step(x, y, time) {
    if (![x, y, time].every(Number.isFinite)) throw RangeError('Bad sample')
    const n = Math.max(Math.abs(x), Math.abs(y))
    if (n <= this.release) {
      this.armed = true
      this.last = null
      return null
    }
    if (!this.armed || (!this.last && n < this.engage)) return null
    const dir = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up'
    if (dir !== this.last) {
      if (n < this.engage) return null
      if (this.last && Math.abs(Math.abs(x) - Math.abs(y)) < 0.12) return null
      this.last = dir
      this.due = time + this.delay
      return dir
    }
    if (time < this.due) return null
    this.due = time + this.interval
    return dir
  }
}
