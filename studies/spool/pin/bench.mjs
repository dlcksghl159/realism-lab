// Test bench and figure only. These cameras reproduce the two rooms. The
// extra azimuth and viewport origin exercise less convenient views.
export function camera(kind, width = 960, height = 600, left = 0, top = 0, azimuth = 0) {
  const flat = kind === 'overhead'
  const scale = flat ? Math.min(width / 160, height / 100) : Math.min(width / 166, height / 112)
  const cx = left + width / 2, cy = top + height / 2, f = 300 * scale
  const pitch = 38 * Math.PI / 180
  const s = Math.sin(pitch), c = Math.cos(pitch)
  const a = Math.cos(azimuth), b = Math.sin(azimuth)
  function project(x, y, z) {
    const right = a * x - b * z
    const near = b * x + a * z
    if (flat) return { u: cx + scale * right, v: cy + scale * near }
    const depth = 300 - s * (y - 8) - c * near
    if (depth < 2 || depth > 1800) return null
    const down = s * near - c * (y - 8)
    return { u: cx + f * right / depth, v: cy + f * down / depth }
  }
  // Independent reference. Intersect the camera ray with the plane at y.
  function ray({ u, v }, y) {
    const dx = (u - cx) / f, dy = (v - cy) / f
    const t = flat ? 300 : (8 + 300 * s - y) / (s + c * dy)
    if (t <= 0 || !Number.isFinite(t)) return null
    const right = t * dx, near = flat ? t * dy : 300 * c + t * (s * dy - c)
    return { x: a * right + b * near, y, z: -b * right + a * near }
  }
  return { project, ray, scale, vertical: flat ? scale : scale * s }
}

// Use a polar offset for the reference to avoid relying on pin's rotation.
export function point(grip, pose) {
  const r = Math.hypot(grip.x, grip.z)
  const angle = Math.atan2(grip.z, grip.x) - pose.yaw
  return {
    x: pose.x + r * Math.cos(angle),
    y: pose.h + grip.y,
    z: pose.z + r * Math.sin(angle)
  }
}

export const grip = { x: 0, y: 26, z: 6 }
export const start = { x: -42, z: 0, h: 0, yaw: 0 }
export const turn = { h: 12, yaw: Math.PI / 2 }

export function screen(view, pose, local = grip) {
  const { x, y, z } = point(local, pose)
  return view.project(x, y, z)
}

export function comparison(view, change = turn, du = 0, dv = 0) {
  const { u, v } = screen(view, start)
  const pointer = { u: u + du, v: v + dv }
  const delta = { ...change, x: start.x + du / view.scale, z: start.z + dv / view.vertical }
  const axis = view.project(start.x, grip.y, start.z)
  const center = view.ray({ u: axis.u + du, v: axis.v + dv }, grip.y + change.h)
  const follow = { ...change, x: center.x, z: center.z }
  function gap(pose) {
    const p = screen(view, pose)
    return Math.hypot(p.u - pointer.u, p.v - pointer.v)
  }
  return { pointer, delta, follow, gap }
}
