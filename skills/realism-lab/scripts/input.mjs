// Record ordered, local action edges on a presentation-independent timeline.
// Callers supply milliseconds from a single monotonic origin. Never trust a
// remote client's clock for authoritative scoring or collision resolution.
export class ActionClock {
  constructor(now = 0) {
    if (!Number.isFinite(now) || now < 0) throw new RangeError('Invalid origin')
    this.last = this.floor = now
    this.elapsed = 0
    this.paused = false
    this.accepted = 0
  }
  read(now) {
    if (!Number.isFinite(now) || now < this.last) throw new RangeError('Non-monotonic clock')
    if (!this.paused) this.elapsed += now - this.last
    this.last = now
    return this.elapsed
  }
  pause(value, now) {
    const active = this.read(now)
    if (this.paused !== value) {
      this.paused = value
      this.floor = now
    }
    return active
  }
  edge(stamp, now) {
    const active = this.read(now)
    if (this.paused) return null
    const valid = Number.isFinite(stamp) && stamp > 0 && stamp <= now
    const at = valid ? stamp : now
    if (at < this.floor) return null
    this.floor = at
    this.accepted++
    return { time: Math.max(0, active - (now - at)), active, lag: now - at, usedStamp: valid }
  }
}
