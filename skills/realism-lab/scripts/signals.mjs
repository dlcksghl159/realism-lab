/** Read an append-only, bounded event log at the consumer's cadence.
 * A run has a distinct identity, and IDs start at zero and never skip.
 * Ticks here include actor holds. Stop advancing ticks during menu pause.
 */
function count(value) {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError('Expected a nonnegative integer')
  return value
}

export class SignalReader {
  constructor(run, next = 0) {
    if (run === undefined || run === null) throw new TypeError('Supply a run identity')
    this.run = run
    this.next = count(next)
    this.at = -1
  }

  /** events contains a contiguous suffix, oldest first. end is the next
   * unused event ID. maxAge is inclusive. Keep one reader per consumer.
   * Payload objects belong to the producer and must remain immutable.
   */
  read(run, events, end, now, maxAge = Infinity) {
    if (this.run !== run || count(end) < this.next || count(now) < this.at)
      throw new RangeError('Create a new reader on restart or rewind')
    if (maxAge !== Infinity) count(maxAge)
    if (!Array.isArray(events) || events.length > end) throw new RangeError('Invalid log size')
    const first = end - events.length
    const lost = Math.max(0, first - this.next)
    const ready = []
    let expired = 0,
      wall = this.at
    for (let index = Math.max(0, this.next - first); index < events.length; index++) {
      const event = events[index]
      if (!event || event.id !== first + index || count(event.wall) < wall || event.wall > now)
        throw new RangeError('Expected ordered, committed events')
      wall = event.wall
      const age = now - wall
      if (age <= maxAge) ready.push({ event, age })
      else expired++
    }
    this.at = now
    this.next = end
    return { ready, expired, lost }
  }
}

/** Exclusive end for a *result* marker first drawn at shown. Reserve some
 * time on screen after a hitch, without extending the action or its prompt.
 * Returns null if the entire retention window has passed.
 */
export function resultUntil(start, shown, normal, minimum, limit) {
  if (count(shown) < count(start) || count(normal) > count(limit) || count(minimum) > limit)
    throw new RangeError('Invalid marker timing')
  if (shown - start >= limit) return null
  const span = Math.min(limit, Math.max(normal, shown - start + minimum))
  return span <= shown - start ? null : count(start + span)
}
