import assert from 'node:assert/strict'
import { SignalReader, resultUntil } from '../skills/realism-lab/scripts/signals.mjs'
import { Windfall } from '../web/court/fall.js'
import { Bout } from '../web/court/bout.js'
import { demonstrate } from '../web/court/demo.js'
import { mixRoute } from '../studies/court/routes.mjs'
import { Walk } from '../web/court/step.js'

const g = new Bout()
g.player.hp = 1
while (g.clock.wall < 184) g.step()
// Complete two transfers on the same update as a terminal collision.
for (const side of [0, 1]) {
  const walk = g.player.walk
  walk.start(g.player, side, 12, 0)
  const step = walk.swings[side]
  step.end = { ...walk.feet[side] }
  step.age = 11
  step.u = 11 / 12
}
g.step()
assert.equal(g.status, 'lost')
assert(g.touch.phase > 0 && g.touch.phase < 1)
assert.equal(g.pendingFeet.length, 2)
const reader = new SignalReader(g, g.ordinal)
const due = () => reader.read(g, g.events, g.ordinal, g.clock.wall).ready
while (g.clock.remaining) {
  g.step()
  assert.equal(due().length, 0)
}
g.step()
const pair = due().map((x) => x.event)
assert.deepEqual(
  pair.map((e) => e.side),
  [0, 1],
)
assert(pair.every((e) => e.key === 'foot' && !e.npc && e.wall === 191))
for (let j = 0; j < 20; j++) g.step()
assert.equal(due().length, 0)
assert.throws(() => reader.read(new Bout(), [], 0, 0))
assert.throws(() => reader.read(g, g.events, g.ordinal, g.clock.wall - 1))
assert.throws(() => reader.read(g, [], 0, 999))

// One tape in the published check ends during the pause. Extend the tape
// with idle commands to prove that the outstanding landing is recoverable.
const b = new Bout({ practice: true })
for (const input of mixRoute(24019, { Legs: Walk }).inputs) b.step(input)
assert.equal(b.pendingFeet.length, 1)
const saved = structuredClone(b.pendingFeet[0])
const start = b.ordinal
for (let j = 0; j < 12; j++) b.step()
assert.deepEqual(
  b.events
    .filter((e) => e.id >= start && e.key === 'foot' && e.npc === saved.npc && e.side === saved.side)
    .map((e) => e.at),
  [saved.at],
)

let schedules = 0
for (const cap of [0, 1, 4, 7, 16, 96])
  for (const age of [0, 1, 4, 17, Infinity])
    for (let pattern = 0; pattern < 256; pattern++) {
      const all = []
      let taken = 0
      const source = {}
      const r = new SignalReader(source)
      for (let now = 0; now <= 8; now++) {
        for (let k = 0; k < (now * 3) % 5; k++) all.push({ wall: now, id: all.length })
        if (now === 8 || pattern & (1 << now)) {
          const receive = r.read(source, all.slice(Math.max(0, all.length - cap)), all.length, now, age)
          const kept = all.slice(taken)
          const latest = kept.filter((e) => all.length - e.id <= cap)
          assert.equal(receive.lost, kept.length - latest.length)
          assert.equal(receive.expired, latest.filter((e) => e.wall + age < now).length)
          assert.deepEqual(
            receive.ready,
            latest.filter((e) => e.wall + age >= now).map((event) => ({ event, age: now - event.wall })),
          )
          assert.deepEqual(r.read(source, all, all.length, now, age), { lost: 0, expired: 0, ready: [] })
          taken = all.length
        }
      }
      schedules++
    }
const bad = new SignalReader('run')
const test = (events) => bad.read('run', events, events.length, 5)
for (const records of [
  [{ wall: -1, id: 0 }],
  [{ wall: 6, id: 0 }],
  [{ wall: 1, id: 1 }],
  [
    { wall: 4, id: 0 },
    { wall: 3, id: 1 },
  ],
]) {
  assert.throws(() => test(records))
  assert.equal(bad.next, 0)
}
assert.equal(test([{ wall: 5, id: 0 }]).ready.length, 1)
assert.throws(() =>
  test([
    { wall: 5, id: 0 },
    { wall: 2, id: 1 },
  ]),
)
for (const arg of [NaN, -1, 0.5, Infinity]) assert.throws(() => new SignalReader({}, arg))
let markers = 0
for (let span = 0; span < 16; span++)
  for (let keep = 0; keep <= span; keep++)
    for (let normal = 0; normal <= span; normal++)
      for (let delay = 0; delay <= span + 3; delay++) {
        const seen = Array.from({ length: span }, (_, i) => i).filter(
          (t) => t >= delay && (t < normal || t - delay < keep),
        )
        const end = resultUntil(115, 115 + delay, normal, keep, span)
        assert.equal(end, seen.length ? 116 + seen.at(-1) : null)
        markers++
      }
assert.throws(() => resultUntil(3, 2, 1, 1, 2))
assert.throws(() => resultUntil(3, 3, 1, 4, 2))
assert.throws(() => resultUntil(3, 3, 5, 0, 2))

// Independent consumers. The simulation reads after each fixed update.
// The display takes the complete batch after any number of updates.
const play = new Bout(),
  field = new Windfall()
const physics = new SignalReader(play)
const consumers = [1, 2, 3, 4, 5, 8, 12, 60, 127, 258, 900].map((n) => ({
  n,
  tape: new SignalReader(play),
  ids: [],
}))
const log = []
function pack() {
  return field.list.map(({ x, y, z, u, v, w, turn, tilt, bank }) => {
    const values = [x, y, z, u, v, w, turn, tilt, bank]
    assert(y >= 0 && values.every(Number.isFinite))
    return values
  })
}
while (play.clock.wall < 900) {
  play.step(demonstrate(play))
  const t = play.clock.wall
  const read = (reader) => reader.read(play, play.events, play.ordinal, t)
  field.advance()
  for (const { event } of read(physics).ready) {
    log.push(event)
    if (event.key === 'foot') field.plant(event)
  }
  for (const c of consumers)
    if (t % c.n === 0 || t === 900) {
      const r = read(c.tape)
      assert.equal(r.lost + r.expired, 0)
      c.ids.push(...r.ready.map((e) => e.event.id))
    }
}
assert.equal(play.status, 'won')
for (const { ids } of consumers)
  assert.deepEqual(
    ids,
    log.map((e) => e.id),
  )
assert.equal(field.steps, 32)
assert(field.kicks > 0)
const target = pack(),
  count = field.kicks
for (const { n } of consumers) {
  field.reset()
  let i = 0
  for (let frame = 0; frame < 900; frame += n) {
    while (field.ticks < Math.min(900, frame + n)) {
      field.advance()
      while (log[i]?.wall === field.ticks) {
        if (log[i].key === 'foot') field.plant(log[i])
        i++
      }
    }
  }
  assert.deepEqual(pack(), target)
  assert.equal(field.kicks, count)
  assert.equal(field.steps, 32)
}
console.log(
  schedules,
  'delivery schedules',
  markers,
  'marker cases',
  consumers.length,
  'replays',
  field.steps,
  'steps',
  field.kicks,
  'leaf impulses',
)
