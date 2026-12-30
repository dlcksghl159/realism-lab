// Shared camera projection. Vectors are XYZ. Matrix columns are world basis axes.
export const tau = Math.PI * 2
export const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x))
export const mix = (a, b, f) => a + (b - a) * f
export const smooth = (x) => {
  x = clamp(x)
  return x * x * (3 - 2 * x)
}
export const lerp = (a, b, f) => a.map((x, i) => mix(x, b[i], f))
export const add = ([x, y, z], [a, b, c]) => [x + a, y + b, z + c]
export const sub = ([x, y, z], [a, b, c]) => [x - a, y - b, z - c]
export const mul = ([x, y, z], f) => [x * f, y * f, z * f]
export const dot = ([x, y, z], [a, b, c]) => x * a + y * b + z * c
export const cross = ([x, y, z], [a, b, c]) => [y * c - z * b, z * a - x * c, x * b - y * a]
export const norm = (v) => Math.sqrt(dot(v, v))
export const unit = (v) => mul(v, 1 / (norm(v) || 1))
export const xyz = (pose, [x, y, z]) =>
  add(pose.p, add(mul(pose.x, x), add(mul(pose.y, y), mul(pose.z, z))))
export const matrix = ({ x, y, z, p }) => new Float32Array([...x, 0, ...y, 0, ...z, 0, ...p, 1])
export const axes = { p: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }
export const frame = (p, up, front = axes.z) => {
  const y = unit(up),
    x = unit(cross(y, front))
  return { p, x, y, z: cross(x, y) }
}
export const linear = (a, b, f) => a.map((v, i) => lerp(v, b[i], f))
export function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
// Camera local +Z points back from the scene.
export function camera(p, look, w, h, vertical = 27) {
  const z = unit(sub(p, look)),
    x = unit(cross(axes.y, z)),
    y = cross(z, x)
  const sy = Math.tan((vertical * Math.PI) / 360),
    sx = (sy * w) / h
  const project = (point) => {
    const d = sub(point, p),
      depth = -dot(d, z)
    return [(1 + dot(d, x) / (depth * sx)) * w * 0.5, (1 - dot(d, y) / (depth * sy)) * h * 0.5, depth]
  }
  const dir = (left, top) =>
    unit(sub(add(mul(x, sx * ((2 * left) / w - 1)), mul(y, sy * (1 - (2 * top) / h))), z))
  return { p, x, y, z, sx, sy, w, h, look, vertical, project, dir }
}
export function lens(width, height, subject, controls = {}) {
  const {
    azimuth = 0.15,
    elevation = 0.095,
    distance = 4.95,
    offset = 0.27,
    height: aim = 0.675,
  } = controls
  const a = width / height
  const look = [subject + offset * clamp((a - 0.8) * 1.35), aim, 0]
  const r = distance * Math.max(1, 1.17 / a)
  const d = Math.cos(elevation) * r
  return camera(
    add(look, [Math.sin(azimuth) * d, Math.sin(elevation) * r, Math.cos(azimuth) * d]),
    look,
    width,
    height,
  )
}
