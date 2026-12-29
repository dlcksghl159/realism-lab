// Unwrapped input in complete turns. Inspect the intervals you actually present.
const finite = (n, label) => {
  if (!Number.isFinite(n)) throw new RangeError(label)
  return n
}
export function sampledTurn(from, to, repeats = 1) {
  if (!Number.isSafeInteger(repeats) || repeats < 1) throw new RangeError('repeats')
  const actual = finite(to, 'to') - finite(from, 'from')
  const step = finite(actual * repeats, 'step')
  // Convert to the period of one visually indistinguishable feature.
  const fraction = step - Math.floor(step)
  const eps = 1e-10
  if (Math.abs(step) < eps) return { actual, apparent: 0, state: 'still' }
  if (Math.abs(fraction - 0.5) < eps) return { actual, apparent: null, state: 'tie' }
  if (Math.min(fraction, 1 - fraction) < eps) return { actual, apparent: 0, state: 'repeat' }
  const apparent = (fraction > 0.5 ? fraction - 1 : fraction) / repeats
  return { actual, apparent, state: Math.sign(actual) === Math.sign(apparent) ? 'same' : 'reversed' }
}

// Midpoints for a trailing box exposure. The caller supplies the history and
// evaluates simulation time at each tap. Capture a still with duration=0.
export function shutter(end, duration = 0, count = 1) {
  if (!Number.isSafeInteger(count) || count < 1 || count > 4096) throw new RangeError('tap count')
  if (finite(duration, 'duration') < 0) throw new RangeError('duration')
  finite(end, 'end')
  if (!duration) return [end]
  finite(end - duration, 'start')
  return Array.from({ length: count }, (_, i) => end - duration * (1 - (i + 0.5) / count))
}

// Compare coverage in the same crop. Both masks must use the same scale.
// The first mask can be null on the first frame. Input is linear coverage.
export function compareCoverage(previous, current, full = 1, threshold = 0.875) {
  if (!current?.length || (previous != null && previous.length !== current.length))
    throw new RangeError('mask dimensions')
  if (!(finite(full, 'scale') > 0) || !(finite(threshold, 'threshold') >= 0 && threshold <= 1))
    throw new RangeError('coverage')
  let shared = 0,
    union = 0,
    solid = 0,
    area = 0
  for (let i = 0; i < current.length; i++) {
    const a = previous == null ? 0 : previous[i],
      b = current[i]
    if (!(Number.isFinite(a) && Number.isFinite(b) && a >= 0 && a <= full && b >= 0 && b <= full))
      throw new RangeError('mask value')
    area += b
    solid += b >= threshold * full && b > 0 ? 1 : 0
    shared += Math.min(a, b)
    union += Math.max(a, b)
  }
  return {
    area: area / full,
    solid,
    share: area ? (solid * full) / area : null,
    similarity: previous != null && union ? shared / union : null,
  }
}
