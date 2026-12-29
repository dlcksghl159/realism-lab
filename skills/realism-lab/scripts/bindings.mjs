/** One context on one device. Store single controls as strings, not browser events.
 * Map held inputs to their action on press. Clear them on pause or context change.
 * Keep navigation, cancel and recovery reachable outside this table.
 */
export class Bindings {
  #defaults
  #codes
  #byAction
  #byCode

  constructor(defaults, allowed, saved) {
    this.#defaults = new Map(Object.entries(defaults))
    this.#codes = new Set(allowed)
    if (!this.#defaults.size || !this.#valid(this.#defaults)) {
      throw new RangeError('Defaults must give each action one distinct, supported control')
    }
    this.reset()
    if (saved !== undefined) this.restore(saved)
  }

  #valid(pairs) {
    const seen = new Set()
    for (const [action, code] of pairs) {
      if (!action || typeof code !== 'string' || !code || !this.#codes.has(code) || seen.has(code))
        return false
      seen.add(code)
    }
    return true
  }

  #install(pairs) {
    this.#byAction = new Map(pairs)
    this.#byCode = new Map(Array.from(this.#byAction, ([k, v]) => [v, k]))
  }

  reset() {
    this.#install(this.#defaults)
  }

  /** Import as a unit. A stale or incomplete record leaves the current table intact. */
  restore(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return false
    const pairs = new Map(Object.entries(data))
    if (this.#defaults.size !== pairs.size || !this.#valid(pairs)) return false
    for (const action of this.#defaults.keys()) if (!pairs.has(action)) return false
    this.#install(pairs)
    return true
  }

  snapshot() {
    return Object.fromEntries(this.#byAction)
  }

  code(action) {
    return this.#byAction.get(action)
  }

  action(code) {
    return this.#byCode.get(code)
  }

  /** Ask about the collision before calling again with the exact expected swap partner. */
  assign(action, code, swapWith = undefined) {
    if (!this.#byAction.has(action) || !this.#codes.has(code) || !code || typeof code !== 'string')
      return { ok: false, reason: 'unsupported' }
    const owner = this.action(code)
    const previous = this.code(action)
    if (code === previous) return { ok: true, changed: false }
    if (owner !== swapWith)
      return { ok: false, reason: owner === undefined ? 'stale' : 'occupied', owner, previous }
    const next = new Map(this.#byAction)
    if (owner !== undefined) next.set(owner, previous)
    next.set(action, code)
    this.#install(next)
    return { ok: true, changed: true }
  }
}
