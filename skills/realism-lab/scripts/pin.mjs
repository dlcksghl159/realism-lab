// Positions in mm, yaw in radians, pointer and projection in the same pixels.
const finite = Number.isFinite
const xyz = p => finite(p?.x) && finite(p?.y) && finite(p?.z)
const uv = p => finite(p?.u) && finite(p?.v)
const valid = p => finite(p?.x) && finite(p?.z) && finite(p?.h) && finite(p?.yaw)
const clamp = (x, limit) => Math.max(-limit, Math.min(limit, x))

// Capture once, using the visible hit and the pose at press time.
export function localGrip(hit, pose) {
  if (!xyz(hit) || !valid(pose)) return null
  const c = Math.cos(pose.yaw), s = Math.sin(pose.yaw)
  const x = hit.x - pose.x, z = hit.z - pose.z
  const p = { x: c * x - s * z, y: hit.y - pose.h, z: s * x + c * z }
  return xyz(p) ? p : null
}

export function worldGrip(grip, pose) {
  if (!xyz(grip) || !valid(pose)) return null
  const c = Math.cos(pose.yaw), s = Math.sin(pose.yaw)
  const p = {
    x: pose.x + (c * grip.x + s * grip.z),
    y: pose.h + grip.y,
    z: pose.z + (c * grip.z - s * grip.x)
  }
  return xyz(p) ? p : null
}

// One fixed camera per solve. Project four possible contact positions at the
// requested lift and yaw. A perspective camera maps this rectangle to a quad.
export function pin(project, grip, pointer, pose, limits = {}) {
  if (typeof project !== 'function' || !uv(pointer) || !pose || !limits) return null
  const { h, yaw } = pose
  const { maxX = 57, maxZ = 26, maxH = 20 } = limits
  if (![maxX, maxZ, maxH, h, yaw].every(finite) || maxX <= 0 || maxZ <= 0 ||
      !(h >= 0 && h <= maxH)) return null
  const g = worldGrip(grip, { x: 0, z: 0, h, yaw })
  if (!g) return null
  const { u: targetU, v: targetV } = pointer
  function sample(x, z) {
    const p = project(x + g.x, g.y, z + g.z)
    return uv(p) ? { u: p.u, v: p.v } : null
  }
  const a = sample(-maxX, -maxZ), b = sample(maxX, -maxZ)
  const d = sample(-maxX, maxZ), c = sample(maxX, maxZ)
  if (!a || !b || !c || !d) return null

  // Use AB and AD as the image basis. C has coordinates (i,j). Its displacement
  // from (1,1) determines the relative perspective weights of B and D.
  const bu = b.u - a.u, bv = b.v - a.v, du = d.u - a.u, dv = d.v - a.v
  const det = bu * dv - bv * du
  const eps = 1e-10
  if (!(Math.abs(det) > eps * (bu * bu + bv * bv + du * du + dv * dv))) return null
  const alongB = (u, v) => ((u - a.u) * dv - (v - a.v) * du) / det
  const alongD = (u, v) => ((v - a.v) * bu - (u - a.u) * bv) / det
  const i = alongB(c.u, c.v), j = alongD(c.u, c.v), k = i + j - 1
  if (!(i > eps && j > eps && k > eps)) return null
  const wb = i / k, wd = j / k
  const s = alongB(targetU, targetV), t = alongD(targetU, targetV)
  const w = 1 - s - t + s / wb + t / wd
  if (!(w > eps)) return null // parallel ray or a point beyond the horizon

  const rawX = maxX * (2 * (s / wb / w) - 1)
  const rawZ = maxZ * (2 * (t / wd / w) - 1)
  if (!finite(rawX) || !finite(rawZ)) return null
  const x = clamp(rawX, maxX), z = clamp(rawZ, maxZ)
  const limited = Math.abs(rawX - x) > 1e-9 || Math.abs(rawZ - z) > 1e-9

  // Check the actual rendered contact, even after a stop. Reject inconsistent
  // projections instead of reporting a change of camera as a mechanical limit.
  const actual = sample(x, z)
  if (!actual) return null
  const { u, v } = actual
  const fx = (x / maxX + 1) / 2, fz = (z / maxZ + 1) / 2
  const depth = 1 + (wb - 1) * fx + (wd - 1) * fz
  const expectedU = a.u + (wb * fx * bu + wd * fz * du) / depth
  const expectedV = a.v + (wb * fx * bv + wd * fz * dv) / depth
  const error = Math.hypot(u - targetU, v - targetV)
  if (!finite(error) || !(Math.hypot(u - expectedU, v - expectedV) <= 1e-6) ||
      (!limited && error > 1e-6)) return null
  return { x, z, h, yaw, u, v, error, limited }
}
