import assert from 'node:assert/strict'
import { timing, moment } from '../web/moon/replay.js'
import { frameStamp } from '../skills/realism-lab/scripts/frame.mjs'
import { TickQueue } from '../skills/realism-lab/scripts/ticks.mjs'
import { prepare } from '../web/moon/prepare.js'
import { reachAt } from '../web/moon/map.js'
import { bellPose } from '../web/moon/chime.js'
import { Night, legs, chime } from '../web/moon/night.js'
import { look, eye, chart, boxes, blocked, scale, iris } from '../web/moon/dial.js'
import { controller } from '../web/moon/walker.js'
import { snapshot } from '../web/moon/clockwork.js'
import { pilot, paths } from '../studies/moon/crossings.mjs'
import rows from '../studies/moon/bell.json' with { type: 'json' }

assert.equal(await prepare({ renderer: { extensions: { has: () => false } } }), false)
const moves = []
const saved = {},
  output = {}
const renderer = {
  extensions: { has: () => true },
  getRenderTarget: () => saved,
  setRenderTarget: (t) => moves.push(t),
  compileAsync: async () => {
    throw new Error('test rejection')
  },
}
await assert.rejects(prepare({ renderer, lens: { target: output } }), /test rejection/)
assert.deepEqual(moves, [output, saved])
assert.equal(moves.at(-1), saved)

// No tick during loading or pause. Keep later rAF timing intact, including
// the case where two stale callbacks arrive before the next fresh stamp.
for (const age of [0, 10, 100, 4000]) {
  const line = new TickQueue()
  const seen = []
  let prior = 0
  let elapsed = 0
  for (const [raw, entry] of [
    [8000 - age, 8000],
    [8000 - age / 2, 8004],
    [8000, 8014],
    [8017, 8025],
    [8025, 8031],
  ]) {
    const t = frameStamp(prior, raw, entry)
    if (prior) elapsed += t - prior
    prior = t
    line.advance(elapsed, () => {})
    seen.push(line.tick)
  }
  assert.deepEqual(seen, [0, 0, 0, 2, 3])
  assert.equal(frameStamp(0, 8030, 13000), 13000)
}
for (const args of [
  [0, NaN, 9],
  [0, 1, Infinity],
  [NaN, 9, 10],
  [4, Infinity, 10],
])
  assert.throws(() => frameStamp(...args), RangeError)

function at(x, z) {
  const g = new Night()
  Object.assign(g.root, { x, z })
  g.actor = controller(legs, g.root, boxes)
  g.now = snapshot(g.root, g.actor.rig.feet)
  g.prev = g.now
  return g
}

function behind(id, dx) {
  const { x, z, name } = chart.eyes[id]
  const { source, goal } = rows.results.bell[name].peak
  const [a, b] = source.map((n) => n / 100)
  const g = at(a, b)
  const trail = []
  const notes = []
  const e = g.eyes[id]
  assert(blocked(x, z, a - x, b - z))
  assert(!blocked(x, z, goal[0] / 100 - x, goal[1] / 100 - z))
  for (let t = 0; t < 490; t++) {
    const events = g.step({ x: t > 0 && t < 47 ? dx : 0, quiet: true, bell: t === 0 })
    assert.equal(g.finish, null)
    assert.equal(g.alert, 0)
    assert.equal(e.fraction, 0)
    if (events.some((e) => e.type === 'ring')) {
      assert.deepEqual(e.collected, { point: goal.map((n) => n / 100), direct: false, decoy: true })
      assert.deepEqual(e.focus.goal, e.collected.point)
      assert.equal(e.focus.mode, 'investigate')
      notes.push(t)
    }
    trail.push([e.angle, e.level, e.focus])
  }
  assert.equal(e.focus.mode, 'idle')
  assert.deepEqual(notes, [180, 252, 324])
  assert(dx * (g.root.x - a) > 2)
  assert.equal(g.root.z, b)
  return trail
}

for (const id of [0, 1]) assert.deepEqual(behind(id, -1), behind(id, 1))

const e = eye(chart.eyes[0], 162)
const p = { x: e.x, z: e.z - 6, yaw: 0 }
const atPoint = (x, z) => ({ from: [scale(x), scale(z)], budget: 3600 })
const bell = atPoint(e.x + 8, e.z),
  foot = atPoint(e.x - 8, e.z)
iris(e, Math.PI)
look(e, 0, p, true, foot, bell)
assert.deepEqual(e.focus.goal, [e.x + 8, e.z])
look(e, 1, p, true, foot, { ...bell, budget: 1 })
assert.deepEqual(e.focus.goal, [e.x - 8, e.z])
iris(e, 0)
look(e, 2, p, true, foot, bell)
assert.equal(e.focus.mode, 'track')
assert.deepEqual(e.focus.goal, [p.x, p.z])
look(e, 3, p, false, foot, bell)
assert.equal(e.collected, null)

const g = new Night()
for (let t = 0; t <= chime.reuse; t++) {
  const list = g.step({ bell: t === 0 || t >= chime.reuse - 1 })
  if (t === chime.reuse - 1) assert.equal(list.find((e) => e.type === 'pending').ticks, 1)
  if (t === chime.reuse) assert(list.some((e) => e.type === 'leave'))
}
assert(g.bell)
assert.equal(g.retry().bell, null)

const asleep = at(-35, 14)
for (let t = 0; t < 250; t++) {
  const v = asleep.step({ bell: t === 0, use: t === 10 })
  if (t === 180) {
    assert(v.some((e) => e.type === 'ring'))
    assert(!v.some((e) => e.type === 'heard'))
    assert(!asleep.watching)
  }
}

for (let i = 0; i < 4; i++) {
  const game = new Night('play', i === 3 ? null : { keys: [i] })
  for (let k = 0; k < 5400; k++) game.step()
  assert.equal(game.alert, 0)
  assert.equal(game.warnings, 0)
  assert.equal(game.finish, null)
}

for (const [key, expected] of [
  ['west', 'won'],
  ['north', 'caught'],
]) {
  const game = new Night(),
    steer = pilot(game, paths[key])
  const seen = []
  while (game.finish === null && game.clock < 8000) {
    for (const { type } of game.step(steer()))
      if (['phase', 'lock', 'caught', 'won'].includes(type)) seen.push(type)
    if (game.wind > 0) assert(game.stopped > 0)
  }
  assert.equal(game.finish, expected)
  if (expected === 'won') {
    assert.deepEqual(seen, ['lock', 'phase', 'lock', 'phase', 'lock', 'phase', 'lock', 'won'])
    assert.deepEqual(game.keys, [0, 1, 2])
    assert.equal(game.pose().open, 1)
  } else {
    const again = game.retry()
    assert.deepEqual(again.keys, game.keys)
    assert.equal(again.caught, 1)
    assert.equal(again.alert, 0)
  }
  assert.deepEqual(game.step({ use: true }), [])
}
console.log('Moonwinder | two bent chimes, conflicting reports, sleep, resets and both terminal states')

for (const tick of [0, 1, 19, 130]) {
  const g = new Night('drift')
  for (let i = 0; i < tick; i++) g.step({ use: i === tick - 1 })
  for (let j = 0; j < 4; j++) g.interrupt()
  for (let i = 0; i < 64; i++)
    assert.equal(
      g.step().some((e) => e.type === 'miss' || e.type === 'lock'),
      false,
    )
  assert.equal(g.clock, tick + 64)
}
const drop = new Night('drift')
const strikes = []
for (let i = 0; i <= chime.reuse; i++) {
  const events = drop.step({ bell: i === 0 })
  const age = drop.clock - 1 - drop.bell.at
  const { size, stroke } = bellPose(age, 8)
  assert.equal(bellPose(age, 4.79).size, 0)
  assert.equal(bellPose(age, 8, true).stroke, 0)
  assert(size >= 0 && size <= 1 && stroke >= 0 && stroke <= 0.151)
  if (stroke === 0.151) strikes.push(i)
  assert.equal(
    events.some((e) => e.type === 'ring'),
    stroke === 0.151,
  )
}
assert.deepEqual(strikes, [180, 252, 324])
assert.equal(bellPose(-1, 7).size, 0)
assert.equal(bellPose(500, 7).size, 0)
for (const v of [
  null,
  undefined,
  false,
  0,
  '',
  ' 1',
  '+1',
  '-1',
  '00',
  'off<',
  '353',
  '1.0',
  'early',
  '9e1',
])
  assert.equal(timing(v), null)
for (const c of ['0', '83', '84', '352', 'off'])
  assert.equal(moment(timing(c)), c === 'off' ? -1 : Number(c))
for (const t of [83, 84]) {
  const g = new Night(),
    run = pilot(g, paths.west)
  for (let i = 0; i <= t; i++) g.step(run())
  const info = reachAt(g)
  assert(!info.placed)
  assert.deepEqual(
    info.ears.map((e) => e.name),
    t === 83 ? ['West', 'East'] : ['West'],
  )
}
const flight = new Night()
const drive = pilot(flight, paths.west)
let height = 0
while (!flight.finish && flight.clock < 4800) {
  flight.step(drive())
  if (flight.lock === 3) {
    const next = flight.pose().open
    assert(next >= height)
    height = next
  }
}
assert.equal(height, 1)
