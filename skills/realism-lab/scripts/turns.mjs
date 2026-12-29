/** Reversible turns with bounded memory and a replay-checked save.
 * For small JSON snapshots. Transitions must be deterministic and free of effects.
 */
function freeze(value, chain = new Set()) {
  if (value === 0) return 0
  if (
    value === null ||
    typeof value === 'boolean' ||
    typeof value === 'string' ||
    Number.isFinite(value)
  )
    return value
  if (typeof value !== 'object' || chain.has(value)) throw new TypeError('Expected finite JSON data')
  chain.add(value)
  let out
  if (Array.isArray(value)) {
    if (Object.keys(value).length !== value.length) throw new TypeError('Expected dense array')
    out = Array.from(value, (x) => freeze(x, chain))
  } else {
    const proto = Object.getPrototypeOf(value)
    if (proto !== null && proto !== Object.prototype) throw new TypeError('Expected plain object')
    out = Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((k) => [k, freeze(value[k], chain)]),
    )
  }
  chain.delete(value)
  return Object.freeze(out)
}
const equals = (a, b) => JSON.stringify(a) === JSON.stringify(b)

export class TurnLog {
  #rules
  #step
  #guard
  #keep
  #states = []
  #events = []
  #at = 0
  #revision = 0
  constructor({ rules, initial, step, valid, keep = 128 }) {
    if (
      !rules ||
      typeof rules !== 'string' ||
      typeof step !== 'function' ||
      typeof valid !== 'function' ||
      !Number.isSafeInteger(keep) ||
      keep < 1
    )
      throw new TypeError('TurnLog configuration')
    this.#rules = rules
    this.#step = step
    this.#guard = valid
    this.#keep = keep
    this.#states.push(this.#state(initial))
  }
  #state(data) {
    const s = freeze(data)
    if (s === null || !this.#guard(s)) throw new RangeError('Invalid turn state')
    return s
  }
  get current() {
    return this.#states[this.#at]
  }
  get revision() {
    return this.#revision
  }
  get undoCount() {
    return this.#at
  }
  get redoCount() {
    return this.#events.length - this.#at
  }

  // A rejected move cannot erase the future.
  apply(command, expected = this.#revision) {
    if (expected !== this.#revision) return false
    const event = freeze(command),
      value = this.#step(this.current, event)
    if (value === 0) return 0
    if (value === null) return false
    const state = this.#state(value)
    this.#states.splice(this.#at + 1, Infinity, state)
    this.#events.splice(this.#at, Infinity, event)
    if (this.#at === this.#keep) {
      this.#states.shift()
      this.#events.shift()
    } else this.#at++
    this.#revision++
    return true
  }
  undo(expected = this.#revision) {
    if (expected !== this.#revision || !this.#at) return false
    this.#at--
    this.#revision++
    return true
  }
  redo(expected = this.#revision) {
    if (expected !== this.#revision || !this.redoCount) return false
    this.#at++
    this.#revision++
    return true
  }
  capture() {
    return Object.freeze({
      format: 1,
      rules: this.#rules,
      base: this.#states[0],
      events: Object.freeze(this.#events.slice()),
      at: this.#at,
      current: this.current,
      tip: this.#states.at(-1),
    })
  }
  /** Input is parsed JSON. Throws before publication on a version, state or replay error. */
  restore(packet, expected = this.#revision) {
    if (expected !== this.#revision) return false
    if (!packet || packet.format !== 1 || packet.rules !== this.#rules)
      throw new RangeError('Incompatible turn rules')
    const { at, events } = packet
    if (
      !Array.isArray(events) ||
      events.length > this.#keep ||
      !Number.isSafeInteger(at) ||
      at < 0 ||
      at > events.length
    )
      throw new RangeError('Invalid history length or cursor')
    const states = [this.#state(packet.base)],
      actions = []
    for (const raw of events) {
      const event = freeze(raw)
      states.push(this.#state(this.#step(states.at(-1), event)))
      actions.push(event)
    }
    if (!equals(states[at], freeze(packet.current)) || !equals(states.at(-1), freeze(packet.tip)))
      throw new RangeError('Turn replay disagrees with save')
    this.#states = states
    this.#events = actions
    this.#at = at
    this.#revision++
    return true
  }
}
