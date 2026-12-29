/** Point events between two unwrapped positions of one uninterrupted clip.
 * Work in the caller's units. The old position is open and the new one closed.
 * A seek, cut or owner change should start a new interval instead.
 */
export function markerTrack(rows, { period = null, limit = 4096 } = {}) {
  if (
    !Array.isArray(rows) ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    (period !== null && (!Number.isFinite(period) || period <= 0))
  )
    throw RangeError('Invalid timeline')
  const seen = new Set()
  const keys = rows.map(({ id, at }, order) => {
    if (
      typeof id !== 'string' ||
      !id.length ||
      seen.has(id) ||
      !Number.isFinite(at) ||
      (period !== null && (at < 0 || at >= period))
    )
      throw RangeError('Use distinct IDs and valid positions')
    seen.add(id)
    return { id, at, order }
  })
  const byTime = (a, b) => a.at - b.at || a.order - b.order
  const forward = keys.slice().sort(byTime)
  const reverse = keys.slice().sort((a, b) => b.at - a.at || a.order - b.order)
  const high = 2 ** 51
  function between(from, to) {
    if (![from, to, to - from].every(Number.isFinite)) throw RangeError('Invalid interval')
    if (from === to || !keys.length) return []
    const dir = to > from ? 1 : -1
    const start = period === null ? 0 : Math.floor(from / period) - dir
    const end = period === null ? 0 : Math.floor(to / period) + dir
    if (Math.max(Math.abs(start), Math.abs(end)) >= high) throw RangeError('Rebase the timeline')
    if ((Math.abs(end - start) - 3) * keys.length > limit) throw RangeError('Too many events')
    const result = []
    const ordered = dir > 0 ? forward : reverse
    for (let k = start; dir * (end - k) >= 0; k += dir) {
      const lap = k || 0
      const base = period === null ? 0 : lap * period
      let last = null
      for (const key of ordered) {
        const at = base + key.at
        if (
          !Number.isFinite(at) ||
          (last && key.at !== last.at && at === base + last.at) ||
          (period !== null && ((key.at !== 0 && at === base) || at >= (lap + 1) * period))
        )
          throw RangeError('Insufficient precision. Rebase or use integer ticks.')
        last = key
        if (dir * (at - from) <= 0 || dir * (at - to) > 0) continue
        if (result.length === limit) throw RangeError('Too many events')
        result.push({ id: key.id, at, lap, direction: dir, fraction: (at - from) / (to - from) })
      }
    }
    return result
  }
  return { between }
}
