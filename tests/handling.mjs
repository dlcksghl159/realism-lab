import { strict as assert } from 'node:assert'
import { castBoom, followBoom, gate, resolveBoom } from '../skills/realism-lab/scripts/boom.mjs'
import { sweepDisk, slideDisk } from '../skills/realism-lab/scripts/motor.mjs'
import { TickQueue, JumpWindow } from '../skills/realism-lab/scripts/ticks.mjs'
import { fixtures } from '../studies/route/fixtures.mjs'
import { readReference, decide } from '../studies/route/cameras.mjs'
import { sweepReport, jumpReport } from '../studies/route/handling.mjs'

const close = (a, b, e = 1e-9) => assert(Math.abs(a - b) <= e, a + ' vs ' + b)
const box = (x, X, z, Z) => ({ min: [x, -1, z], max: [X, 1, Z] })
const wall = box(0, 0.1, -3, 3)
const second = box(-2, 1, 1, 1.12)
const touching = sweepDisk(-1, 0, 3, 0, 0.25, wall)
close(touching.time, 0.25)
close(touching.x, -1)
assert.equal(sweepDisk(-1, 0, -1, 0, 0.25, wall), null)
assert.equal(sweepDisk(-0.25, 0, 0, 2, 0.25, wall), null)
assert.equal(sweepDisk(-0.25, 0, -1, 0, 0.25, wall), null)
assert.equal(sweepDisk(-0.25, 0, 1, 0, 0.25, wall).time, 0)
assert.equal(sweepDisk(-2, -2, 1.78, 1.78, 0.25, box(0, 1, 0, 1)), null)
close(sweepDisk(-1, -1, 2, 2, 0.3, box(0, 1, 0, 1)).time, (1 - 0.3 / Math.SQRT2) * 0.5)
let motion = slideDisk(-1, 0, 2, 0.7, 0.25, [wall])
close(motion.z, 0.7)
assert(motion.x <= -0.25 && motion.hits.length === 1)
motion = slideDisk(-1, 0, 3, 2, 0.25, [wall, second])
close(motion.x, -0.25, 0.00002)
close(motion.z, 0.75, 0.00002)
assert.equal(motion.hits.length, 2)
motion = slideDisk(-1, 0, 3, 2, 0.25, [wall, second], { iterations: 1 })
assert(motion.exhausted && motion.x <= -0.25 && motion.z < 0.75)
motion = slideDisk(0.01, 0, -1, 0, 0.25, [wall])
assert(motion.x < -1.24 && !motion.blocked)
assert(slideDisk(0, 0, 0, 0, 0.5, [box(-3, -0.3, -1, 1), box(0.3, 3, -1, 1)]).blocked)
assert(!slideDisk(0, -2, 0, 5, 0.25, [box(-3, -0.3, -1, 1), box(0.3, 3, -1, 1)]).blocked)
assert.throws(() => slideDisk(NaN, 0, 0, 0, 1, []))
assert.throws(() => slideDisk(0, 0, 1, 2, -1, []))
assert.throws(() => slideDisk(0, 0, 1, 2, 0.2, [box(1, -1, 0, 1)]))
assert.throws(() => sweepDisk(0, 0, Infinity, 1, 0.2, wall))
const obstacles = [wall, second, box(-1.5, -1, -0.6, 0), box(0.76, 1.4, -2, 0.84)]
let random = 33171
const rnd = () => {
  random = (Math.imul(random, 1664525) + 1013904223) >>> 0
  return random / 4294967296
}
let blocked = 0
for (let i = 0; i < 30000; i++) {
  const r = 0.1 + 0.36 * rnd()
  const hit = slideDisk(6 * rnd() - 3, 6 * rnd() - 3, 12 * rnd() - 6, 12 * rnd() - 6, r, obstacles)
  if (hit.blocked) {
    blocked++
    continue
  }
  for (const { min: a, max: b } of obstacles) {
    const d = Math.hypot(
      Math.max(a[0] - hit.x, hit.x - b[0], 0),
      Math.max(a[2] - hit.z, hit.z - b[2], 0),
    )
    assert(d >= r - 1e-8, [i, r, d, JSON.stringify(hit)])
  }
}

const q = new TickQueue(120, 4)
const calls = []
const collect = (dt, list, n) => {
  close(dt, 1 / 120)
  calls.push([n, list])
}
q.queue(30, 'four')
q.queue(0, 'one')
q.queue(8, 'two')
q.queue(8, 'three')
assert.equal(q.advance(100, collect).backlog, 8)
assert.equal(q.queue(2, 'late'), 4)
assert.equal(q.late, 1)
assert.equal(q.advance(100, collect).backlog, 4)
assert.equal(q.advance(100, collect).backlog, 0)
assert.deepEqual(calls.slice(0, 5), [
  [0, ['one']],
  [1, ['two', 'three']],
  [2, []],
  [3, []],
  [4, ['four', 'late']],
])
assert.throws(() => q.advance(98, collect))
assert.throws(() => q.queue(NaN, 0))
assert.throws(() => new TickQueue(0))
const window = new JumpWindow()
let impulses = 0
for (let i = 0; i < 240; i++) {
  if (window.step(i, i < 3 || i >= 105, i === 0)) impulses++
}
assert.equal(impulses, 1)
assert.throws(() => window.step(239, true, true))
window.reset()
assert(window.step(0, true, true))
assert(!window.step(1, true, true))
assert(!window.step(2, false, false))
assert(!window.step(60, true, false))
const v = { anchor: [0, 0, 0], back: [0, 0, 1], vFov: Math.PI / 2, aspect: 1, length: 4, near: 0.2 }
const a = castBoom(v, [box(-0.2, 0.1, 2, 3)])
close(a.distance, 2)
assert.equal(a.hit, 0)
assert.deepEqual(castBoom(v, []).eye, [0, 0, 4])
close(castBoom(v, [box(0.15, 0.2, 2, 2.25)]).distance, 2.15)
close(castBoom(v, [box(-0.2, 0.1, 2, 3)], { skin: 0.03 }).distance, 1.97)
assert.equal(castBoom(v, [box(0.4, 0.8, 1, 2)]).hit, -1)
const lowWall = box(0.1, 0.4, -0.25, 0.1)
const stuck = castBoom(v, [lowWall])
assert(stuck.blocked && stuck.eye === null)
assert.equal(followBoom(null, stuck, 0.02), null)
const clear = resolveBoom(v, [lowWall], 0.03)
assert(!clear.blocked && clear.near < 0.1)
assert(resolveBoom(v, [box(-1, 1, -0.1, 0.65)], 0.03).blocked)
assert.throws(() => gate({ ...v, back: [0, 1, 0] }))
assert.throws(() => gate({ ...v, near: 0 }))
assert.throws(() => castBoom(v, [], { skin: -0.1 }))
assert.throws(() => resolveBoom(v, [], 0.5))
let state = { distance: 1, velocity: 0 }
close(followBoom(state, a, 0.12).distance, 1.5)
for (const hz of [20, 30, 60, 90, 120, 144]) {
  let s = state
  for (let i = 0; i < hz; i++) s = followBoom(s, a, 1 / hz)
  close(s.distance, followBoom(state, a, 1).distance)
  assert(s.distance <= a.distance)
  close(followBoom(s, { ...a, distance: 1.2 }, 0.001).distance, 1.2)
}
const ref = await readReference(),
  cases = Array.from(fixtures())
const report = decide(cases, ref)
assert.equal(report.chosen, 'pyramid')
assert.equal(report.overlaps, 25)
assert.equal(report.scores.ray.groups.all.unsafe, 3041)
assert.equal(report.scores.corners.groups.all.unsafe, 2066)
assert.equal(report.scores.pyramid.detected, 25)
assert.equal(report.scores.pyramid.extra, 0)
let recovered = 0
for (const p of cases)
  if (ref.overlap[p.id]) {
    const solution = resolveBoom(p, p.boxes, 0.02)
    if (!solution.blocked) recovered++
  }
const paths = sweepReport(),
  jumps = jumpReport()
for (const v of paths)
  assert(v.worstMetres < 1e-5 && v.diskMiss === 0 && v.diskExtra === 0 && v.excluded === 0)
for (const j of jumps) if (j.method === 'edge') assert.equal(j.lost + j.extra + j.mistimed, 0)
console.log(
  'Verified 30,000 slide stress cases (' +
    blocked +
    ' require recovery), 24,576 sweeps, 6,912 camera casts,' +
    recovered +
    ' recovered starts and 1,776 jump schedules.',
)

// The normaliser rejects axes at length <= 1e−12. An almost parallel edge
// must not sneak a 5e−13 cross product past the span filter.
for (const yaw of [0, 5e-13, -5e-13, 1.1e-12]) {
  const test = {
    anchor: [0, 1, 0],
    length: 4,
    back: [yaw, 0.14, 1],
    near: 0.15,
    vFov: 0.92,
    aspect: 1.8,
  }
  assert.equal(castBoom(test, []).distance, 4)
  const hit = castBoom(test, [{ min: [-0.9, 0, 2], max: [0.9, 5, 2.4] }])
  assert(Math.abs(hit.distance - 2 * Math.hypot(0.14, 1)) < 1e-8)
}
