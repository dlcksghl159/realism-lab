/** Automatic, single-input scanning over a stable, ordered set of action IDs.
 * Supply seconds of foreground time and only enabled actions. The host owns
 * focus, visibility, physical key pairing and any confirmation or undo UI. */
export function scanner({ period = 2, grace = 0.35 } = {}) {
  if (!Number.isFinite(period) || period <= 0 || !Number.isFinite(grace) || grace < 0)
    throw new RangeError('Use a positive period and a nonnegative grace in seconds')
  let scope = null,
    items = [],
    current = null,
    elapsed = 0,
    remaining = 0
  const held = new Set()
  function reset() {
    current = null
    scope = null
    elapsed = 0
    items = []
    remaining = grace
  }
  function state() {
    return {
      target: current,
      ready: current !== null && !held.size && remaining <= 0,
      held: held.size > 0,
    }
  }
  function frame(key, choices, dt = 0, first = null) {
    if (typeof key !== 'string' || !Number.isFinite(dt) || dt < 0)
      throw new TypeError('Use a string scope and elapsed seconds')
    if (
      !Array.isArray(choices) ||
      choices.some((s) => typeof s !== 'string' || s === '') ||
      new Set(choices).size !== choices.length
    )
      throw new TypeError('Each visible action needs a distinct nonempty string ID')
    if (held.size) return state()
    const changed =
      key !== scope || items.length !== choices.length || items.some((s, i) => s !== choices[i])
    if (changed) {
      // A new surface must get a complete first interval. Discard the old dt.
      scope = key
      items = choices.slice()
      elapsed = 0
      current = items.includes(first) ? first : (items[0] ?? null)
      remaining = grace
    } else if (current !== null) {
      const used = Math.min(dt, remaining)
      remaining -= used
      elapsed += dt - used
      // Never flash past unpresented items after an expensive frame.
      if (elapsed >= period - 1e-10) {
        current = items[(items.indexOf(current) + 1) % items.length]
        elapsed = 0
      }
    }
    return state()
  }
  function down(source) {
    // Even a rejected press must return to neutral before another attempt.
    const action = state().ready ? current : null
    held.add(source)
    return action
  }
  function up(source) {
    if (held.delete(source) && !held.size) reset()
  }
  function suspend() {
    held.clear()
    reset()
  }
  return { frame, down, up, suspend, state, period }
}
