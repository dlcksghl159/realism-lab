import assert from 'node:assert/strict'
import { Dispatch, minima } from '../web/line/dispatch.mjs'
import { distanceField } from '../web/line/solve.mjs'
import { jobs } from '../web/line/jobs.mjs'
import { transfer, decode } from '../web/line/yard.mjs'
import { exhibit, stops } from '../web/line/tour.mjs'
import { cloud } from '../web/line/steam.js'

const flights = jobs.map((job) => distanceField(job).route(job.start))
let delta = 0
for (const [i, job] of jobs.entries()) {
  const desk = new Dispatch()
  desk.go(i)
  assert.equal(flights[i].length, minima[i])
  let rows = job.start
  for (const action of flights[i]) {
    const { from, to, n } = decode(action)
    desk.hintStep()
    desk.hintStep()
    assert.equal(desk.advice, action)
    desk.choice(n)
    const previous = desk.revision
    assert.equal(desk.pick(from).kind, 'pick')
    assert.equal(desk.pick(to, previous).kind, 'same')
    assert.equal(desk.pick(to).kind, 'move')
    const changed = transfer(rows, action)
    assert.deepEqual(desk.rows, changed)
    assert.equal(desk.solved, false)
    const now = desk.game.capture()
    const a = new Dispatch(now)
    assert.deepEqual(a.rows, changed)
    assert.equal(a.animation, null)
    const muted = []
    desk.switchPause()
    desk.tick(2, muted)
    assert.equal(desk.done, 0)
    desk.switchPause()
    desk.tick(0.02, muted)
    assert.equal(desk.move('undo').kind, 'undo')
    desk.tick(30, muted)
    assert.deepEqual(muted, [])
    assert.deepEqual(desk.rows, rows)
    assert.equal(desk.game.log.redoCount, 1)
    assert.equal(desk.pick(from).kind, 'pick')
    desk.choice(n)
    assert.equal(desk.pick(to).kind, 'move')
    assert.equal(desk.game.log.redoCount, 0)
    const playback = []
    desk.tick(100, playback)
    assert.deepEqual(
      playback.map((x) => x.id),
      ['couple', 'pull', 'switch', 'push', 'release', 'return'],
    )
    assert.deepEqual(desk.game.capture(), now)
    rows = changed
    delta++
  }
  assert.equal(desk.solved, true)
  assert.equal(desk.game.best, minima[i])
  assert.equal(desk.move('restart').kind, 'restart')
  assert.equal(desk.move('undo').kind, 'win')
  assert.deepEqual(desk.rows, rows)
}
const interrupted = new Dispatch()
interrupted.pick(1)
interrupted.pick(0)
interrupted.tick(0.75)
interrupted.go(5)
const silent = []
interrupted.tick(30, silent)
assert.deepEqual(silent, [])
assert.equal(interrupted.animation, null)
assert.deepEqual(interrupted.rows, jobs[5].start)
interrupted.go(0)
assert.equal(interrupted.solved, true)
const skip = new Dispatch()
skip.pick(1)
skip.pick(0)
assert.equal(skip.finish().kind, 'win')
skip.tick(90, silent)
assert.deepEqual(silent, [])
assert.equal(skip.finish().kind, 'same')
assert.throws(() => skip.tick(-1))
assert.throws(() => skip.tick(NaN))
let plumes = 0
for (const [i] of stops.entries())
  for (const t of [0, 0.11, 2.1, 6.472, 12.521, 18.197, 23.99993]) {
    const on = exhibit(i, t, 16 / 9, true),
      off = exhibit(i, t, 16 / 9, false)
    assert.deepEqual(on.shot, off.shot)
    assert.deepEqual(on.frame, off.frame)
    const keys = Object.keys(on).filter(
      (k) => k !== 'history' && k !== 'frame' && k !== 'shot' && on[k] !== off[k],
    )
    assert.deepEqual(keys, [
      ['contact', 'mirror', 'assembly', 'leaf', 'wear', 'shadow', 'environment', 'steam'][i],
    ])
    const particles = cloud(t, on.history)
    assert.deepEqual(cloud(t, exhibit(i, t, 16 / 9).history), particles)
    for (const { p, radius, weight, u } of particles) {
      assert.ok([radius, weight, u, ...p].every(Number.isFinite))
      assert.ok(radius > 0 && weight >= 0 && u < 1 && u >= 0)
    }
    assert.ok(particles.length > 1 && particles.length <= 26)
    plumes += particles.length
  }
console.log(delta, 'replayed moves', stops.length, 'camera pairs', plumes, 'repeatable steam parcels')
