/** A pause of both actors at one contact. One step is a fixed update, not a draw.
 * Stop calling advance during a menu pause. Clear every player's pending intent on interruption.
 * Feed only down edges ordered by the caller at their assigned gameplay boundaries.
 */
function whole(n) {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('Expected a nonnegative tick count')
  return n
}

export class FightClock {
  constructor(at = 0) {
    if (!Number.isSafeInteger(at)) throw new RangeError('Expected an integer tick')
    this.wall = this.action = at
    this.remaining = 0
  }

  // Call once after resolving all contacts. Overlapping holds share the longer duration.
  hold(extra) {
    this.remaining = Math.max(this.remaining, whole(extra))
  }

  // Returns true only when a new pose and a new decision step are due.
  advance() {
    this.wall++
    if (this.remaining > 0) {
      this.remaining--
      return false
    }
    this.action++
    return true
  }
}

/** Single slot, latest accepted edge wins. The caller chooses between conflicting bindings.
 * 'wall' limits real age. 'action' excludes holds. 'discard' also rejects presses
 * while time remains. 'bounded' adds an independent real-age ceiling.
 */
export class Reply {
  constructor(ticks, policy = 'bounded', extra = 0) {
    if (!['wall', 'action', 'discard', 'bounded'].includes(policy))
      throw new RangeError('Unknown policy')
    this.limit = whole(ticks)
    this.policy = policy
    this.ceiling = whole(this.limit + whole(extra))
    this.clear()
  }

  clear() {
    this.pending = null
  }

  put({ wall, action, remaining }, value) {
    if (this.policy === 'discard' && remaining > 0) return false
    this.pending = { wall, action, value }
    return true
  }

  // Call at most once per wall step after all edges, with ready=false during a hold.
  // Returns the stored record so a false or zero payload is still a valid reply.
  take(clock, ready) {
    const p = this.pending
    if (!p) return null
    const realAge = clock.wall - p.wall
    const age = clock.action - p.action
    if (realAge < 0 || age < 0 || realAge < age) throw new RangeError('Clear the queue on clock reset')
    if (
      (this.policy === 'wall' ? realAge : age) > this.limit ||
      (this.policy === 'bounded' && realAge > this.ceiling)
    ) {
      this.clear()
      return null
    }
    if (!ready || clock.remaining > 0) return null
    this.clear()
    return p
  }
}
