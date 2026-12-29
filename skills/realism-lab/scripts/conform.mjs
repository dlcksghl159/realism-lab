// Place point cues on an edited output timeline. All times are seconds.
// Split edits at cuts, reversals and holds. Each source(t) must be continuous,
// strictly monotone and pure on its closed output interval. A held pose has
// no crossings, so leave a gap for a hold. Probe checks cannot prove monotonicity.
export function conform(cues, edits, rate = 48000) {
  if (!Number.isSafeInteger(rate) || rate < 1 || !Array.isArray(cues) || !Array.isArray(edits))
    throw RangeError('Expected cue and edit arrays and an integer sample rate')
  const ids = new Set()
  for (const cue of cues) {
    if (!cue || typeof cue.id !== 'string' || !cue.id || ids.has(cue.id) || !Number.isFinite(cue.at))
      throw RangeError('Give each input cue a distinct name and a finite source time')
    ids.add(cue.id)
  }
  const result = []
  let previous = 0
  for (let edit = 0; edit < edits.length; edit++) {
    const { start, end, source } = edits[edit] ?? {}
    if (
      ![start, end].every(Number.isFinite) ||
      start < previous ||
      !(end > start) ||
      typeof source !== 'function'
    )
      throw RangeError('Use ordered nonoverlapping output intervals')
    previous = end
    // Sample k belongs to this edit iff start <= k/rate < end. Correct
    // the one-sample ambiguity of ceil(seconds * rate) at integer samples.
    const first = (time) => {
      const k = Math.ceil(time * rate)
      if (!Number.isSafeInteger(k) || k >= 2 ** 51) throw RangeError('Rebase output times')
      return (k - 1) / rate >= time ? k - 1 : k / rate < time ? k + 1 : k
    }
    const low = first(start),
      high = first(end) - 1
    if (high < low) throw RangeError('Edit shorter than one addressable sample')
    const a = source(start),
      b = source(end)
    const dir = Math.sign(b - a)
    if (![a, b, b - a].every(Number.isFinite) || !dir)
      throw RangeError('Split reversals and leave gaps for holds')
    function checked(t, left, right) {
      const at = source(t)
      if (!Number.isFinite(at) || dir * (at - left) < 0 || dir * (right - at) < 0)
        throw RangeError('Invalid or nonmonotone source time')
      return at
    }
    let v = a
    for (let j = 1; j < 16; j++) v = checked(start + (end - start) * (j / 16), v, b)
    for (const { id, at } of cues) {
      // Own the first instant of the edit. The exit belongs to what follows.
      if (dir * (at - a) < 0 || dir * (at - b) >= 0) continue
      let lo = start,
        hi = end,
        x = a,
        y = b
      if (at === a) hi = lo
      for (let n = 0; n < 72 && lo < hi; n++) {
        const mid = lo + (hi - lo) * 0.5
        if (mid === hi || mid === lo) break
        const z = checked(mid, x, y)
        if (z === at) {
          lo = hi = mid
          break
        }
        if (dir * (at - z) > 0) {
          lo = mid
          x = z
        } else {
          hi = mid
          y = z
        }
      }
      const time = lo + (hi - lo) * 0.5
      const nearest = Math.round(time * rate)
      const sample = Math.min(high, Math.max(low, nearest))
      result.push({ edit, id, at, direction: dir, time, sample, limited: sample !== nearest })
    }
  }
  return result.sort((a, b) => a.time - b.time)
}
