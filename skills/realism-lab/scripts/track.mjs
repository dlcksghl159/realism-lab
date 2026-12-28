/** One agent, one suspected target. Clock and report ids are nonnegative integers.
 * An encounter number can only increase. Advance on every simulation step.
 * Pass measured [x,z] points, never a reference to the tracked entity.
 */
function counter(n, name) {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('Invalid ' + name)
  return n
}

function report(cue, tick) {
  if (cue?.kind !== 'sight' && cue?.kind !== 'noise') throw new TypeError('Expected sight or noise')
  const { id, round, at, point } = cue
  counter(id, 'report id')
  counter(round, 'report round')
  if (counter(at, 'observation time') > tick) throw new RangeError('Future observation')
  if (
    !Array.isArray(point) ||
    point.length !== 2 ||
    !Number.isFinite(point[0]) ||
    !Number.isFinite(point[1])
  )
    throw new TypeError('Invalid XZ point')
  return { kind: cue.kind, id, round, at, point: [point[0], point[1]] }
}

// Within one target and round, a unique id breaks ties between reports from the same sense.
function wins(a, b) {
  if (!b || a.at !== b.at) return !b || a.at > b.at
  if (a.kind !== b.kind) return a.kind === 'sight'
  return a.id > b.id
}

export class Track {
  #round = -1
  #tick = -1
  #stamp = null
  #point = null
  #life

  /** Durations count the observation tick. Choose both in your simulation's timebase. */
  constructor({ sight, noise }) {
    if (!counter(sight, 'sight duration') || !counter(noise, 'noise duration'))
      throw new RangeError('Use positive durations')
    this.#life = { sight, noise }
  }

  step(tick, round, cues = []) {
    if (counter(tick, 'tick') <= this.#tick || counter(round, 'round') < this.#round)
      throw new RangeError('Advance time and never rewind an encounter')
    if (!Array.isArray(cues)) throw new TypeError('Expected a list of observations')
    // Validate the entire step before committing. An expired newer report still
    // leaves a watermark once accepted, so an old packet cannot revive a chase.
    let best = round === this.#round ? this.#stamp : null
    let point = best ? this.#point : null
    for (const input of cues) {
      const cue = report(input, tick)
      if (cue.round !== round || tick - cue.at >= this.#life[cue.kind] || !wins(cue, best)) continue
      const { kind, at, id } = cue
      best = { kind, at, id }
      point = cue.point
    }
    if (best && tick - best.at >= this.#life[best.kind]) point = null
    this.#tick = tick
    this.#round = round
    this.#stamp = best
    this.#point = point
    if (!point) return { mode: 'idle', goal: null, source: null }
    const mode = best.kind === 'noise' ? 'investigate' : best.at === tick ? 'track' : 'search'
    return { mode, goal: [...point], source: { ...best, round } }
  }
}
