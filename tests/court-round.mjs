/** Check input timing and rewind the real simulation and render state without a GL context. */
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { Round, instruction, lesson } from '../web/court/round.js'
import { lastRequest } from '../web/court/review.js'
import { demonstrate } from '../web/court/demo.js'
import { stream } from '../web/court/fall.js'

const batch = await build({
  stdin: {
    contents: `
    import {response} from './web/court/response.js'
    import {daylight} from './web/court/cloth.js'
    export const factory=()=>response({scene:{add(){}},lights:daylight()},{bath:{size:{x:800,y:480},excluded:[]}})
  `,
    resolveDir: process.cwd(),
  },
  platform: 'node',
  format: 'esm',
  write: false,
  bundle: true,
  loader: { '.glsl': 'text' },
})
const { factory } = await import(
  'data:text/javascript;base64,' + Buffer.from(batch.outputFiles[0].contents).toString('base64')
)

function tell(g) {
  return JSON.stringify([
    g.clock,
    g.status,
    g.reply,
    g.player,
    g.enemy,
    g.previous,
    g.events,
    g.ordinal,
    g.inputs,
    g.pendingFeet,
    g.touches,
    g.errors,
    g.replies,
    g.resultAge,
    g.checks,
    g.unsure,
  ])
}
function guided(frame) {
  const r = new Round('lesson')
  let i = 0
  while (!r.complete) {
    r.record(0, { side: 1, forward: 1, edges: ['slip', 'slash'] })
    r.advance(frame)
    if (r.prompt) {
      const { at, key } = lesson[i++]
      assert.equal(r.bout.clock.wall, at)
      assert.equal(instruction(r.bout, r.axes), key)
      assert.equal(r.hint, key)
      assert.equal(r.advance(60000), 0)
      assert.equal(r.answer('bad'), false)
      assert.equal(r.answer(key), true)
      assert.equal(r.answer(key), false)
      // Opening a menu immediately must not strand the accepted command.
      r.pause()
    }
    assert(r.bout.clock.wall < 700)
  }
  assert.equal(i, 4)
  assert.equal(r.bout.status, 'won')
  assert.deepEqual(
    r.bout.inputs.map((x) => x.wall),
    [151, 186, 449, 500],
  )
  assert.deepEqual(
    r.review.moments.map((e) => e.wall),
    [183, 211, 497, 527],
  )
}
for (const frame of [1000 / 144, 1000 / 60, 1000 / 24, 110, 1333]) guided(frame)

const frames = [8, 16, 17, 33, 80, 250, 449]
for (const kind of ['duel', 'watch']) {
  let expected
  for (const frame of frames) {
    const r = new Round(kind)
    const taps = [
      [150, 'ward'],
      [185, 'slash'],
      [448, 'slip'],
      [499, 'slash'],
      [733, 'ward'],
      [768, 'slash'],
    ]
    for (const [tick, key] of taps) r.record((tick / 120) * 1000, { side: 0, forward: 0, edges: [key] })
    while (!r.complete) r.advance(frame)
    assert.equal(r.bout.clock.wall, 920)
    assert.equal(r.bout.status, 'won')
    const info = tell(r.bout)
    expected ??= info
    assert.equal(info, expected)
  }
}
const pause = new Round()
pause.record(0, { side: 1, forward: 0, edges: ['slash'] })
pause.pause()
pause.advance(30)
assert.equal(pause.bout.inputs.length, 0)
assert.equal(pause.bout.player.x, 0)
const loss = new Round('duel')
loss.advance(10000)
assert.equal(loss.bout.status, 'lost')
assert.equal(loss.review.moments.at(-1).wall, 735)

// Outcomes under all possible decks for Trial. Repeating inputs are legal.
const decks = new Set()
for (let seed = 1; seed < 5000 && decks.size < 16; seed += 41) {
  const r = new Round('streak', { seed })
  const key = r.bout.pattern.join('')
  if (decks.has(key)) continue
  decks.add(key)
  assert.equal(r.bout.pattern.filter((k) => k === 'high').length, 4)
  while (!r.complete && r.bout.clock.wall < 5200) {
    r.record(0, { side: 0, forward: 0, ...demonstrate(r.bout) })
    r.advance(1000 / 120)
  }
  assert.equal(r.bout.status, 'won', key)
  assert.equal(r.bout.touches, 8)
}
assert.equal(decks.size, 16)

let seeks = 0
function restored(kind, n, seed) {
  const effects = factory()
  const r = new Round(kind, { seed, effects })
  const rand = stream(seed)
  const refs = new Map()
  const keep = () => {
    refs.set(r.bout.clock.wall, { game: tell(r.bout), fx: effects.save() })
  }
  keep()
  while (!r.complete && r.bout.clock.wall < n) {
    if (kind === 'practice') {
      if (rand() < 0.02) r.pause()
      if (rand() < 0.07)
        r.record(0, {
          side: rand() * 2 - 1,
          forward: rand() * 2 - 1,
          edges: rand() < 0.4 ? [] : [['ward', 'slash', 'slip'][Math.floor(rand() * 3)]],
        })
    }
    r.advance(1000 / 120)
    const t = r.bout.clock.wall
    if (
      [1, 119, 120, 121, 183, 188, 194, 211, 218, 240, 527, 737, 795].includes(t) ||
      t % 59 === 0 ||
      r.complete ||
      t === n
    )
      keep()
  }
  const history = r.review
  assert.equal(history.end, r.bout.clock.wall)
  assert(history.end - history.start < 3000)
  const live = tell(r.bout)
  const fx = effects.save()
  const times = [...refs.keys()].filter((t) => t >= history.start)
  for (const t of [
    ...times,
    ...times.slice().reverse(),
    ...times.map(() => times[Math.floor(rand() * times.length)]),
  ]) {
    const { bout } = history.seek(t)
    assert.equal(tell(bout), refs.get(t).game, kind + ' tick ' + t)
    assert.deepEqual(effects.save(), refs.get(t).fx)
    assert.equal(tell(r.bout), live)
    seeks++
  }
  assert.equal(history.seek(-1).bout.clock.wall, history.start)
  history.leave(r.bout)
  assert.deepEqual(effects.save(), fx)
  if (!r.complete) r.advance(1000 / 60)
  if (kind === 'watch') {
    const { bout } = history.seek(150)
    const branch = new Round('practice', { effects, from: bout })
    branch.advance(400)
    assert.equal(branch.bout.errors, 1)
    assert.equal(branch.review.moments.at(-1).wall, 185)
    assert.equal(tell(r.bout), live)
  }
}
{
  const r = new Round('watch')
  r.advance(10000)
  const tape = r.review
  const status = (t) => lastRequest(tape.seek(t).bout, tape.start)
  assert.deepEqual(status(186), { tap: 'slash', at: 186, state: 'queued' })
  assert.equal(status(197).state, 'queued')
  assert.deepEqual(status(198), {
    tap: 'slash',
    at: 186,
    action: 'counter',
    began: 198,
    state: 'started',
  })
  assert.equal(status(211).began, 198)
  assert.equal(status(320), null)
  assert.equal(lastRequest(tape.seek(211).bout, 186), null)
  const entry = tape.practiceStart(tape.seek(794).bout)
  assert.deepEqual(entry, { at: 679, rewind: true, kind: 'cross' })
  assert.deepEqual(tape.practiceStart(r.bout), entry)
  assert.equal(tape.view.bout.clock.wall, 794)
  assert.deepEqual(tape.practiceStart(tape.seek(733).bout), { at: 733, rewind: false })
  const branch = new Round('practice', { from: tape.seek(entry.at).bout })
  branch.advance(1300)
  assert.equal(branch.bout.errors, 1)
  assert.equal(branch.bout.touches, 0)
  assert.equal(r.bout.status, 'won')
}
{
  const r = new Round('practice')
  for (const cmd of ['ward', 'slash']) {
    r.record(0, { edges: [cmd], forward: 0, side: 0 })
    r.advance(10)
  }
  // At 20 ms the stamp at 10 ms is still later than the second tick's start.
  assert.equal(lastRequest(r.bout, 0).tap, 'ward')
  r.advance(9)
  assert.equal(lastRequest(r.bout, 0).state, 'queued')
  r.advance(166)
  assert.equal(lastRequest(r.bout, 0).state, 'unused')
}
restored('watch', 1100, 331)
restored('practice', 4400, 1103)
restored('practice', 3155, 5567)
console.log(
  'Guided pauses, 14 scheduled wins,',
  decks.size,
  'trial decks,',
  seeks,
  'restored states and a different decision passed',
)
