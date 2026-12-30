// Rigid rolling on a flat floor. Coordinates are [y, z] relative to the
// axle. +Y is up, positive travel moves the axle toward -Z.
const turn = 2 * Math.PI

function hull(points) {
  // Start at the lowest y, breaking flat-face ties toward -z.
  const sorted = points.sort(([y, z], [v, w]) => y - v || z - w)
  const chain = (rows) => {
    const out = []
    for (const p of rows) {
      const b = out.at(-1)
      if (b && p[0] === b[0] && p[1] === b[1]) continue
      while (out.length > 1) {
        const [y, z] = out.at(-2)
        const [v, w] = out.at(-1)
        if ((v - y) * (p[1] - z) > (w - z) * (p[0] - y)) break
        out.pop()
      }
      out.push(p)
    }
    out.pop()
    return out
  }
  return chain(sorted).concat(chain(sorted.reverse()))
}

/**
 * Build once from a finite section with (0, 0) strictly inside its hull.
 * at(s) returns axle height and unwrapped right-handed +X rotation in radians.
 * Distance s is signed horizontal axle displacement, starting at rotation zero.
 */
export function rolling(points) {
  if (!Array.isArray(points)) throw new TypeError('Expected an array of [y, z] pairs')
  let scale = 0
  for (const p of points) {
    if (p?.length !== 2 || !Number.isFinite(p[0]) || !Number.isFinite(p[1]))
      throw new TypeError('Expected finite [y, z] pairs')
    scale = Math.max(scale, Math.abs(p[0]), Math.abs(p[1]))
  }
  if (!scale) throw new RangeError('Empty wheel section')
  const ring = hull(points.map(([y, z]) => [y / scale, z / scale]))
  if (ring.length < 3) throw new RangeError('Wheel section needs area')

  // At each floor-facing edge, u is the pivot's rotated z relative to the
  // axle. It jumps back by the edge length. Between edges u grows with s.
  const [bottom, initial] = ring[0]
  const knots = [{ s: 0, angle: 0, h: -bottom, after: initial }]
  let length = 0, final = initial
  for (let i = 0; i < ring.length; i++) {
    const [y, z] = ring[i]
    const [v, w] = ring[(i + 1) % ring.length]
    const dy = v - y, dz = w - z
    const edge = Math.hypot(dy, dz)
    const h = (y * dz - z * dy) / edge
    if (!(h > 0)) throw new RangeError('Axle must be strictly inside the wheel')
    const a = Math.atan2(dy, -dz)
    const before = -(y * dy + z * dz) / edge
    if (a === 0) final = before
    else knots.push({
      s: length + before - initial,
      angle: a < 0 ? a + turn : a,
      h, before, after: before - edge,
    })
    length += edge
  }
  knots.push({ s: length, angle: turn, h: -bottom, before: final })
  const perimeter = length * scale
  if (!Number.isFinite(perimeter)) throw new RangeError('Wheel too large')

  function at(s) {
    if (!Number.isFinite(s)) throw new TypeError('Expected finite travel')
    const rem = s % perimeter
    const turns = Math.round((s - rem) / perimeter)
    const phase = turns * turn
    if (!Number.isFinite(phase)) throw new RangeError('Too many turns')
    if (rem === 0) return { height: -bottom * scale, rotation: phase === 0 ? 0 : -phase }
    const shift = rem < 0 ? length : 0
    const along = rem / scale
    let low = 0, high = knots.length - 1
    while (high - low > 1) {
      const mid = Math.floor((low + high) / 2)
      if (knots[mid].s <= along + shift) low = mid
      else high = mid
    }

    // Invert the circular pivot arc from its nearer endpoint. Keeping the
    // signed remainder avoids loss of precision just before the initial pose.
    const a = knots[low], b = knots[high]
    const left = along + (shift - a.s), right = along + (shift - b.s)
    const [base, u, d] = left <= -right ? [a, a.after, left] : [b, b.before, right]
    const h = Math.sqrt(base.h * base.h - d * (2 * u + d))
    const delta = 2 * Math.atan2(d, base.h + h)
    const angle = phase + (base.angle - (rem < 0 ? turn : 0)) + delta
    return { height: h * scale, rotation: -angle }
  }
  return { perimeter, at }
}
