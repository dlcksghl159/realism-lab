// Every finite binary64 value is an integer multiple of 2^-1074.
// Decode before adding radii or subtracting positions, even at the extremes.
const view = new DataView(new ArrayBuffer(8))
const hidden = 1n << 52n
const one = 1n << 1074n
function bits(value) {
  view.setFloat64(0, value)
  return view.getBigUint64(0)
}
function number(word) {
  view.setBigUint64(0, word)
  return view.getFloat64(0)
}
function magnitude(word) {
  const exponent = word >> 52n
  if (exponent === 0n) return word
  return (hidden | (word & (hidden - 1n))) << (exponent - 1n)
}
function units(value) {
  if (!Number.isFinite(value)) throw RangeError('Expected finite coordinates and radii')
  const size = magnitude(bits(Math.abs(value)))
  return value < 0 ? -size : size
}
function ball({ start, end = start, radius, endRadius = radius }) {
  if (
    !Array.isArray(start) ||
    ![2, 3].includes(start.length) ||
    !Array.isArray(end) ||
    end.length !== start.length
  )
    throw TypeError('Expected matching 2D or 3D centres')
  const r0 = units(radius),
    r1 = units(endRadius)
  if (r0 < 0n || r1 < 0n) throw RangeError('Expected nonnegative radii')
  return { start: Array.from(start, units), end: Array.from(end, units), r0, r1 }
}

/** Offline replay check for two filled discs or two solid spheres.
 * Each ball has {start, end = start, radius, endRadius = radius} in one length unit.
 * Centres (arrays) and radii interpolate linearly on closed phase [0,1].
 * The initial state is apart, touching or overlap. Touch counts as a hit.
 * Exact for the supplied numbers. Rounding in a recording or path fit remains.
 * A miss has bracket null. A hit brackets first entry with equal or adjacent
 * binary64 phases. Even the upper bound can be clear after a fleeting contact.
 */
export function ballContact(first, second) {
  const p = ball(first),
    q = ball(second)
  if (p.start.length !== q.start.length) throw TypeError('Mixed dimensions')

  // Squared separation minus squared combined radius is A t² + 2 B t + C.
  const r = p.r0 + q.r0,
    growth = p.r1 + q.r1 - r
  let A = -growth * growth,
    B = -r * growth,
    C = -r * r
  for (let i = 0; i < p.start.length; i++) {
    const d = p.start[i] - q.start[i],
      v = p.end[i] - q.end[i] - d
    A += v * v
    B += d * v
    C += d * d
  }
  if (C <= 0n) return { hit: true, start: C < 0n ? 'overlap' : 'touching', bracket: [0, 0] }

  // With a clear start, test the interior minimum at -B/A if present,
  // otherwise only the end can establish contact. Equality includes a graze.
  const interior = B < 0n && A + B > 0n
  if (interior ? A * C > B * B : A + 2n * B + C > 0n)
    return { hit: false, start: 'apart', bracket: null }

  // Positive before first entry, zero at entry, negative afterwards.
  // Once past an interior minimum, a positive gap could mean a later exit.
  const linear = B * one,
    constant = C * one * one
  function compare(word) {
    const t = magnitude(word),
      slope = A * t + linear
    if (interior && slope > 0n) return -1n
    return (slope + linear) * t + constant
  }

  // Nonnegative binary64 bit patterns are ordered by value. At most 62 cuts.
  let lo = 0n,
    hi = bits(1)
  while (hi - lo > 1n) {
    const mid = (lo + hi) >> 1n
    if (compare(mid) > 0n) lo = mid
    else hi = mid
  }
  if (compare(hi) === 0n) lo = hi
  return { hit: true, start: 'apart', bracket: [number(lo), number(hi)] }
}
