// A clock for poses in normalized time. Read authoritative events from the game.
const unit = (n) => Number.isFinite(n) && 0 <= n && n <= 1
const curves = ['linear', 'cubic', 'rational']

// Select a curve through strictly increasing [playback time, source time] anchors.
// Each smooth segment enters and exits at speed 1, measured in the full time units.
export function poseClock(points, curve = 'linear') {
  if (!curves.includes(curve) || !Array.isArray(points) || points.length < 2) {
    throw new RangeError('Choose a curve and at least two timing anchors')
  }
  const spans = []
  let allEqual = true
  for (let i = 0; i < points.length; ++i) {
    const point = points[i]
    if (!Array.isArray(point) || point.length !== 2 || !unit(point[0]) || !unit(point[1])) {
      throw new RangeError('Timing anchors must be pairs in the unit square')
    }
    const [a, b] = point
    if ((!i && (a !== 0 || b !== 0)) || (i === points.length - 1 && (a !== 1 || b !== 1))) {
      throw new RangeError('Start at [0, 0] and end at [1, 1]')
    }
    if (!i) continue
    const [x, y] = points[i - 1]
    const width = a - x,
      height = b - y
    if (width <= 0 || height <= 0) throw new RangeError('Both clocks must move forward')
    const slope = height / width
    if (!Number.isFinite(slope) || slope === 0) throw new RangeError('Unrepresentable speed')
    // At the midpoint the cubic reaches (3 * slope - 1) / 2.
    if (curve === 'cubic' && slope <= 1 / 3 + 4 * Number.EPSILON)
      throw new RangeError('Cubic would stall or reverse')
    const middle =
      curve === 'linear'
        ? slope
        : curve === 'cubic'
          ? (3 * slope - 1) / 2
          : slope * (2 * (slope / (slope + 1)))
    if (!(middle > 0 && Number.isFinite(middle))) throw new RangeError('Unrepresentable peak speed')
    spans.push({ x, y, a, b, width, height, slope, middle })
    if (a !== b) allEqual = false
  }

  function locate(u, side) {
    if (!unit(u)) throw new RangeError('Playback must be in [0, 1]')
    if (side !== 'left' && side !== 'right') throw new RangeError('Choose left or right')
    let lo = 0,
      hi = spans.length - 1
    while (lo < hi) {
      const m = Math.floor((lo + hi) / 2)
      if (spans[m].a < u || (spans[m].a === u && side === 'right')) lo = m + 1
      else hi = m
    }
    return spans[lo]
  }

  // Gregory and Delbourgo rational quadratic, evaluated as a ratio of
  // nonnegative terms. See studies/upbeat/line for the derivation and tests.
  function at(u) {
    const { x, y, a, b, width, height, slope } = locate(u, 'right')
    if (allEqual) return u
    if (u === x) return y
    if (u === a) return b
    const t = (u - x) / width
    const f = t * (1 - t)
    const k = slope * (1 - 2 * f) + 2 * f
    const value =
      curve === 'cubic'
        ? y + width * t + (height - width) * t * t * (3 - 2 * t)
        : curve === 'linear'
          ? y + height * t
          : y + height * ((slope * t * t + f) / k)
    return Math.min(b, Math.max(y, value))
  }

  function speed(u, side = 'right') {
    const { x, width, slope } = locate(u, side)
    if (curve === 'linear') return slope
    const t = (u - x) / width
    const f = t * (1 - t)
    if (curve === 'cubic') return 1 + 6 * (slope - 1) * f
    const k = slope * (1 - 2 * f) + 2 * f
    const r = slope / k
    return r * r * (1 - 2 * f + 2 * f * slope)
  }

  const limits = spans.reduce(
    ([lo, hi], s) => [Math.min(lo, s.middle), Math.max(hi, s.middle)],
    curve === 'linear' ? [Infinity, 0] : [1, 1],
  )
  return Object.freeze({ at, speed, minSpeed: limits[0], maxSpeed: limits[1] })
}

// Three examples for an evenly divided flight. Use poseClock directly for other source marks.
// Divide the two desired durations by their sum before rounding just the apex.
export function jumpClock(ticks, take = 'N', curve = 'linear') {
  if (
    !Number.isSafeInteger(ticks) ||
    ticks < 2 ||
    ticks > 1000000 ||
    ticks % 2 ||
    !['N', 'U', 'D'].includes(take)
  ) {
    throw new RangeError('Choose an even flight of 2 to 1000000 ticks and take N, U or D')
  }
  const apex = take === 'N' ? ticks / 2 : Math.round((ticks * (take === 'U' ? 84 : 119)) / 203)
  const clock = poseClock(
    [
      [0, 0],
      [apex / ticks, 0.5],
      [1, 1],
    ],
    curve,
  )
  return Object.freeze({ ticks, apex, ...clock })
}
