/** History oracle. Record each frame at birth and ask for its position at later rates. */
import { Dispatch, pace } from '../../web/line/dispatch.mjs'
import { chimney, cloud } from '../../web/line/steam.js'
import { distanceField } from '../../web/line/solve.mjs'
import { jobs } from '../../web/line/jobs.mjs'
import { parked } from '../../web/line/drive.mjs'
import assert from 'node:assert/strict'
const dt = 1 / 96
const stats = [
  { count: 0, miss: 0, sum: 0, max: 0 },
  { count: 0, miss: 0, sum: 0, max: 0 },
]
let changed = 0,
  turns = 0,
  paused = 0
const centre = (frame) => chimney(frame.motor)
for (const [i, job] of jobs.entries()) {
  const desk = new Dispatch()
  desk.go(i)
  const route = distanceField(job).route(job.start)
  let tick = 0
  const history = []
  function inspect() {
    // The actual effect emits 24 parcels per second. Test all births still under one second old.
    const a = desk.animation
    const idle = parked(desk.rows)
    if (tick % 4 === 0) history.push({ at: tick, position: centre(desk.frame()) })
    while (history[0]?.at <= tick - 96) history.shift()
    for (const { at, position } of history) {
      const age = (tick - at) * dt
      const old = a ? a.take.frame(a.t - age * pace[desk.speed]) : idle
      for (const [j, x] of [old, desk.frame(age)].entries()) {
        const p = centre(x)
        const d = Math.hypot(p[0] - position[0], p[1] - position[1], p[2] - position[2])
        const s = stats[j]
        s.count++
        s.max = Math.max(s.max, d)
        s.sum += d
        if (d > 0.1) s.miss++
      }
    }
  }
  for (const action of route) {
    turns++
    desk.move(action)
    do {
      if (tick % 47 === 37) {
        desk.switchPause()
        const snapshot = () => cloud(desk.time, (age) => desk.frame(age))
        const frozen = snapshot()
        desk.speed = desk.speed === 'quick' ? 'standard' : 'quick'
        changed++
        desk.tick(0.37)
        assert.deepEqual(snapshot(), frozen)
        desk.switchPause()
        paused++
      }
      inspect()
      desk.tick(dt)
      tick++
    } while (desk.animation)
  }
  for (let i = 0; i < 99; i++) {
    inspect()
    desk.tick(dt)
    tick++
  }
  assert.equal(desk.trail.length, 0)
}
assert.ok(stats[0].miss > 0 && stats[1].max < 1e-8)
for (const op of ['undo', 'go', 'skip']) {
  const desk = new Dispatch()
  desk.pick(1)
  desk.pick(0)
  desk.tick(0.87)
  assert.ok(desk.trail.length > 0)
  if (op === 'go') desk.go(1)
  else if (op === 'undo') desk.move('undo')
  else desk.finish()
  assert.equal(desk.trail.length, 0)
  assert.deepEqual(centre(desk.frame(0.31)), centre(parked(desk.rows)))
}
console.log({ turns, changed, paused, stats: stats.map((s) => ({ ...s, mean: s.sum / s.count })) })
