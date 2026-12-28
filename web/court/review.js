/** Bounded, local review of this run. Pose samples and previous events are immutable.
 * Copy the mutable IK state. Keep class methods and the authored motion curves.
 */
const duplicate = (value) => Object.assign(Object.create(Object.getPrototypeOf(value)), value)
function actors(g) {
  const actor = (f) => ({
    ...f,
    walk: Object.assign(Object.create(Object.getPrototypeOf(f.walk)), structuredClone(f.walk)),
  })
  const h = duplicate(g)
  h.player = actor(g.player)
  h.enemy = actor(g.enemy)
  h.clock = duplicate(g.clock)
  h.reply = duplicate(g.reply)
  h.pendingFeet = g.pendingFeet.slice()
  h.events = g.events.slice()
  h.inputs = g.inputs.slice()
  return h
}

export const marks = ['parry', 'hit', 'score', 'blocked', 'miss', 'short']
const duration = 120,
  limit = 25
export class Review {
  constructor(g, fx) {
    this.fx = fx
    this.blocks = []
    this.moments = []
    this.start = this.end = g.clock.wall
    this.interrupt = false
    this.checkpoint(g, { side: 0, forward: 0 })
  }
  checkpoint(g, axes) {
    this.blocks.push({ at: g.clock.wall, game: actors(g), axes, surface: this.fx?.save(), samples: [] })
    if (this.blocks.length > limit) {
      this.blocks.shift()
      this.start = this.blocks[0].at
      this.moments = this.moments.filter((m) => m.wall >= this.start)
    }
  }
  append(g, from, axes, edges) {
    if (this.end + 1 !== g.clock.wall) throw Error('Skipped a recorded tick')
    const block = this.blocks.at(-1)
    this.end++
    block.samples.push({ axes, edges, reset: this.interrupt })
    this.interrupt = false
    for (let i = g.events.length - (g.ordinal - from); i < g.events.length; i++) {
      const e = g.events[i]
      if (marks.includes(e.key)) this.moments.push(e)
    }
    if (block.samples.length === duration) this.checkpoint(g, axes)
  }
  // Sample with the live game paused. Only the presentation buffers are shared.
  // Replaying an old tick must not announce, log or play a sound.
  seek(wall) {
    const t = Math.max(this.start, Math.min(this.end, Math.round(wall)))
    if (!Number.isSafeInteger(t)) throw RangeError('Invalid review tick')
    const block = this.blocks[Math.floor((t - this.start) / duration)]
    let g, axes
    const current = this.view
    if (current && current.bout.clock.wall >= block.at && current.bout.clock.wall <= t) {
      g = current.bout
      axes = current.axes
    } else {
      g = actors(block.game)
      axes = block.axes
      this.fx?.restore(g, block.surface)
    }
    while (g.clock.wall < t) {
      const input = block.samples[g.clock.wall - block.at]
      if (input.reset) g.interrupt()
      axes = input.axes
      g.step({ ...axes, edges: input.edges })
      this.fx?.advance(g)
    }
    this.view = { bout: g, axes }
    return this.view
  }
  leave(game) {
    if (!this.view) return
    this.seek(this.end)
    this.fx?.resume(game)
    this.view = null
  }
}
