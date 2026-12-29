/** A transfer is committed before its presentation starts. No delayed callbacks own a turn. */
import { Campaign } from './campaign.mjs'
import { code, lanes, transfer, decode, describe, names, room } from './yard.mjs'
import { journey, parked } from './drive.mjs'
import { markerTrack } from '../../skills/realism-lab/scripts/playhead.mjs'
import { distanceField } from './solve.mjs'

const loaded = (s) => [...s].map((id) => names[id]).join(' and ')
export const minima = [1, 1, 2, 3, 4, 5, 2, 6, 7, 8, 10, 12]
export const pace = { standard: 1, quick: 3.1, instant: 0 }
const result = (kind, message = '', write = false) => ({ kind, message, write })

export class Dispatch {
  constructor(packet = null) {
    this.game = new Campaign(packet)
    this.paused = false
    this.time = 0
    this.animation = null
    this.revision = 0
    this.speed = 'standard'
    this.trail = []
    this.coach = true
    this.resetSelection()
  }
  get job() {
    return this.game.job
  }
  get rows() {
    return this.game.state.rows
  }
  get solved() {
    return !this.animation && this.game.won
  }
  get cut() {
    return this.from === null ? '' : this.rows[this.from].slice(0, this.size)
  }
  get done() {
    return this.animation ? this.animation.t / this.animation.take.duration : 0
  }
  resetSelection() {
    this.from = null
    this.size = 1
    this.hint = 0
    this.revision++
  }
  go(index) {
    if (!this.game.go(index)) return result('same')
    this.stop()
    this.solution = null
    return result('job', '', true)
  }
  stop(clearTrail = true) {
    if (clearTrail) this.trail.length = 0
    this.animation = null
    this.paused = false
    this.resetSelection()
  }
  cancel() {
    const any = this.from !== null || this.hint > 0 || this.size === 2
    this.resetSelection()
    return result(any ? 'cancel' : 'same', any ? 'Selection cleared.' : '')
  }
  choice(n) {
    if (this.animation || this.solved || ![1, 2].includes(n) || n === this.size) return result('same')
    if (n === 2 && !this.rows.some((r) => r.length >= 2))
      return result('blocked', 'No track has two wagons yet.')
    if (this.from !== null && this.rows[this.from].length < n) {
      return result(
        'blocked',
        `Track ${lanes[this.from]} has one wagon. Choose another track to take two.`,
      )
    }
    this.size = n
    this.revision++
    return result(
      'size',
      this.from === null ? `Take ${n === 2 ? 'a pair' : 'one wagon'}.` : `Selected ${loaded(this.cut)}.`,
    )
  }
  reason(i) {
    if (this.animation) return 'Finish the move first.'
    if (this.solved) return 'Order complete.'
    const n = this.rows[i].length
    if (this.from === null) {
      if (!n) return `Track ${lanes[i]} is empty. Choose one with wagons.`
      if (n < this.size)
        return `Track ${lanes[i]} has one wagon. Switch to one or choose a pair elsewhere.`
    } else if (i !== this.from && n + this.size > room) {
      return n === room
        ? `Track ${lanes[i]} is full. Each track holds four.`
        : `Only one space on ${lanes[i]}. Take one or use another track.`
    }
    return ''
  }
  pick(i, revision = this.revision) {
    if (revision !== this.revision || !Number.isInteger(i) || !lanes[i] || this.animation || this.solved)
      return result('same')
    const why = this.reason(i)
    if (why) return result('blocked', why)
    if (i === this.from) return this.cancel()
    if (this.from === null) {
      this.from = i
      this.revision++
      return result('pick', `Selected ${loaded(this.cut)} from ${lanes[i]}. Pick a destination.`)
    }
    return this.move(code(this.from, i, this.size))
  }
  move(action) {
    const travel = decode(action)
    if (travel && (this.animation || !transfer(this.rows, action))) return result('same')
    const turn = this.game.move(action)
    if (!turn) return result('same')
    this.stop(!travel || !pace[this.speed])
    if (travel && pace[this.speed]) {
      const take = journey(turn)
      const cues = markerTrack(take.phases.slice(1).map((p) => ({ id: p.name, at: p.at })))
      this.animation = { take, cues, sentence: turn.sentence, t: 0, from: travel.from, to: travel.to }
      return result('move', turn.sentence, true)
    }
    const note = {
      undo: 'Move undone.',
      redo: 'Move restored.',
      restart: 'Job restarted. Undo to go back.',
    }
    return result(
      this.solved ? 'win' : travel ? 'arrive' : action,
      travel ? turn.sentence : note[action],
      true,
    )
  }
  hintStep() {
    if (this.solved || this.animation) return result('same')
    if (!this.hint) {
      this.resetSelection()
      this.hint = 1
    } else {
      this.solution ??= distanceField(this.job)
      this.hint = this.hint === 1 ? 2 : 0
      this.revision++
    }
    return result('hint', this.prompt().detail)
  }
  get advice() {
    if (this.hint === 2) return this.solution.first(this.rows)[0]
    if (!this.coach || this.game.state.turns > 0 || this.game.best !== null) return null
    return this.game.index === 0 ? code(1, 0, 1) : this.game.index === 1 ? code(0, 2, 2) : null
  }
  get cue() {
    if (this.animation || this.solved) return {}
    const tip = decode(this.advice)
    if (!tip || (this.from !== null && tip.from !== this.from)) return {}
    return tip.n !== this.size ? { size: tip.n } : { lane: this.from === null ? tip.from : tip.to }
  }
  prompt() {
    if (this.animation) {
      const { from, to, take } = this.animation
      return {
        title: this.paused ? 'Paused' : loaded(take.cut),
        detail: `Track ${lanes[from]} to track ${lanes[to]}`,
      }
    }
    if (this.solved) {
      const { turns } = this.game.state
      return {
        title: 'Ready to depart!',
        detail: `${turns} ${turns === 1 ? 'move' : 'moves'} · ${turns === minima[this.game.index] ? 'Shortest route' : 'Best ' + this.game.best}`,
      }
    }
    if (this.hint === 1 && this.from === null) return { title: 'A small hint', detail: this.job.idea }
    if (this.hint === 2 && this.from === null)
      return { title: 'One shortest route', detail: describe(this.rows, this.advice) }
    if (this.from !== null) {
      let detail = 'Choose a track with room.'
      const tip = decode(this.advice)
      if (tip && this.from === tip.from && this.size === tip.n) {
        detail = `Choose ${lanes[tip.to]} to put ${tip.n === 2 ? 'both wagons' : 'Apples'} on the left.`
        if (this.hint === 2) detail = `Choose track ${lanes[tip.to]}.`
      } else if (tip?.from === this.from && tip.n === 2) detail = 'Choose two to keep the pair together.'
      else if (!this.rows.some((r, i) => i !== this.from && r.length + this.size <= room))
        detail = 'No room for a pair. Try one wagon.'
      return { title: 'Send ' + loaded(this.cut), detail }
    }
    if (this.advice !== null) {
      return this.game.index === 0
        ? { title: 'Pick up Apples', detail: 'Choose track B, then track A.' }
        : {
            title: 'Keep Mail and Logs together',
            detail:
              this.size === 2 ? 'Choose track A, then track C.' : 'Choose two wagons to move a pair.',
          }
    }
    return {
      title: this.size === 2 ? 'Pick a pair' : 'Pick a wagon',
      detail: `Take ${this.size === 2 ? 'two wagons' : 'one wagon'} from the left end.`,
    }
  }
  switchPause() {
    if (!this.animation) return result('same')
    this.paused = !this.paused
    this.revision++
    return result('pause', this.paused ? 'Paused.' : 'Moving.')
  }
  finish(natural = false) {
    if (!this.animation) return result('same')
    this.stop(!natural)
    return result(this.game.won ? 'win' : 'arrive', this.game.won ? 'Order complete.' : 'Move complete.')
  }
  tick(seconds, events) {
    if (!Number.isFinite(seconds) || seconds < 0) throw RangeError('Non-negative seconds')
    if (this.paused) return
    const from = this.time
    this.time += seconds
    while (this.trail[0]?.to < this.time - 1) this.trail.shift()
    const a = this.animation
    if (!a) return
    const rate = pace[this.speed]
    const old = a.t
    if (rate && seconds) {
      // A one-second trail covers the full lifetime of a steam parcel. Each piece
      // maps elapsed seconds to this take's playhead at the rate in use at emission.
      const tail = this.trail.at(-1)
      const to = Math.min(this.time, from + (a.take.duration - old) / rate)
      if (tail?.take === a.take && tail.rate === rate) tail.to = to
      else this.trail.push({ from, to, rate, old, take: a.take })
    }
    a.t += rate * seconds
    // Return values to the caller. A cue cannot re-enter and change the pending turn.
    if (events && rate) events.push(...a.cues.between(old, a.t))
    if (!rate || a.t >= a.take.duration) return this.finish(!!rate)
  }
  frame(age = 0) {
    const a = this.animation
    if (!age) return a ? a.take.frame(a.t) : parked(this.rows)
    const birth = this.time - age
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const interval = this.trail[i]
      if (interval.from > birth) continue
      if (interval.to < birth) break
      return interval.take.frame(interval.old + (birth - interval.from) * interval.rate)
    }
    return parked(this.rows)
  }
  describe() {
    const { game } = this
    return {
      job: game.index + 1,
      title: this.job.title,
      target: { track: lanes[this.job.track], order: this.job.order },
      rows: this.rows,
      turns: game.state.turns,
      canUndo: !!game.log.undoCount,
      canRedo: !!game.log.redoCount,
      best: game.best,
      completed: game.completed,
      from: lanes[this.from] ?? null,
      size: this.size,
      selection: this.cut,
      hint: this.hint,
      prompt: this.prompt(),
      cue: this.cue,
      won: this.solved,
      moving: this.animation
        ? {
            phase: this.frame().phase,
            progress: this.done,
            paused: this.paused,
            duration: this.animation.take.duration,
          }
        : null,
    }
  }
}
