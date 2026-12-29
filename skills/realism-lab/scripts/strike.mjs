/** Resolve one active slice of a single local strike. Times share one clock.
 * Ready geometry must answer first contact on [start,end], including at start.
 * Eligibility and cancellation use [start,end). See references/impact.md.
 */
const classes = ['wall', 'parry', 'body']
const validID = (n) => Number.isSafeInteger(n) && n >= 0
const finite = Number.isFinite
function interval(a, b) {
  if (!finite(a) || !finite(b) || a > b) throw RangeError('Expected ordered finite times')
}
function order(a, b) {
  return a.lo - b.lo || a.rank - b.rank || a.actor - b.actor || a.part - b.part || a.hi - b.hi
}
export function strike({ start, end, cancel = end, candidates, spent = [] }) {
  interval(start, end)
  if (!finite(cancel)) throw RangeError('Invalid cancellation')
  if (!Array.isArray(candidates) || !Array.isArray(spent) || !spent.every(validID))
    throw TypeError('Invalid ledger')
  const seen = new Set(spent),
    pending = [],
    events = []
  const result = (state, issue = null) => ({ state, spent: [...seen], events, issue })
  for (const q of candidates) {
    const { kind, actor, part, start: on = start, end: off = end, trace } = q
    const rank = classes.indexOf(kind)
    if (rank < 0 || !validID(actor) || !validID(part) || typeof trace !== 'function')
      throw TypeError('Invalid contact provider')
    if (!finite(on) || !finite(off) || (q.start !== undefined && q.end !== undefined && on > off))
      throw RangeError('Invalid eligibility')
    const left = Math.max(start, on),
      right = Math.min(end, cancel, off)
    if (left >= right || (rank !== 0 && seen.has(actor))) continue
    const response = trace.call(q, { start: left, end: right })
    if (response.state === 'clear') continue
    if (
      !['hit', 'uncertain'].includes(response.state) ||
      !Array.isArray(response.window) ||
      response.window.length !== 2
    )
      throw TypeError('Invalid first-contact report')
    const [lo, hi] = response.window
    interval(lo, hi)
    if (lo < left || hi > right) throw RangeError('Contact outside query')
    if (lo === right) continue
    const reason =
      response.state === 'uncertain'
        ? 'query'
        : hi === right
          ? 'end'
          : response.precise === false
            ? 'precision'
            : null
    pending.push({ kind, actor, part, rank, lo, hi, reason })
  }
  pending.sort(order)
  const live = (x) => x.rank === 0 || !seen.has(x.actor)
  const item = (x) => ({ kind: x.kind, actor: x.actor, part: x.part, window: [x.lo, x.hi] })
  for (let i = 0; i < pending.length; i++) {
    const x = pending[i]
    if (!live(x)) continue
    if (x.reason) return result('uncertain', { reason: x.reason, first: item(x) })
    // With exact points, order breaks a real tie. A shared error bound is
    // insufficient evidence that two events occurred at the same time.
    for (let j = i + 1; j < pending.length && pending[j].lo <= x.hi; j++) {
      const y = pending[j]
      if (!live(y)) continue
      if (x.lo !== x.hi || y.lo !== y.hi || y.reason)
        return result('uncertain', { reason: 'order', first: item(x), other: item(y) })
    }
    events.push({ ...item(x), at: x.hi })
    if (x.rank !== 0) seen.add(x.actor)
    if (x.kind !== 'body') return result('stopped')
  }
  return result('through')
}
/** A single unchanged hurt region. Guard stays active from opening onward.
 * Return a labelled tie only for a confirmed entry bracket inside the supplied
 * tolerance. Opening and tieLimit use the units of the contact window.
 */
export function guard(entry, opening, tieLimit = 0) {
  if (!finite(opening) || !finite(tieLimit) || tieLimit < 0) throw RangeError('Invalid guard times')
  if (entry.state === 'clear') return { state: 'clear', tie: false }
  if (entry.state === 'uncertain') return { state: 'uncertain', tie: false }
  if (entry.state !== 'hit' || !Array.isArray(entry.window) || entry.window.length !== 2)
    throw TypeError('Invalid guard contact')
  const [lo, hi] = entry.window
  interval(lo, hi)
  if (hi < opening) return { state: 'body', tie: false }
  if (lo >= opening) return { state: 'parry', tie: false }
  if (hi - lo <= tieLimit) return { state: 'parry', tie: true }
  return { state: 'uncertain', tie: false }
}
