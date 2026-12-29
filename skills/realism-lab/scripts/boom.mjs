/**
 * Centered perspective camera, Y up by default. No engine dependency.
 * Input vectors and AABB bounds are arrays of three numbers in the same space.
 * 'back' points from the anchor toward the eye. Vertical field of view is in
 * radians. Hold orientation fixed within a cast. Exclude the player and triggers.
 */
const basis = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const plus = (a, b, t) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t]
function vector(v) {
  if (!v || v.length !== 3 || !Number.isFinite(v[0]) || !Number.isFinite(v[1]) || !Number.isFinite(v[2]))
    throw TypeError('Use finite XYZ vectors')
}
function unit(p) {
  const len = Math.hypot(...p)
  if (!(len > 1e-12 && Number.isFinite(len))) throw RangeError('The camera basis is degenerate')
  return [p[0] / len, p[1] / len, p[2] / len]
}

export function gate({ back, up = basis[1], aspect, vFov, near }) {
  vector(back)
  vector(up)
  if (
    ![aspect, vFov, near].every(Number.isFinite) ||
    aspect <= 0 ||
    near <= 0 ||
    vFov <= 0 ||
    vFov >= Math.PI
  )
    throw RangeError('Invalid perspective parameters')
  const z = unit(back)
  const x = unit(cross(up, z))
  const y = cross(z, x)
  const h = Math.tan(vFov * 0.5) * near,
    w = h * aspect
  if (!Number.isFinite(w) || !Number.isFinite(h) || Math.min(h, w) <= 0)
    throw RangeError('Invalid gate dimensions')
  return { back: z, up: y, right: x, w, h, near }
}

// Separating axes for a fixed polyhedron translating against axis-aligned
// boxes. Project the shape once per pose and reuse its spans for every box.
function spans(g, box) {
  const { back: z, right: x, up: y, w, h, near: n } = g
  const axes = [...basis, z],
    edges = [x, y]
  if (box) {
    axes.push(x, y)
    edges.push(z)
  } else {
    for (const sign of [-1, 1]) {
      axes.push(plus(x, z, (sign * w) / n), plus(y, z, (sign * h) / n))
      for (const side of [-1, 1]) edges.push(plus(plus(z, x, (sign * w) / n), y, (side * h) / n))
    }
  }
  for (const edge of edges)
    for (const dir of basis) {
      const a = cross(edge, dir)
      if (Math.hypot(...a) > 1e-12) axes.push(a)
    }
  return axes.map((axis) => {
    const a = unit(axis)
    const speed = dot(a, z)
    const base = w * Math.abs(dot(a, x)) + h * Math.abs(dot(a, y))
    const tip = n * speed
    const lo = box ? -base + Math.min(0, tip) : Math.min(-base, tip)
    const hi = box ? base + Math.max(0, tip) : Math.max(base, tip)
    return { x: a[0], y: a[1], z: a[2], lo, hi, speed }
  })
}

function contact(anchor, axes, obstacle, limit) {
  const { min, max } = obstacle
  vector(min)
  vector(max)
  const sx = (max[0] - min[0]) * 0.5,
    sy = (max[1] - min[1]) * 0.5,
    sz = (max[2] - min[2]) * 0.5
  if (sx < 0 || sy < 0 || sz < 0) throw RangeError('Inverted obstacle bounds')
  const ox = min[0] - anchor[0] + sx,
    oy = min[1] - anchor[1] + sy,
    oz = min[2] - anchor[2] + sz
  let start = 0,
    end = limit
  for (const axis of axes) {
    const { x, y, z, speed, lo, hi } = axis
    const d = x * ox + y * oy + z * oz
    const radius = Math.abs(x) * sx + Math.abs(y) * sy + Math.abs(z) * sz
    const left = d - radius - hi,
      right = d + radius - lo
    if (Math.abs(speed) < 1e-13) {
      if (left > 1e-12 || right < -1e-12) return Infinity
    } else {
      const a = left / speed,
        b = right / speed
      start = Math.max(start, Math.min(a, b))
      end = Math.min(end, Math.max(a, b))
      if (start > end + 1e-12) return Infinity
    }
  }
  return start
}

export function castBoom(spec, obstacles, { skin = 0, shape = 'pyramid' } = {}) {
  const { anchor, length } = spec
  vector(anchor)
  const g = gate(spec)
  if (!Number.isFinite(length) || length < g.near || !Number.isFinite(skin) || skin < 0)
    throw RangeError('Invalid arm length or skin')
  if (shape !== 'pyramid' && shape !== 'box') throw RangeError('Unknown camera shape')
  const axes = spans(g, shape === 'box')
  let travel = length - g.near
  let hit = -1
  for (let k = 0; k < obstacles.length; k++) {
    const start = contact(anchor, axes, obstacles[k], travel)
    if (start <= travel) {
      hit = k
      travel = start
      if (travel === 0) break
    }
  }
  const blocked = hit !== -1 && travel <= 1e-10
  const distance = hit === -1 ? length : g.near + Math.max(0, travel - skin)
  // A blocked minimum is a report, not a usable camera. Recast from a different
  // anchor or projection. The caller decides when to change presentation.
  return { distance, hit, blocked, near: g.near, eye: blocked ? null : plus(anchor, g.back, distance) }
}

/** If the initial sensor volume intersects, retry with a shorter near plane.
 * Apply the reported near distance to the actual projection that same frame.
 * The input is unchanged. Set a floor for depth precision in the caller's units. */
export function resolveBoom(spec, obstacles, minimum, options) {
  if (!(minimum > 0 && minimum <= spec.near && Number.isFinite(minimum)))
    throw RangeError('Invalid near floor')
  let near = spec.near
  for (;;) {
    const result = castBoom({ ...spec, near }, obstacles, options)
    if (!result.blocked || near === minimum) return result
    near = Math.max(minimum, near * 0.5)
  }
}

/** Move a scalar toward a static goal. A step from rest halves its error in
 * halfTime seconds. Compression takes priority over the release spring. */
export function followBoom(previous, cast, dt, halfTime = 0.12) {
  if (!Number.isFinite(dt) || dt < 0 || !(halfTime > 0) || !Number.isFinite(halfTime))
    throw RangeError('Invalid time')
  if (cast.blocked) return null
  const target = cast.distance
  if (!Number.isFinite(target) || target <= 0) throw RangeError('Invalid target distance')
  if (!previous) return { distance: target, velocity: 0 }
  const { distance, velocity } = previous
  if (!Number.isFinite(distance) || !Number.isFinite(velocity) || velocity < 0 || distance < 0)
    throw RangeError('Invalid spring state')
  if (distance >= target) return { distance: target, velocity: 0 }
  if (distance < cast.near) return { distance: cast.near, velocity: 0 }
  const k = 1.6783469900166605 / halfTime
  const x = distance - target
  if (dt === 0) return { distance, velocity }
  if (k * dt > 80) return { distance: target, velocity: 0 }
  const tail = Math.exp(-k * dt)
  const tangent = velocity + k * x
  const next = target + (x + dt * tangent) * tail
  if (next >= target) return { distance: target, velocity: 0 }
  return {
    distance: Math.max(distance, next),
    velocity: Math.max(0, (velocity - k * dt * tangent) * tail),
  }
}
