/** Nine sight points and one bounded suspicion meter per encounter.
 * Tick at a fixed simulation rate. Read a boolean at the CURRENT pose on demand.
 * The first alert latches until reset. Cooling is still reflected in level.
 */
function population(bits) {
  let n = 0
  while (bits) {
    bits &= bits - 1
    n++
  }
  return n
}

function sample(mask, before, visible) {
  let result = before & ~mask
  for (let i = 0; i < 9; i++) {
    if ((mask & (1 << i)) === 0) continue
    const clear = visible(i)
    if (typeof clear !== 'boolean') throw new TypeError('Point checks must return a boolean')
    if (clear) result |= 1 << i
  }
  return result
}

const ALL = 511

export class Exposure {
  #period
  #phase
  #stagger
  #confirm
  #limit
  #held = 0
  #charge = 0
  #alert = false
  #next = 0

  /** fullTicks is time from zero in full sight. Cooling takes twice as long.
   * period is the number of ticks to refresh all nine. Phase selects the clock.
   */
  constructor({ fullTicks, period = 1, phase = 0, stagger = false, confirm = true }) {
    if (!Number.isSafeInteger(fullTicks) || fullTicks < 1 || !Number.isSafeInteger(fullTicks * 2048))
      throw new RangeError('Invalid charge duration')
    if (
      !Number.isSafeInteger(period) ||
      period < 1 ||
      !Number.isSafeInteger(phase) ||
      phase < 0 ||
      phase >= period
    )
      throw new RangeError('Invalid sampling clock')
    if (typeof stagger !== 'boolean' || typeof confirm !== 'boolean')
      throw new TypeError('Expected boolean flags')
    if (stagger && period !== 1 && period % 3 !== 0)
      throw new RangeError('Three groups need a period divisible by three')
    this.#period = period
    this.#phase = phase
    this.#stagger = stagger && period > 1
    this.#confirm = confirm
    this.#limit = fullTicks * 2048
  }

  reset(firstTick = 0) {
    if (!Number.isSafeInteger(firstTick) || firstTick < 0) throw new RangeError('Invalid first tick')
    this.#held = 0
    this.#charge = 0
    this.#alert = false
    this.#next = firstTick
  }

  #propose(bits) {
    const change = Math.round(1024 * (3 * (population(bits) / 9) - 1))
    return Math.min(this.#limit, Math.max(0, this.#charge + change))
  }

  /** refresh forces a fresh reading on an allowed world change. It never supplies a result. */
  step(tick, visible, refresh = false) {
    if (typeof refresh !== 'boolean') throw new TypeError('Expected a boolean refresh flag')
    if (!Number.isSafeInteger(tick) || tick !== this.#next)
      throw new RangeError('Advance once per fixed tick')
    if (typeof visible !== 'function') throw new TypeError('Expected a current visibility query')
    let offset = (tick - this.#phase) % this.#period
    if (offset < 0) offset += this.#period
    let scheduled = offset === 0 ? ALL : 0
    if (this.#stagger) {
      const group = offset / (this.#period / 3)
      scheduled = Number.isInteger(group) ? 0b001001001 << group : 0
    }
    const required = refresh ? ALL : scheduled
    let bits = sample(required, this.#held, visible)
    let next = this.#propose(bits)
    let extra = population(required ^ scheduled)
    if (this.#confirm && !this.#alert && next === this.#limit && required !== ALL) {
      // Replace stale points, then integrate this tick exactly once.
      const missing = ALL ^ required
      bits = sample(missing, bits, visible)
      next = this.#propose(bits)
      extra = population(missing)
    }
    const detected = !this.#alert && next === this.#limit
    this.#alert ||= detected
    this.#held = bits
    this.#charge = next
    this.#next++
    return {
      level: next / this.#limit,
      estimated: population(bits) / 9,
      detected,
      alert: this.#alert,
      queries: population(scheduled) + extra,
      extra,
    }
  }
}
