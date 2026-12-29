/** A disk on a flat XZ floor, static axis-aligned boxes, one common vertical interval. */
import { slideDisk, sweepDisk } from './motor.mjs'

/** Least change satisfying n dot motion >= 0 for all outward normals.
 * In 2D the nearest point is the request, a boundary projection, or the origin. */
export function clipPlanes(dx, dz, normals) {
  if (!Array.isArray(normals) || !Number.isFinite(Math.hypot(dx, dz)))
    throw RangeError('Finite displacement and an array of normals required')
  const ns = normals.map((n) => {
    const r = Math.hypot(n.x, n.z)
    if (!Number.isFinite(r) || r <= 0) throw RangeError('Nonzero finite outward normal required')
    return { x: n.x / r, z: n.z / r }
  })
  const tol = 1e-12 * Math.hypot(dx, dz)
  const fits = (x, z) => ns.every((n) => n.x * x + n.z * z >= -tol)
  if (fits(dx, dz)) return { x: dx, z: dz }
  let best = Math.hypot(dx, dz),
    move = { x: 0, z: 0 }
  for (const n of ns) {
    const h = dx * n.x + dz * n.z
    if (h >= 0 || -h > best) continue
    const x = dx - n.x * h,
      z = dz - n.z * h
    if (fits(x, z) && -h < best) {
      best = -h
      move = { x, z }
    }
  }
  return move
}

function gathering(x, z, radius, boxes, margin) {
  const result = []
  for (let i = 0; i < boxes.length; i++) {
    const { min: a, max: b } = boxes[i]
    const u = x - Math.max(a[0], Math.min(b[0], x))
    const v = z - Math.max(a[2], Math.min(b[2], z))
    const r = Math.hypot(u, v)
    if (r <= radius + margin && r > 0) result.push({ index: i, x: u / r, z: v / r })
  }
  return result
}

/** As in slideDisk, check blocked and exhausted. Use a skin far smaller than a step.
 * The final contacts are separate from earlier impacts, so they can release on departure. */
export function slideContacts(x, z, dx, dz, radius, boxes, { skin = 1e-5, iterations = 6 } = {}) {
  if (!Number.isFinite(Math.hypot(dx, dz))) throw RangeError('Expected finite displacement')
  const recovered = slideDisk(x, z, 0, 0, radius, boxes, { skin, iterations })
  if (recovered.blocked) return { ...recovered, contacts: [] }
  x = recovered.x
  z = recovered.z
  const eps = Math.max(1e-12, radius * 1e-10)
  const margin = skin + eps
  const hits = []
  for (let i = 0; i < iterations && Math.hypot(dx, dz) > eps; i++) {
    let first = null
    for (let j = 0; j < boxes.length; j++) {
      const h = sweepDisk(x, z, dx, dz, radius, boxes[j])
      if (h === null) continue
      const vn = dx * h.x + dz * h.z
      if (vn >= -eps) continue
      if (!first || h.time < first.time) first = { ...h, index: j }
    }
    if (!first) {
      x += dx
      z += dz
      dx = dz = 0
      break
    }
    hits.push(first)
    const inward = -(first.x * dx + first.z * dz)
    const travel = Math.max(0, first.time - skin / Math.max(eps, inward))
    x += dx * travel
    z += dz * travel
    const nearby = gathering(x, z, radius, boxes, margin)
    // At a grazing hit the backed-up point may lie farther than one skin from the arc.
    if (!nearby.some((n) => n.index === first.index)) nearby.push(first)
    const clipped = clipPlanes(dx * (1 - travel), dz * (1 - travel), nearby)
    dx = clipped.x
    dz = clipped.z
  }
  return {
    x,
    z,
    hits,
    blocked: false,
    exhausted: Math.hypot(dx, dz) > eps,
    contacts: gathering(x, z, radius, boxes, margin),
  }
}

/** A frictionless impact can end before the current tick does. Retain the
 * loss of inward motion and respect any constraints that still apply. */
export function velocityAfterSlide(vx, vz, move) {
  if (move.blocked || move.exhausted) return { x: 0, z: 0 }
  for (const n of move.hits) {
    const amount = Math.min(0, n.x * vx + n.z * vz)
    vx -= n.x * amount
    vz -= n.z * amount
  }
  return clipPlanes(vx, vz, move.contacts)
}
