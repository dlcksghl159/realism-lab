/**
 * Fixed ticks in seconds. Pass active milliseconds to queue() and advance().
 * Apply events at the first tick boundary at or after the input. Never rewrite
 * a committed tick. Count late arrivals and surface outstanding work.
 */
export class TickQueue {
  constructor(hz = 120, maxSteps = 60) {
    if (![hz, maxSteps].every((v) => Number.isSafeInteger(v) && v > 0))
      throw RangeError('Positive integer rate and batch size required')
    this.hz = hz
    this.maxSteps = maxSteps
    this.tick = 0
    this.now = 0
    this.late = 0
    this.pending = []
  }
  queue(ms, value) {
    if (!Number.isFinite(ms) || ms < 0) throw RangeError('Invalid event time')
    const due = Math.ceil((ms * this.hz) / 1000 - 1e-9)
    if (!Number.isSafeInteger(due)) throw RangeError('Input falls outside the supported tick range')
    if (due < this.tick) this.late++
    const at = Math.max(this.tick, due)
    let i = this.pending.length
    while (i > 0 && this.pending[i - 1].at > at) i--
    this.pending.splice(i, 0, { at, value })
    return at
  }
  advance(ms, run) {
    if (!Number.isFinite(ms) || ms < this.now || typeof run !== 'function')
      throw RangeError('Expected ordered time and a tick callback')
    const position = (ms * this.hz) / 1000
    const end = Math.floor(position + 1e-9)
    if (!Number.isSafeInteger(end)) throw RangeError('Time outside the supported tick range')
    this.now = ms
    let count = 0
    while (this.tick < end && count < this.maxSteps) {
      const events = []
      while (this.pending.length && this.pending[0].at <= this.tick)
        events.push(this.pending.shift().value)
      run(1 / this.hz, events, this.tick)
      this.tick++
      count++
    }
    return { count, backlog: end - this.tick, alpha: Math.max(0, Math.min(1, position - this.tick)) }
  }
}

/** Keep press and support windows separate. A held button produces no
 * extra edges. Resupply support only after the actor has left the floor. */
export class JumpWindow {
  constructor(buffer = 12, grace = 10) {
    if (![buffer, grace].every((v) => Number.isSafeInteger(v) && v >= 0))
      throw RangeError('Use nonnegative whole ticks')
    this.buffer = buffer
    this.grace = grace
    this.reset()
  }
  reset() {
    this.pending = -Infinity
    this.ground = -Infinity
    this.locked = false
    this.last = -1
  }
  step(tick, grounded, pressed) {
    if (!Number.isSafeInteger(tick) || tick <= this.last)
      throw RangeError('Expected one update per increasing tick')
    this.last = tick
    if (!grounded) this.locked = false
    if (pressed) this.pending = tick
    if (grounded && !this.locked) this.ground = tick
    if (this.locked || tick - this.ground > this.grace || tick - this.pending > this.buffer) return false
    this.pending = this.ground = -Infinity
    this.locked = true
    return true
  }
}
