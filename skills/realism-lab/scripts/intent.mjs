/** One waiting interaction per player and channel. Times are integer simulation ticks.
 * Call interrupt on pause, reassignment or warp. Resolve after movement and reach tests.
 * Records are observations. The caller owns the effect, resource charge and HUD.
 */
function time(value) {
  if (!Number.isSafeInteger(value) || value < 0) throw new RangeError('Expected a nonnegative tick')
}
function token(value) {
  if (typeof value !== 'string' || !value.trim()) throw new TypeError('Expected a nonempty target ID')
}

export class Interaction {
  #pending = null
  #tick = -1
  #serial = 0
  #last

  // A window of zero checks only the press tick. 11 includes ages 0 through 11.
  constructor(lastAge = 0) {
    time(lastAge)
    this.#last = lastAge
  }

  #observe(tick) {
    time(tick)
    if (tick < this.#tick) throw new RangeError('Out-of-order interaction tick')
    this.#tick = tick
  }

  #finish(tick, result) {
    const old = this.#pending
    this.#pending = null
    return { ...old, tick, result }
  }

  /** Advance after movement. Provide at most one deliberate press per channel per tick.
   * A changed target cancels an old attempt. Replacement has a distinct ID.
   */
  step(tick, { target, pressed = false, ready = false }) {
    token(target)
    if (typeof pressed !== 'boolean' || typeof ready !== 'boolean')
      throw new TypeError('Expected boolean flags')
    if (tick === this.#tick) throw new RangeError('Resolve only once per tick')
    this.#observe(tick)
    const events = []
    const old = this.#pending
    if (old) {
      if (old.target !== target) events.push(this.#finish(tick, 'cancelled'))
      else if (tick - old.start > this.#last) events.push(this.#finish(tick, 'rejected'))
      else if (pressed) events.push(this.#finish(tick, 'replaced'))
    }
    if (pressed) this.#pending = { id: ++this.#serial, target, start: tick }
    if (this.#pending && ready) events.push(this.#finish(tick, 'accepted'))
    else if (this.#pending && this.#last === 0) events.push(this.#finish(tick, 'rejected'))
    return events
  }

  /** A suspension can follow a step at the same tick. Resume on a fresh tick. */
  interrupt(tick) {
    this.#observe(tick)
    return this.#pending ? [this.#finish(tick, 'cancelled')] : []
  }
}
