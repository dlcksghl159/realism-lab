/**
 * Resolve a flat, round footprint against axis-aligned boxes. Coordinates
 * use X and Z. Pass only boxes overlapping the current vertical interval.
 * This is a static 2D move, not a full rigid-body or stair solver.
 */
function validDisk(x, z, r) {
  if (!(r > 0 && Number.isFinite(x) && Number.isFinite(z) && Number.isFinite(r)))
    throw RangeError('Expected a positive radius and finite coordinates')
}
function validBox(box) {
  const { min, max } = box
  if (
    !(
      min &&
      max &&
      [min[0], min[2], max[0], max[2]].every(Number.isFinite) &&
      min[0] <= max[0] &&
      min[2] <= max[2]
    )
  )
    throw RangeError('Expected ordered XZ bounds')
}
const clamp = (value, lo, hi) => Math.max(lo, Math.min(hi, value))
function overlap(x, z, r, box) {
  const { min: a, max: b } = box
  const ox = x - clamp(x, a[0], b[0]),
    oz = z - clamp(z, a[2], b[2])
  const distance = Math.hypot(ox, oz)
  if (distance >= r) return null
  if (distance > 1e-13) return { x: ox / distance, z: oz / distance, depth: r - distance }
  const exits = [x - a[0], b[0] - x, z - a[2], b[2] - z]
  const depth = Math.min(...exits)
  const index = exits.indexOf(depth)
  return { x: [-1, 1, 0, 0][index], z: [0, 0, -1, 1][index], depth: r + depth }
}
function clip(x, z, dx, dz, r, box) {
  const { min: a, max: b } = box
  const low = a[0],
    high = b[0],
    bottom = a[2],
    top = b[2]
  if (
    Math.max(x, x + dx) < low - r ||
    Math.min(x, x + dx) > high + r ||
    Math.max(z, z + dz) < bottom - r ||
    Math.min(z, z + dz) > top + r
  )
    return null
  let time = Infinity,
    nx = 0,
    nz = 0
  if (dx !== 0) {
    const t = ((dx > 0 ? low - r : high + r) - x) / dx,
      q = z + t * dz
    if (t >= -1e-12 && t <= 1 && q >= bottom && q <= top) {
      time = t
      nx = dx > 0 ? -1 : 1
    }
  }
  if (dz !== 0) {
    const t = ((dz > 0 ? bottom - r : top + r) - z) / dz,
      q = x + t * dx
    if (t >= -1e-12 && t <= 1 && t < time && q >= low && q <= high) {
      time = t
      nx = 0
      nz = dz > 0 ? -1 : 1
    }
  }
  // A square expansion catches the flat sides, but the four corners are arcs.
  const speed = dx * dx + dz * dz
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const ux = x - (sx < 0 ? low : high),
        uz = z - (sz < 0 ? bottom : top)
      const approach = ux * dx + uz * dz
      if (approach >= 0) continue
      const offset = ux * ux + uz * uz - r * r
      const det = approach * approach - speed * offset
      if (det <= 0) continue
      const t = Math.max(0, offset / (-approach + Math.sqrt(det)))
      if (t > 1 || t >= time) continue
      const vx = ux + t * dx,
        vz = uz + t * dz
      if (vx * sx < 0 || vz * sz < 0) continue
      const length = Math.hypot(vx, vz)
      if (!length) continue
      time = t
      nx = vx / length
      nz = vz / length
    }
  if (time === Infinity) return null
  return { time: Math.max(0, time), x: nx, z: nz }
}

/** First contact for a finite displacement. A pre-existing overlap has time zero. */
export function sweepDisk(x, z, dx, dz, radius, box) {
  validDisk(x, z, radius)
  validBox(box)
  if (!Number.isFinite(dx) || !Number.isFinite(dz)) throw RangeError('Non-finite displacement')
  const initial = overlap(x, z, radius, box)
  return initial ? { ...initial, time: 0 } : clip(x, z, dx, dz, radius, box)
}

export function slideDisk(x, z, dx, dz, radius, boxes, { skin = 1e-5, iterations = 6 } = {}) {
  validDisk(x, z, radius)
  if (
    !Number.isFinite(dx) ||
    !Number.isFinite(dz) ||
    !Number.isFinite(skin) ||
    skin < 0 ||
    !Number.isSafeInteger(iterations) ||
    iterations < 1 ||
    iterations > 64
  )
    throw RangeError('Invalid move parameters')
  const hits = []
  const tolerance = Math.max(1e-12, radius * 1e-10)
  for (const b of boxes) validBox(b)
  // A start inside a corner may require a few pushes. An impossible fit must
  // return an explicit failure so the caller can use the last safe checkpoint.
  const startX = x,
    startZ = z
  for (let i = 0; i <= iterations; i++) {
    let deepest = null
    for (const b of boxes) {
      const q = overlap(x, z, radius, b)
      if (q && q.depth > tolerance && (!deepest || q.depth > deepest.depth)) deepest = q
    }
    if (!deepest) break
    if (i === iterations) return { x: startX, z: startZ, hits, blocked: true, exhausted: true }
    x += deepest.x * (deepest.depth + skin)
    z += deepest.z * (deepest.depth + skin)
  }
  for (let i = 0; i < iterations && Math.hypot(dx, dz) > tolerance; i++) {
    let contact = null
    for (let j = 0; j < boxes.length; j++) {
      const c = clip(x, z, dx, dz, radius, boxes[j])
      if (c && (!contact || c.time < contact.time)) contact = { ...c, index: j }
    }
    if (!contact) {
      x += dx
      z += dz
      dx = dz = 0
      break
    }
    hits.push(contact)
    const approach = contact.x * dx + contact.z * dz
    const travel = Math.max(0, contact.time - skin / Math.max(-approach, tolerance))
    x += dx * travel
    z += dz * travel
    dx -= contact.x * approach
    dz -= contact.z * approach
    dx *= 1 - travel
    dz *= 1 - travel
  }
  return { x, z, hits, blocked: false, exhausted: Math.hypot(dx, dz) > tolerance }
}
