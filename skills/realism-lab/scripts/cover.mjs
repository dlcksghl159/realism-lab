/**
 * Fill holes in authored camera boxes with a conservative, offline supplement.
 * Supply the bounds of each triangle as { min: [x,y,z], max: [x,y,z] } in
 * world units. Read the actual packed vertices after decode and transforms.
 * Exclude triggers, alpha cards and movable parts. Treat movers separately.
 *
 * Every emitted box encloses the union of its fragments. A large sloping
 * triangle can still produce a very loose bound. Split it before this step.
 */
const order = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
]
function check(b) {
  for (let k = 0; k < 3; k++)
    if (!Number.isFinite(b.min[k]) || !Number.isFinite(b.max[k]) || b.max[k] < b.min[k])
      throw RangeError('Expected finite ordered world bounds')
}
function inside(b, proxies) {
  for (const p of proxies)
    if (
      p.min[0] <= b.min[0] &&
      p.max[0] >= b.max[0] &&
      p.min[1] <= b.min[1] &&
      p.max[1] >= b.max[1] &&
      p.min[2] <= b.min[2] &&
      p.max[2] >= b.max[2]
    )
      return true
  return false
}
function extend(a, b) {
  for (let k = 0; k < 3; k++) {
    a.min[k] = Math.min(a.min[k], b.min[k])
    a.max[k] = Math.max(a.max[k], b.max[k])
  }
}
function clone(b) {
  return { min: [...b.min], max: [...b.max], start: [...b.start], end: [...b.end] }
}
function merge(boxes, axis) {
  // Only combine touching runs whose other cell ranges agree exactly.
  const j = (axis + 1) % 3,
    k = (axis + 2) % 3
  boxes.sort(
    (a, b) =>
      a.start[j] - b.start[j] ||
      a.start[k] - b.start[k] ||
      a.end[j] - b.end[j] ||
      a.end[k] - b.end[k] ||
      a.start[axis] - b.start[axis],
  )
  const out = []
  for (const b of boxes) {
    const last = out.at(-1)
    if (
      last &&
      last.end[axis] + 1 === b.start[axis] &&
      last.start[j] === b.start[j] &&
      last.end[j] === b.end[j] &&
      last.start[k] === b.start[k] &&
      last.end[k] === b.end[k]
    ) {
      extend(last, b)
      last.end[axis] = b.end[axis]
    } else out.push(b)
  }
  return out
}
function volume(boxes) {
  let v = 0
  for (const b of boxes) v += (b.max[0] - b.min[0]) * (b.max[1] - b.min[1]) * (b.max[2] - b.min[2])
  return v
}

export function coverBounds(
  bounds,
  proxies,
  { cell = 0.16, maxCells = 300000, maxVisits = 5000000 } = {},
) {
  if (
    !(cell > 0 && Number.isFinite(cell)) ||
    ![maxCells, maxVisits].every((x) => Number.isSafeInteger(x) && x > 0)
  )
    throw RangeError('Invalid grid budget')
  for (const p of proxies) check(p)
  let seen = 0,
    missing = 0,
    visits = 0
  const grid = new Map()
  const index = (x) => Math.floor(x / cell)
  for (const box of bounds) {
    check(box)
    seen++
    if (inside(box, proxies)) continue
    missing++
    const { min, max } = box
    const first = [index(min[0]), index(min[1]), index(min[2])]
    const last = [index(max[0]), index(max[1]), index(max[2])]
    if (![...first, ...last].every((x) => Number.isSafeInteger(x) && Math.abs(x) < 2 ** 48))
      throw RangeError('Grid coordinates too large')
    for (let x = first[0]; x <= last[0]; x++)
      for (let y = first[1]; y <= last[1]; y++)
        for (let z = first[2]; z <= last[2]; z++) {
          if (++visits > maxVisits) throw RangeError('Grid visit budget exhausted')
          const start = [x, y, z]
          const part = { start, end: [...start], min: [...min], max: [...max] }
          for (let k = 0; k < 3; k++) {
            // Leave outside endpoints untouched, including boundary rounding.
            if (start[k] > first[k]) part.min[k] = Math.max(min[k], start[k] * cell)
            if (start[k] < last[k]) part.max[k] = Math.min(max[k], (start[k] + 1) * cell)
            part.min[k] = Math.min(part.min[k], max[k])
            part.max[k] = Math.max(part.max[k], min[k])
          }
          const key = start.join(',')
          const a = grid.get(key)
          if (a) extend(a, part)
          else {
            if (grid.size >= maxCells) throw RangeError('Grid cell budget exhausted')
            grid.set(key, part)
          }
        }
  }
  const cells = Array.from(grid.values()).filter((b) => !inside(b, proxies))
  let best = null
  for (const axes of order) {
    let blocks = cells.map(clone)
    for (const axis of axes) blocks = merge(blocks, axis)
    const size = blocks.length,
      sum = volume(blocks)
    if (!best || size < best.boxes.length || (size === best.boxes.length && sum < best.volume)) {
      best = { axes: [...axes], volume: sum, boxes: blocks.map(({ min, max }) => ({ min, max })) }
    }
  }
  return { seen, missing, visits, occupied: grid.size, cells: cells.length, ...best }
}

function intersects(lo, hi, q) {
  return (
    q.min[0] <= hi[0] &&
    q.max[0] >= lo[0] &&
    q.min[1] <= hi[1] &&
    q.max[1] >= lo[1] &&
    q.min[2] <= hi[2] &&
    q.max[2] >= lo[2]
  )
}
function branch(boxes) {
  const node = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }
  for (const b of boxes) extend(node, b)
  if (boxes.length <= 6) node.items = boxes
  else {
    let a = 0
    for (let j = 1; j < 3; j++) if (node.max[j] - node.min[j] > node.max[a] - node.min[a]) a = j
    boxes.sort((x, y) => x.min[a] + x.max[a] - y.min[a] - y.max[a])
    const mid = boxes.length >> 1
    node.left = branch(boxes.slice(0, mid))
    node.right = branch(boxes.slice(mid))
  }
  return node
}
function collect(node, lo, hi, found) {
  if (!intersects(lo, hi, node)) return
  if (node.items) {
    for (const b of node.items) if (intersects(lo, hi, b)) found.push(b)
  } else {
    collect(node.left, lo, hi, found)
    collect(node.right, lo, hi, found)
  }
}

/** Static broad phase. Do not modify input boxes after construction.
 * Call the returned function with {min, max} enclosing the entire sweep,
 * including sensor corners and any forecast. Test moving boxes separately. */
export function staticQuery(boxes) {
  const list = Array.from(boxes)
  for (const b of list) check(b)
  const node = branch(list)
  return (box) => {
    check(box)
    const found = []
    collect(node, box.min, box.max, found)
    return found
  }
}
