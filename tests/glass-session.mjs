/** Rule, clock and direct-link fixtures that do not depend on the renderer. */
import assert from 'node:assert/strict'
import { START, END, LAST_EARLY, delivery, inspect, angle, plan } from '../web/glass/motion.mjs'
import {
  run,
  timing,
  sight,
  trials,
  views,
  advance,
  seek,
  act,
  play,
  pose,
  share,
  readHash,
} from '../web/glass/session.mjs'
import { cart } from '../web/glass/cart.mjs'
import { Vector3 } from 'three'
import { rolling } from '../skills/realism-lab/scripts/rolling.mjs'

const near = (u, v, tolerance = 1e-10) => assert(Math.abs(u - v) < tolerance, [u, v])
for (const [p, order, strict, result] of [
  [null, true, true, 'noTurn'],
  [null, false, true, 'done'],
  [-1, true, true, 'done'],
  [-0.999, true, true, 'late'],
  [-0.999, false, true, 'extraTurn'],
  [LAST_EARLY, true, false, 'contact'],
  [LAST_EARLY - 1e-6, true, false, 'done'],
  [0.25, true, false, 'late'],
  [0, false, true, 'contact'],
])
  assert.equal(delivery(p, order, strict).reason, result)
for (const [n, hit, count, miss] of [
  [35, true, 0, -2.875437],
  [36, true, 1, -1.681845],
  [37, true, 0, -0.417823],
  [38, false, 0, 0.916714],
]) {
  const row = pose(timing(n))
  assert.equal(row.hit, hit)
  assert.equal(row.ticks, count)
  near(row.gap * 1000, miss, 1e-6)
}
const cycle = (s) => readHash(share(s, 'ko'), ['en', 'ko']).s
let links = 0
for (const source of [
  run(),
  run(1),
  run(7),
  ...trials.flatMap((k) => [sight(k), sight(k, 1)]),
  ...Array.from({ length: 91 }, (_, i) => timing(i)),
]) {
  for (const view of views)
    for (const t of [source.t, END, START, -1.5, -0.00000001, 0.1234]) {
      const s = { ...source, view }
      if (t !== source.t) seek(s, t)
      const result = cycle(s)
      // +0 and -0 refer to the same threshold here.
      assert.equal(JSON.stringify(result), JSON.stringify(s), share(s, 'ko'))
      links++
    }
}
for (const hash of [
  '#ko&mode=../../secret',
  '##en&mode=bad&order=10000000&t=Infinity&near=-1&view=none&press=NaN',
  '#en&press=3.4&strict=3&side=0',
]) {
  assert.deepEqual(readHash(hash, ['en', 'ko']).s, run())
}
for (const rate of [1, 0.5, 0.25, 0.1]) {
  for (const n of [21, 37, 38, 59, 60, 61]) {
    for (const dt of [[1 / 240], [1 / 30], [0.004, 0.444, 0.034, 0.0713]]) {
      const s = run()
      s.speed = rate
      act(s)
      let remaining = (-START - n / 60) / rate
      for (let i = 0; remaining > 1e-12; i++) {
        const step = Math.min(remaining, dt[i % dt.length])
        advance(s, step)
        remaining -= step
      }
      act(s)
      near(s.press, -n / 60, 5.01e-10)
      assert.equal(delivery(s.press, true, true).onTime, n >= 60)
      assert.equal(pose(s).hit, pose(timing(n)).hit)
      const snapshot = cycle(s)
      assert.equal(snapshot.phase, 'preview')
      assert.equal(snapshot.playing, false)
      const before = s.press
      act(s)
      assert.equal(s.press, before)
      s.playing = false
      const pause = s.t
      advance(s, 4)
      act(s)
      assert.equal(s.t, pause)
      advance(s, 80)
      assert.equal(s.t, END)
      assert.equal(s.phase, 'replay')
      assert.deepEqual(cycle(s), s)
      act(s)
      assert.equal(s.index, 1)
      assert.equal(s.press, null)
      assert.equal(s.phase, 'ready')
      seek(s, START + 0.01)
      play(s)
      advance(s, 100)
      assert.equal(s.phase, 'preview')
      act(s)
      assert.equal(s.index, 1)
    }
  }
}
// Repartition a press at the strict deadline. Repeated binary additions
// used to turn the 25 and 240 Hz examples into late presses.
for (const hz of [24, 25, 30, 50, 60, 90, 120, 144, 165.99, 240, 1000]) {
  for (const ns of [-1, 0, 1]) {
    const s = run()
    s.strict = true
    act(s)
    const length = 1.5 + ns / 1e9
    for (let i = 0; i < Math.ceil(length * hz); i++) advance(s, Math.min(1 / hz, length - i / hz))
    act(s)
    assert.equal(s.press, (-1e9 + ns) / 1e9)
    assert.equal(pose(s).reason, ns > 0 ? 'late' : 'done')
  }
}
// Compare the actual Three.js transforms with the metric rectangle and an
// independent minimum over every tread vertex. The thin brass rule is idealized.
const truck = cart()
const rack = truck.root.children[1]
const wheels = truck.root.children.slice(2)
assert.equal(wheels.length, 4)
const p = wheels[0].geometry.attributes.position
const path = rolling(Array.from({ length: p.count }, (_, i) => [p.getY(i), p.getZ(i)]))
const v = new Vector3()
const shape = rack.geometry.attributes.position
const corners = [
  [0.6, 0.2],
  [0.6, -0.2],
  [-0.6, 0.2],
  [-0.6, -0.2],
]
for (const [x, z] of corners) {
  let best = Infinity
  for (let i = 0; i < shape.count; i++)
    best = Math.min(best, Math.hypot(shape.getX(i) - x, shape.getZ(i) - z))
  assert(best < 1e-6)
}
for (let i = 0; i < shape.count; i++) {
  assert(Math.abs(shape.getX(i)) <= 0.600001)
  assert(Math.abs(shape.getZ(i)) <= 0.200001)
}
let checked = 0
for (const press of [null, -0.35, -37 / 60, -38 / 60, -1.22]) {
  for (const t of [
    inspect(press).at,
    ...Array.from({ length: 103 }, (_, k) => START + ((END - START) * k) / 102),
  ]) {
    truck.animate(t, press)
    truck.root.updateMatrixWorld()
    const positions = plan(t, press)
    near(-rack.rotation.y, angle(t, press))
    for (const [x, z] of corners) {
      v.set(x, 0.9, -z).applyMatrix4(rack.matrixWorld)
      assert(positions.some(([u, w]) => Math.abs(u - v.x) < 1e-12 && Math.abs(w + v.z) < 1e-12))
    }
    const wheel = path.at(t - START)
    for (const m of wheels) {
      near(m.rotation.x, wheel.rotation)
      near(m.matrixWorld.elements[13], wheel.height)
      let min = Infinity
      for (let i = 0; i < p.count; i++)
        min = Math.min(min, v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld).y)
      near(min, 0)
    }
    checked++
  }
}
console.log(links, 'state links, 72 scheduled presses and', checked, 'rendered cart poses')
