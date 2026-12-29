import assert from 'node:assert/strict'
import { kingfisher } from '../web/reed/actor.mjs'
import { behavior, LOOP, RELEASE, TOUCH, WATER } from '../web/reed/track.mjs'

const actor = kingfisher()
function shot(t) {
  const { model, pose } = actor
  const state = actor.step(t)
  assert(model.matrixWorld.elements.every(Number.isFinite))
  for (const name of ['left', 'right', 'legs', 'tail']) {
    const geometry = pose[name].geometry
    assert(geometry.attributes.position.array.every(Number.isFinite))
    assert(geometry.attributes.normal.array.every(Number.isFinite))
  }
  return { points: actor.markers(), state }
}
function distance(p, q) {
  return Math.max(...Object.keys(p).map((key) => p[key].distanceTo(q[key])))
}
const keyTimes = [
  0.03, 1.74, 2.7, 3.23, 5.32, 6.99, 7.533, 7.56, 7.731, 7.8, 7.88, 8.1, 8.6, 9.48, 9.61, 9.738, 9.741,
  9.86, 10.24, 11.18,
]
for (const t of keyTimes) {
  const take = shot(t)
  shot(t + 2.411)
  const back = shot(t)
  assert(distance(take.points, back.points) < 1e-7)
  assert(distance(take.points, shot(t - LOOP).points) < 0.0001)
  assert(distance(take.points, shot(t + LOOP).points) < 0.0001)
  assert.equal(take.state.action, back.state.action)
}
for (const t of [0, RELEASE, RELEASE + TOUCH]) {
  const left = shot(t - 1e-7),
    right = shot(t + 1e-7)
  assert(distance(left.points, right.points) < 0.004, 'marker jump at ' + t)
}
const counts = {}
let low = 0
for (let ms = 0; ms < LOOP * 1000; ms++) {
  const s = behavior(ms / 1000)
  assert(s.tuck >= 0 && s.tuck <= 1 && s.spread >= 0 && s.spread <= 1 && s.blink >= 0 && s.blink <= 1)
  assert.equal(s.grounded, ms <= 7550 || ms >= 9740)
  if (s.y < WATER) low++
  if (s.grounded && s.action === 'ready') assert(ms <= 7550 && ms >= 6840)
  counts[s.action] = (counts[s.action] || 0) + 1
}
assert(low > 100 && low < 210)
assert.deepEqual(Object.keys(counts), ['watch', 'ready', 'launch', 'dive', 'rise', 'flight', 'landing'])
console.log('Seek and wrap checked for', keyTimes.length, 'poses. Center below water for', low, 'ms')
console.log(counts)
