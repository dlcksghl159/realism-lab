/** Offline isotropic reflection filter for a linear RGB panorama. Bottom row first.
 * Right-handed, Y up. At the equator: -Z at u=.5, +X at .75, +Z on the seam.
 * Integrates radiance with a GGX half-vector distribution, V=N and a normalized
 * cosine weight. This is the lighting term only. No material response or visibility.
 */
const { PI, sin, cos, min, max, sqrt, abs, floor, atan2, asin, log2 } = Math
const tau = PI * 2
function count(n, limit) {
  if (!Number.isSafeInteger(n) || n < 1 || n > limit)
    throw RangeError('Expected a positive bounded integer')
  return n
}
function rough(r) {
  if (!Number.isFinite(r) || r < 0 || r > 1) throw RangeError('Roughness must be in [0, 1]')
  return r
}
function unit(p) {
  if (p?.length !== 3 || !Number.isFinite(p[0]) || !Number.isFinite(p[1]) || !Number.isFinite(p[2]))
    throw TypeError('Expected three finite coordinates')
  const n = Math.hypot(p[0], p[1], p[2])
  if (!(n > 0 && Number.isFinite(n))) throw RangeError('Degenerate direction')
  return [p[0] / n, p[1] / n, p[2] / n]
}
export function direction(u, v) {
  if (!Number.isFinite(u) || !Number.isFinite(v) || v < 0 || v > 1)
    throw RangeError('Expected finite u and v in [0,1]')
  const a = tau * ((u % 1) - 0.5),
    b = PI * (v - 0.5),
    c = cos(b)
  return [sin(a) * c, sin(b), -cos(a) * c]
}
export function coordinates(p) {
  const [x, y, z] = unit(p)
  return [abs(x) + abs(z) === 0 ? 0.5 : 0.5 + atan2(x, -z) / tau, 0.5 + asin(min(1, max(-1, y))) / PI]
}

// Adjacent rows on a sphere do not cover equal area. Stop before an odd
// dimension instead of dropping an edge or double-counting the last row.
function reduce(level) {
  const { pixels: p, width: w, height: h } = level
  const out = new Float64Array((w * h * 3) / 4)
  for (let y = 0; y < h; y += 2) {
    const a = sin((PI * (y + 0.5)) / h),
      b = sin((PI * (y + 1.5)) / h)
    for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 3,
        j = i + w * 3,
        k = ((y * w + 2 * x) * 3) / 4
      for (let c = 0; c < 3; c++)
        out[k + c] = (0.5 * ((p[i + c] + p[i + 3 + c]) * a + (p[j + c] + p[j + 3 + c]) * b)) / (a + b)
    }
  }
  return { pixels: out, width: w / 2, height: h / 2 }
}
function lookup(level, u, v, out, weight) {
  const { pixels: p, width: w, height: h } = level
  const x = w * u - 0.5,
    y = max(0, min(h - 1, h * v - 0.5))
  const i = floor(x),
    j = floor(y)
  const a = x - i,
    b = y - j
  const l = i < 0 ? w - 1 : i,
    r = i + 1 === w ? 0 : i + 1
  const d = j * w,
    e = min(j + 1, h - 1) * w
  for (let c = 0; c < 3; c++) {
    const low = p[3 * (d + l) + c] * (1 - a) + p[3 * (d + r) + c] * a
    const high = p[3 * (e + l) + c] * (1 - a) + p[3 * (e + r) + c] * a
    out[c] += weight * (low * (1 - b) + high * b)
  }
}

// Sample the half vector only on the cap whose reflection stays above
// the horizon. Account for this conditioning in the footprint.
function sequence(r, n) {
  if (r < 1e-6) return [[0, 0, 1, 0]]
  const a4 = r ** 4
  const result = []
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / (n * (1 + a4))
    const den = 1 - u + a4 * u
    const z = (1 - u - a4 * u) / den
    const t = sqrt(max(0, 1 - z * z)),
      phi = tau * ((i * 0.618033988749895) % 1)
    const area = (4 * PI * a4) / (n * (1 + a4) * den * den)
    result.push([cos(phi) * t, sin(phi) * t, z, area])
  }
  return result
}
export function panorama(rgb, width, height) {
  count(width, 32768)
  count(height, 16384)
  if (width !== 2 * height || rgb?.length !== 3 * width * height)
    throw RangeError('Expected full-sphere RGB, width = 2 * height')
  for (const x of rgb)
    if (!Number.isFinite(x) || x < 0 || x > 3.403e38)
      throw RangeError('Expected finite nonnegative linear radiance')
  const levels = [{ pixels: Float64Array.from(rgb), width, height }]
  while (!(levels.at(-1).height % 2)) levels.push(reduce(levels.at(-1)))
  const baseArea = (tau * PI) / (width * height)
  function sample(x, y, z, area, out, weight) {
    const u = 0.5 + atan2(x, -z) / tau,
      v = 0.5 + asin(min(1, max(-1, y))) / PI
    const solid = baseArea * max(1 / height, sqrt(max(0, 1 - y * y)))
    const level = area > solid ? min(levels.length - 1, 0.5 * log2(area / solid)) : 0
    const i = floor(level),
      a = level - i
    lookup(levels[i], u, v, out, weight * (1 - a))
    if (a > 0) lookup(levels[i + 1], u, v, out, weight * a)
  }
  function kernel(roughness, { samples = 256, footprint = true } = {}) {
    const items = sequence(rough(roughness), count(samples, 1048576))
    const total = items.reduce((s, p) => s + p[2], 0)
    return function filtered(p) {
      const [x, y, z] = unit(p)
      const d = Math.hypot(x, z)
      const a = d === 0 ? 1 : -z / d,
        b = d === 0 ? 0 : x / d
      const out = [0, 0, 0]
      // Local basis along longitude, latitude and the query direction.
      for (const [h, k, w, area] of items) {
        sample(
          a * h - b * y * k + x * w,
          d * k + y * w,
          b * h + a * y * k + z * w,
          footprint ? area : 0,
          out,
          w / total,
        )
      }
      return out
    }
  }
  return { kernel, levels: levels.length }
}

// WebGL2 RGB9_E5. All three positive channels share a five-bit exponent.
// Round each mantissa. A carry out of the largest can advance the exponent.
export function rgb9e5(rgb) {
  if (rgb?.length !== 3) throw RangeError('Expected three channels')
  const v = []
  for (const x of rgb) {
    if (!Number.isFinite(x) || x < 0) throw RangeError('Invalid radiance')
    v.push(min(65408, x))
  }
  const top = max(...v)
  let e = min(31, max(0, floor(log2(top)) + 16))
  if (Math.round(top * 2 ** (24 - e)) === 512) e++
  const [r, g, b] = v.map((x) => Math.round(x * 2 ** (24 - e)))
  return (r | (g << 9) | (b << 18) | (e << 27)) >>> 0
}
export function linearRGB(word) {
  if (!Number.isInteger(word) || word < 0 || word > 4294967295)
    throw RangeError('Expected unsigned 32-bit value')
  const m = 2 ** ((word >>> 27) - 24)
  return [(word & 511) * m, ((word >>> 9) & 511) * m, ((word >>> 18) & 511) * m]
}
