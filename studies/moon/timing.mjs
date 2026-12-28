/** Cross source and time, retaining actual losses and separate default-start demonstrations. */
import assert from 'node:assert/strict'
import { gzipSync, gunzipSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import { paths, recording } from './crossings.mjs'
import { reset } from './patrol.mjs'
import { chart, eye, scale, look } from '../../web/moon/dial.js'
import { Night, chime, modes } from '../../web/moon/night.js'

function start(eyes, i) {
  return i === -1 ? eyes : reset(eyes, i)
}
function replay(frames, i, at, source) {
  const eyes = start(
    chart.eyes.map((e) => eye(e, modes.play.full)),
    i,
  )
  const from = source < 0 ? null : [scale(frames[source].x), scale(frames[source].z)]
  const echo = { from, budget: chime.budget }
  const rings = [],
    warnings = []
  let result = null,
    last = 0,
    t = 0
  for (; t < frames.length && !result; t++) {
    const f = frames[t]
    const age = t - at - chime.delay
    const ring = from && age >= 0 && age < chime.period * chime.count && age % chime.period === 0
    let active = 0
    let level = 0
    for (let k = 0; k < eyes.length; k++) {
      const e = eyes[k]
      look(e, t, f, f.on, f.noise, ring ? echo : null)
      if (e.collected?.decoy) active |= 1 << k
      level = Math.max(level, e.level)
      if (e.alarm && f.on) result ??= e.name
    }
    if (last === 0 && level > 0) warnings.push(t)
    if (ring) rings.push([t, active])
    last = level
  }
  return { from, end: t, caught: result, warnings, rings }
}
function whole(frames, i, at) {
  const game = new Night()
  start(game.eyes, i)
  let from = null,
    caught = null
  const warnings = [],
    rings = []
  for (const f of frames) {
    const events = game.step({ ...f.input, bell: game.clock === at })
    for (const e of events) {
      if (e.type === 'leave') from = game.bell.from
      if (e.type === 'ring') rings.push([e.at, 0])
      if (e.type === 'heard' && e.decoy) rings.at(-1)[1] |= e.eye === 'West' ? 1 : 2
      if (e.type === 'caught') caught = e.eye
      if (e.type === 'warning') warnings.push(e.at)
    }
    if (game.finish) break
  }
  assert.equal(game.finish, caught ? 'caught' : 'won')
  return { from, end: game.clock, caught, warnings, rings }
}
const choices = { none: [-1, -1], first: [0, 0], later: [90, 90], wait: [90, 0], move: [0, 90] }
const rows = []
let sweep = []
for (const [route, path] of Object.entries(paths)) {
  const frames = recording(path, false)
  for (let i = -1; i < 144; i++) {
    const row = { route, i }
    for (const [code, [t, source]] of Object.entries(choices)) {
      const run = replay(frames, i, t, source)
      if ([-1, 0, 143].includes(i) && t === source) {
        const check = whole(frames, i, t)
        assert.deepEqual(check, run)
        run.check = check
      }
      row[code] = run
    }
    rows.push(row)
  }
  console.log(route, frames.length, rows.length)
  if (route === 'west') {
    const first = frames.findIndex((f) => f.input.use)
    assert(first > 90)
    for (let t = 0; t < first; t++) {
      const run = replay(frames, -1, t, t)
      const check = whole(frames, -1, t)
      assert.deepEqual(check, run)
      sweep.push({ t, ...run, check })
    }
    console.log('Verified', sweep.length, 'placements against the full game')
  }
}
const path = new URL('timing-runs.json.gz', import.meta.url)
const data = JSON.stringify({ rows, sweep })
if (process.argv.includes('--write')) writeFileSync(path, gzipSync(data, { level: 9 }))
assert(gunzipSync(readFileSync(path)).toString() === data, 'Outcomes changed')
