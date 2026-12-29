/**
 * Trace two capsules. Each can rotate about a fixed axis at its own moving hub.
 * Both translations and angles are linear in phase [0, 1]. Right-handed
 * radians, consistent length units. This is a narrow-phase reference.
 */
const zero = [0, 0, 0]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const sq = (a) => dot(a, a)
const length = (a) => Math.hypot(...a)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s]
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const clamp = (s) => Math.min(1, Math.max(0, s))

function vector(v) {
  if (v?.length !== 3 || ![v[0], v[1], v[2]].every(Number.isFinite))
    throw RangeError('Expected a finite 3D vector')
  return [v[0], v[1], v[2]]
}

// Closest pair on [a,b] and [0,e]. Four edges of the parameter square plus
// its interior stationary point. Parallel and zero-length cases need the edges.
function closest(a, b, e) {
  const d = sub(b, a)
  const dd = sq(d)
  const ee = sq(e)
  let best
  function offer(u, v) {
    const point = add(a, d, u)
    const axis = add(point, e, -v)
    const distance2 = sq(axis)
    if (!best || distance2 < best.distance2) best = { u, v, point, axis, distance2 }
  }
  offer(0, ee ? clamp(dot(a, e) / ee) : 0)
  offer(1, ee ? clamp(dot(b, e) / ee) : 0)
  if (dd) {
    offer(clamp(-dot(a, d) / dd), 0)
    offer(clamp(dot(sub(e, a), d) / dd), 1)
    const n = cross(d, e)
    const nn = sq(n)
    if (nn) {
      const u = dot(cross(e, a), n) / nn
      const v = dot(cross(d, a), n) / nn
      if (u > 0 && u < 1 && v > 0 && v < 1) offer(u, v)
    }
  }
  return best
}

function radial(v, axis) {
  const fixed = add(zero, axis, dot(axis, v))
  const arm = sub(v, fixed)
  const tangent = cross(axis, v)
  return {
    radius: length(arm),
    rotate: (c, s) => add(add(fixed, arm, c), tangent, s),
  }
}

function checkPhase(t) {
  if (!Number.isFinite(t) || t < 0 || t > 1) throw RangeError('Phase must lie in [0,1]')
}

function direction(axis) {
  const k = vector(axis)
  const size = length(k)
  if (!(size > 0) || !Number.isFinite(1 / size) || !Number.isFinite(size))
    throw RangeError('Zero or invalid turn axis')
  return k.map((v) => v / size)
}

// target.a and .b are always world points at phase zero. Their offsets from
// the second hub rotate. target.move translates that hub over the interval.
function revolve({ hub, axis, turn }, a, b) {
  const center = vector(hub)
  const u = direction(axis)
  if (!Number.isFinite(turn) || Math.abs(turn) > 2 * Math.PI) throw RangeError('Invalid target turn')
  const start = sub(a, center)
  const left = radial(start, u)
  const right = radial(sub(b, center), u)
  return {
    turn,
    scale: length(center),
    accel: Math.max(left.radius, right.radius) * turn * turn,
    at(t) {
      const x = Math.cos(t * turn),
        y = Math.sin(t * turn)
      const first = left.rotate(x, y)
      return { shift: sub(first, start), edge: sub(right.rotate(x, y), first) }
    },
  }
}

export function swing({ hub, move = zero, turn, axis, blade, target }) {
  const pivot = vector(hub)
  const start = vector(target.a)
  const e = sub(vector(target.b), start)
  const change = vector(target.move === undefined ? zero : target.move)
  const base = sub(pivot, start)
  const relative = sub(vector(move), change)
  const unit = direction(axis)
  const spin = target.spin === undefined ? null : revolve(target.spin, start, target.b)
  const left = radial(vector(blade.a), unit)
  const right = radial(vector(blade.b), unit)
  const reach = Math.max(left.radius, right.radius)
  const thickness = blade.radius
  const other = target.radius
  const radius = thickness + other
  const scale = Math.max(
    1,
    length(pivot),
    length(start),
    length(e),
    spin ? spin.scale : 0,
    length(change),
    length(relative),
    length(blade.a),
    length(blade.b),
    radius,
  )
  if (
    ![turn, thickness, other, scale].every(Number.isFinite) ||
    thickness < 0 ||
    other < 0 ||
    Math.abs(turn) > 2 * Math.PI ||
    scale > 1e12
  )
    throw RangeError('Use local coordinates, finite nonnegative radii and at most one turn per span')
  const guard = 128 * Number.EPSILON * scale * (1 + Math.abs(turn) + (spin ? Math.abs(spin.turn) : 0))
  const accel = reach * turn * turn + (spin ? spin.accel : 0)

  function sample(t) {
    const pose = spin && t !== 0 && spin.turn !== 0 ? spin.at(t) : null
    const shift = pose ? pose.shift : zero
    const edge = pose ? pose.edge : e
    const anchor = add(base, relative, t)
    const h = pose ? sub(anchor, shift) : anchor
    const c = Math.cos(t * turn)
    const s = Math.sin(t * turn)
    const a = add(h, left.rotate(c, s))
    const b = add(h, right.rotate(c, s))
    const pair = closest(a, b, edge)
    const distance = Math.sqrt(pair.distance2)
    const n = distance > guard ? pair.axis.map((x) => x / distance) : null
    return { a, b, t, pair, n, edge, shift, gap: distance - radius }
  }

  function describe(p) {
    const centre = add(add(start, change, p.t), p.shift)
    const onBlade = add(centre, p.pair.point)
    const onTarget = add(centre, p.edge, p.pair.v)
    const n = p.n
    return {
      phase: p.t,
      gap: p.gap,
      bladeFraction: p.pair.u,
      targetFraction: p.pair.v,
      normal: n,
      bladePoint: n ? add(onBlade, n, -thickness) : null,
      targetPoint: n ? add(onTarget, n, other) : null,
    }
  }

  function at(t) {
    checkPhase(t)
    return describe(sample(t))
  }

  function separated(l, r, n) {
    if (!n) return false
    const width = r.t - l.t
    // On a fixed axis each rotating end differs from its chord by at most
    // max |second derivative| * width^2 / 8. Translation is already linear.
    const pad = guard + (accel * width * width) / 8
    const startGap = Math.min(dot(n, l.a), dot(n, l.b)) - Math.max(0, dot(n, l.edge))
    const endGap = Math.min(dot(n, r.a), dot(n, r.b)) - Math.max(0, dot(n, r.edge))
    return Math.min(startGap, endGap) > radius + pad
  }

  function changingAxis(l, r) {
    if (!l.n || !r.n) return false
    const limit = radius + guard + (accel * (r.t - l.t) ** 2) / 8
    const x = dot(l.n, l.edge),
      y = dot(r.n, r.edge)
    if (Math.min(dot(l.n, l.a), dot(l.n, l.b)) <= limit + Math.max(0, x)) return false
    if (Math.min(dot(r.n, r.a), dot(r.n, r.b)) <= limit + Math.max(0, y)) return false
    // A linearly varying direction and endpoint chord give a quadratic.
    // Check its middle Bernstein coefficient for every endpoint pairing.
    const across = Math.min(dot(l.n, r.a) + dot(r.n, l.a), dot(l.n, r.b) + dot(r.n, l.b))
    const opposite = spin ? dot(l.n, r.edge) + dot(r.n, l.edge) : x + y
    return across > 2 * limit + Math.max(0, opposite)
  }

  function trace({ start = 0, end = 1, tolerance = 1e-5, budget = 96, follow = true } = {}) {
    checkPhase(start)
    checkPhase(end)
    if (
      !(end >= start) ||
      !(tolerance > 0) ||
      !Number.isFinite(tolerance) ||
      !Number.isSafeInteger(budget) ||
      budget < 2
    )
      throw RangeError('Invalid tracing limits')
    let samples = 0
    const visit = (t) => {
      samples++
      return sample(t)
    }
    let pending = Infinity
    let limit = null
    const defer = (l, why) => {
      pending = Math.min(pending, l.t)
      limit ||= why
      return null
    }
    const first = visit(start)
    const last = start === end ? first : visit(end)
    function search(l, r) {
      if (l.gap <= 0) return { lo: l.t, pose: l }
      if (r.gap > 0 && (separated(l, r, l.n) || separated(l, r, r.n) || (follow && changingAxis(l, r))))
        return null
      if (r.gap <= 0 && r.t - l.t <= tolerance) return { lo: l.t, pose: r }
      const mid = l.t + (r.t - l.t) / 2
      if (samples >= budget || !(mid > l.t && mid < r.t)) {
        defer(l, samples >= budget ? 'budget' : 'precision')
        return r.gap <= 0 ? { lo: l.t, pose: r } : null
      }
      const m = visit(mid)
      if (m.gap > 0 && r.gap > 0 && separated(l, r, m.n)) return null
      return search(l, m) || search(m, r)
    }
    const hit = search(first, last)
    if (hit) {
      const low = Math.min(pending, hit.lo)
      const high = hit.pose.t
      return {
        state: 'hit',
        window: [low, high],
        precise: high - low <= tolerance,
        contact: describe(hit.pose),
        samples,
        limit,
      }
    }
    return Number.isFinite(pending)
      ? { state: 'uncertain', window: [pending, end], contact: null, precise: false, samples, limit }
      : { state: 'clear', window: null, contact: null, precise: true, samples, limit: null }
  }
  return { at, trace }
}
/** Broad phase for the same motion as swing(). The motion path for each
 * endpoint departs from its chord by at most radiusFromAxis * turn² / 8.
 * Endpoint order is fixed. A changing pivot or eased angle needs new spans.
 */
export function sweepBounds({ hub, move = zero, turn, axis, blade }) {
  const start = vector(hub),
    shift = vector(move),
    end = add(start, shift)
  const u = direction(axis)
  const a = vector(blade.a),
    b = vector(blade.b),
    r = blade.radius
  const scale = Math.max(1, length(start), length(shift), length(a), length(b), r)
  if (
    !Number.isFinite(turn) ||
    Math.abs(turn) > 2 * Math.PI ||
    !Number.isFinite(r) ||
    r < 0 ||
    !Number.isFinite(scale) ||
    scale > 1e12
  )
    throw new RangeError('Expected one turn or less and local coordinates')
  const min = [Infinity, Infinity, Infinity],
    max = [-Infinity, -Infinity, -Infinity]
  const c = Math.cos(turn),
    s = Math.sin(turn)
  for (const p of [a, b]) {
    const orbit = radial(p, u)
    const q = orbit.rotate(c, s)
    const margin = r + (orbit.radius * turn * turn) / 8 + scale * 128 * Number.EPSILON
    for (let i = 0; i < 3; i++) {
      const f = start[i] + p[i],
        t = end[i] + q[i]
      min[i] = Math.min(min[i], Math.min(f, t) - margin)
      max[i] = Math.max(max[i], Math.max(f, t) + margin)
    }
  }
  return { min, max }
}

export function targetBounds({ a, b, radius, move, spin }) {
  const pivot = spin === undefined ? { hub: zero, turn: 0, axis: [1, 0, 0] } : spin
  const h = vector(pivot.hub)
  return sweepBounds({ ...pivot, move, blade: { a: sub(vector(a), h), b: sub(vector(b), h), radius } })
}

export function overlapBounds(a, b) {
  for (let k = 0; k < 3; k++) if (a.max[k] < b.min[k] || b.max[k] < a.min[k]) return false
  return true
}
