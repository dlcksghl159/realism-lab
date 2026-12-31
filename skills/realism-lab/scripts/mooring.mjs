/** Signed position error on a moving incline. World Y is up.
 * The surface rises toward +X at positive tilt (degrees around +Z).
 * Pass the observed world point and its intended world point at the same instant.
 */
export function anchorGap(origin, body, tilt = 0) {
  const a = tilt * (Math.PI / 180)
  if (![tilt, origin?.x, origin?.y, origin?.z, body?.x, body?.y, body?.z].every(Number.isFinite)) {
    throw RangeError('Supply two finite XYZ points and a finite tilt in degrees')
  }
  const dx = origin.x - body.x
  const dy = origin.y - body.y
  const c = Math.cos(a)
  const s = Math.sin(a)
  return gap(c * dx + s * dy, c * dy - s * dx, origin.z - body.z)
}

function gap(along, lift, across) {
  const distance = Math.hypot(along, lift, across)
  if (!Number.isFinite(distance)) throw RangeError('Use finite gaps in one common unit')
  return { along, lift, across, distance }
}

function change(a, b) {
  return gap(a.along - b.along, a.lift - b.lift, a.across - b.across)
}

/** Sample evenly through whole loops, including the final return.
 * Pass an array of anchorGap results. Indices name the later sample of a change.
 * net is a signed change. peak, jump and repeat keep the first largest magnitude.
 */
export function loopSummary(gaps, period) {
  if (!Array.isArray(gaps) || !Number.isSafeInteger(period) || period < 1 ||
    gaps.length <= period || (gaps.length - 1) % period !== 0) {
    throw RangeError('Supply whole periods of samples plus one final return')
  }
  const returns = []
  let peak, jump, repeat, previous
  function largest(current, value, index) {
    return !current || value.distance > current.distance ? { ...value, index } : current
  }
  for (let i = 0; i < gaps.length; i++) {
    const p = gaps[i]
    if (![p?.along, p?.lift, p?.across].every(Number.isFinite)) {
      throw RangeError('Each sample needs finite along, lift and across components')
    }
    const value = gap(p.along, p.lift, p.across)
    if (i % period === 0) returns.push({ ...value, index: i })
    peak = largest(peak, value, i)
    if (i > 0) jump = largest(jump, change(value, previous), i)
    if (i >= period) repeat = largest(repeat, change(value, gaps[i - period]), i)
    previous = value
  }
  return { returns, net: change(previous, gaps[0]), peak, jump, repeat }
}
