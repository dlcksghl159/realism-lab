/** Compare observing the displayed phase to collecting every passed point. */
import assert from 'node:assert/strict'
import { jobs } from '../../web/line/jobs.mjs'
import { Dispatch } from '../../web/line/dispatch.mjs'
import { distanceField } from '../../web/line/solve.mjs'
const play = jobs.map((job) => distanceField(job).route(job.start))
const markers = ['couple', 'switch', 'release']
for (const speed of ['standard', 'quick']) {
  for (const delays of [
    [1 / 144],
    [1 / 60],
    [1 / 30],
    [1 / 20],
    [1 / 15],
    [1 / 10],
    [0.016, 0.021, 0.015, 0.1, 0.018, 0.031, 0.1, 0.018],
  ]) {
    let moves = 0,
      marks = 0,
      intervals = 0,
      worst = 0
    const missed = [0, 0, 0]
    const desk = new Dispatch()
    desk.speed = speed
    for (const [i, codes] of play.entries()) {
      desk.go(i)
      for (const action of codes) {
        assert.equal(desk.move(action).kind, 'move')
        const expected = desk.animation.take.phases.filter((p) => markers.includes(p.name))
        assert.deepEqual(
          expected.map((p) => p.name),
          markers,
        )
        const seen = new Set(),
          received = []
        while (desk.animation) {
          const events = [],
            t = desk.animation.t
          const delta = delays[intervals++ % delays.length]
          desk.tick(delta, events)
          for (const event of events)
            if (markers.includes(event.id)) {
              const declared = expected[received.length]
              assert.equal(event.at, declared.at)
              const media = t + event.fraction * delta * (speed === 'quick' ? 3.1 : 1)
              assert.ok(Math.abs(media - event.at) < 1e-8)
              received.push(event.id)
              marks++
              worst = Math.max(worst, 1000 * delta * (1 - event.fraction))
            }
          if (desk.animation) seen.add(desk.frame().phase)
        }
        for (const [i, k] of markers.entries()) if (!seen.has(k)) missed[i]++
        assert.deepEqual(received, markers)
        moves++
      }
      assert.ok(desk.solved)
    }
    if (speed === 'standard') assert.deepEqual(missed, [0, 0, 0])
    assert.equal(moves, 61)
    assert.equal(marks, 183)
    console.log(
      speed,
      delays.length > 1 ? 'stalls' : Math.round(1 / delays[0]),
      intervals,
      'steps, missed',
      missed.join('/'),
      'from poses,',
      marks,
      'crossings. Latest dispatch',
      worst.toFixed(2),
      'ms',
    )
  }
}
