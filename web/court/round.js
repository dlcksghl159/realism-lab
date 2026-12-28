import { Review } from './review.js'
import { Bout, HZ, openToCut } from './bout.js'
import { decision, room } from './coach.js'
import { demonstrate } from './demo.js'
import { TickQueue } from '../../skills/realism-lab/scripts/ticks.mjs'

// A guided fight changes when we wait, never how the exchange resolves.
export const lesson = [
  {
    at: 150,
    key: 'ward',
    title: 'Catch the side cut',
    text: 'When Ember draws the blade across, parry once. Watch the two swords meet.',
  },
  {
    at: 185,
    key: 'slash',
    title: 'Answer the parry',
    text: 'The blades caught. Cut now, while the guard is open. One touch earns a point.',
  },
  {
    at: 448,
    key: 'slip',
    title: 'Evade the overhead',
    text: 'A high blade beats a parry. Tap Step with no direction to slip to the side.',
  },
  {
    at: 499,
    key: 'slash',
    title: 'Cut after the miss',
    text: 'The swing fell short. Cut before Ember recovers.',
  },
]

export const rules = [
  ['duel', 'Duel', 'First to three touches'],
  ['lesson', 'Learn', 'Four guided moves'],
  ['practice', 'Practice', 'Repeat without losing'],
  ['streak', 'Trial', 'Eight clean touches'],
  ['watch', 'Watch', 'See one complete duel'],
]
export const attacks = {
  mix: undefined,
  cross: ['cross'],
  high: ['high'],
}

function draw(seed) {
  // Four of each in a deck. Break runs longer than two across the boundary too.
  const result = []
  for (let i = 0; i < 4; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    result.push(...(seed >>> 31 ? ['cross', 'high'] : ['high', 'cross']))
  }
  return result
}

export function instruction(g, axes) {
  const p = decision(g, axes)
  if (!p) return null
  return room(g, p) ? p.key : null
}
export function readAttack(g) {
  const b = g.enemy
  if (g.status !== 'fight' || b.hit) return ''
  if (openToCut(b)) return 'opening'
  return b.action === 'cross' || b.action === 'high' ? b.action : ''
}

const blank = () => ({ side: 0, forward: 0, edges: [] })
export class Round {
  constructor(
    kind = 'duel',
    { pattern = 'mix', seed = 1, effects = null, from = null, record = true } = {},
  ) {
    if (!rules.some((r) => r[0] === kind)) throw RangeError('Unknown round')
    this.kind = kind
    this.seed = seed
    this.practice = kind === 'practice'
    this.lessonIndex = 0
    this.prompt = null
    const attack = kind === 'streak' ? draw(seed) : this.practice ? attacks[pattern] : undefined
    this.bout = new Bout({
      target: 'inset',
      bend: true,
      resist: 'firm',
      grasp: true,
      practice: this.practice,
      pattern: attack,
    })
    if (kind === 'streak') this.bout.player.hp = 1
    if (kind === 'streak') this.bout.enemy.hp = 8
    if (kind === 'lesson') this.bout.enemy.hp = 2
    this.marks = [this.bout.player.hp, this.bout.enemy.hp]
    this.effects = effects
    if (from) {
      if (!this.practice || from.status !== 'fight') throw Error('Choose a live moment to practise')
      this.bout = from
      from.practice = true
      from.interrupt()
      from.errors = from.touches = from.replies = 0
      from.player.hp = from.enemy.hp = 3
      effects?.resume(from)
    } else effects?.reset(this.bout)
    if (record) this.review = new Review(this.bout, effects)
    this.resetTime()
  }
  resetTime() {
    this.queue = new TickQueue(HZ)
    this.time = 0
    this.alpha = 1
    this.axes = blank()
    this.left = 0
  }
  pause() {
    if (this.guided || this.automatic) return
    this.bout.interrupt()
    if (this.review) this.review.interrupt = true
    this.resetTime()
  }
  get complete() {
    return this.bout.status !== 'fight' && this.bout.resultAge >= 119
  }
  get automatic() {
    return this.kind === 'watch'
  }
  get guided() {
    return this.kind === 'lesson'
  }

  record(offset, input) {
    if (this.guided || this.automatic || this.bout.status !== 'fight') return
    const at = Math.max(this.left, this.time + offset)
    this.left = at
    this.queue.queue(at, { ...input, edges: [...input.edges] })
  }
  // A matching fresh edge leaves the guided pause on exactly this boundary.
  answer(cmd) {
    if (!this.prompt || this.prompt.key !== cmd) return false
    this.prompt = null
    this.lessonIndex++
    this.resetTime()
    this.queue.queue(0, { ...blank(), edges: [cmd] })
    return true
  }
  get hint() {
    if (this.guided) return this.prompt?.key || null
    return instruction(this.bout, this.axes)
  }
  advance(milliseconds, after = () => {}) {
    if (this.prompt || this.complete) return 0
    const g = this.bout
    this.time += milliseconds
    let frame,
      n = 0
    do {
      frame = this.queue.advance(this.time, (_, edits) => {
        if (this.prompt || this.complete) return
        let input = { side: this.axes.side, forward: this.axes.forward, edges: [] }
        for (const { side, forward, edges } of edits) {
          input.side = side
          input.forward = forward
          input.edges.push(...edges)
        }
        if (this.automatic) input = demonstrate(g)
        const { side = 0, forward = 0, edges = [] } = input
        this.axes = { side, forward }
        const prev = g.ordinal
        g.step(input)
        n++
        this.effects?.advance(g)
        this.review?.append(g, prev, this.axes, edges)
        after(g, prev)
        if (this.guided && g.clock.wall === lesson[this.lessonIndex]?.at) {
          this.prompt = lesson[this.lessonIndex]
        }
      })
    } while (frame.backlog > 0 && !this.complete && !this.prompt)
    this.alpha = this.prompt || this.complete || !this.queue.tick ? 1 : frame.alpha
    return n
  }
}
