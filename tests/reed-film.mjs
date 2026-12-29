import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { angle } from '../skills/realism-lab/scripts/optics.mjs'
import { LOOP } from '../web/reed/track.mjs'
import { take, cuts, fps, joins, point, frames } from '../studies/reed/film/timeline.mjs'
import { edits, events, sheet } from '../studies/reed/film/cue-sheet.mjs'
import { schedule } from '../skills/realism-lab/scripts/aperture.mjs'

const maxAbs = (v) => Math.max(...v.map(Math.abs))
const gap = (a, b) => maxAbs(a.map((v, i) => v - b[i]))
const at = (frame) => {
  const i = Math.min(frames - 1, Math.floor(frame))
  return point(take(i), i, frame - i - 0.5)
}
const vector = ({ time, origin, target, focal, stop, degrees, center = 0, water = 0 }) => [
  time,
  ...origin,
  ...target,
  focal,
  stop,
  degrees,
  center,
  water,
]
assert.equal(fps, 60)
assert.equal(frames, 24 * fps)
assert.equal(edits.length, 6)
assert.equal(joins.length, 3)
assert.equal(cuts.length, 9)
for (const k of [-1, frames, NaN, 3.5]) assert.throws(() => take(k))
assert.throws(() => point(cuts[0], 0, -0.501))
assert.throws(() => point(cuts[0], 179, 0.501))

// Assess both sides of each bridge. The same discontinuity can show up
// as a framing step, a jump in focal length or an uneven playback rate.
const cam = new PerspectiveCamera(5, 16 / 9, 127, 17500)
function aim(a, b) {
  cam.fov = angle(24, b.focal)
  cam.position.set(...b.origin)
  cam.lookAt(...b.target)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld()
  const p = new Vector3(...a.target).project(cam)
  return Math.hypot(p.x * 960, p.y * 540)
}
for (const c of joins) {
  const j = cuts.findIndex((s) => s.name === c.name)
  const prev = cuts[j - 1],
    next = cuts[j],
    k = next.start
  const report = []
  for (const connected of [false, true]) {
    const a = point(prev, k - 1, 0.5, connected),
      b = point(next, k, -0.5, connected)
    report.push([
      aim(a, b),
      Math.abs(a.focal - b.focal),
      new Vector3(...a.origin).distanceTo(new Vector3(...b.origin)),
    ])
    if (connected) assert(gap(vector(a), vector(b)) < 1e-7)
  }
  console.log(
    c.name,
    'aim px / lens and origin mm',
    ...report.map((r) => r.map((v) => v.toFixed(2)).join('/')),
  )
  assert(report[0][0] > 14)
  assert(maxAbs(report[1]) < 1e-7)
  for (const t of [c.start, k, c.end]) {
    const h = 0.0001
    const x = vector(at(t - h)),
      y = vector(at(t)),
      z = vector(at(t + h))
    const err = y.map((v, j) => (2 * v - x[j] - z[j]) / h)
    assert(maxAbs(err) < 0.0006, [c.name, t, maxAbs(err)].join(' '))
  }
}
const open = vector(at(0)),
  end = vector(at(frames))
end[0] -= LOOP
assert(gap(open, end) < 1e-10)
assert(Math.abs(at(0.001).time - at(0).time - (at(frames).time - at(frames - 0.001).time)) < 1e-8)
const series = schedule(384, 48)
let last = -1
for (let i = 0; i < frames; i++) {
  const s = take(i),
    center = point(s, i)
  for (const { fraction } of series) {
    const a = point(s, i, (fraction * center.degrees) / 360)
    assert(vector(a).every(Number.isFinite))
    assert(a.focal >= 160 && a.focal < 480 && a.stop > 4.8 && a.degrees < 180 && a.degrees > 95)
    assert(a.time > last)
    if (a.water) assert(a.anchor.every(Number.isFinite) && a.water > 0 && a.water <= 1)
    last = a.time
  }
}
const rows = sheet().events
assert.equal(events.length, 756)
assert.equal(rows.length, 561)
assert.equal(rows.filter((e) => e.radius >= 0.81).length, 166)
assert(rows.every((e) => Math.abs(e.time * 48000 - e.sample) <= 0.5))
assert.deepEqual(
  rows.filter((r) => ['entry', 'exit', 'perch'].includes(r.id)).map((r) => r.sample),
  [481222, 568662, 1021383],
)
console.log(
  frames,
  'frames,',
  frames * series.length,
  'poses,',
  frames * 384,
  'sample slots,',
  rows.length,
  'events',
)
