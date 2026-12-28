import { TickQueue } from '../../skills/realism-lab/scripts/ticks.mjs'

// A state change owns future ticks. A press and a release on the same tick
// still leave one discrete command. Direction and pace use the final state.
export class Schedule {
  constructor() {
    this.line = new TickQueue(120)
    this.at = 0
    this.clear()
  }
  clear(quiet = false) {
    this.line.pending.length = 0
    this.floor = this.at
    this.state = { x: 0, z: 0, quiet }
  }
  record(offset, command) {
    if (!Number.isFinite(offset)) throw RangeError('Non-finite event time')
    // On a late delivery keep arrival order. The queue counts missed deadlines.
    const t = Math.max(this.at + offset, this.floor)
    this.floor = t
    this.line.queue(t, { ...command })
  }
  advance(ms, step) {
    this.at += ms
    let batch
    do {
      batch = this.line.advance(this.at, (_, edits, tick) => {
        let use = false,
          bell = false
        for (const e of edits) {
          const { x, z, quiet } = e
          this.state = { x, z, quiet }
          use ||= e.use
          bell ||= e.bell
        }
        step({ ...this.state, use, bell }, tick)
      })
    } while (batch.backlog > 0)
    return batch.alpha
  }
}
