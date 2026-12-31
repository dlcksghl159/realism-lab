/**
 * Compare the reading on the desk with spatial integrals of the drawn field.
 * The window spans a full 128 m, so the cross terms vanish at every time.
 */
import assert from 'node:assert/strict'
import {
  address,
  route,
  pose,
  speed,
  cue,
  advance,
  total,
  anchor,
  surface,
  encounter,
} from '../web/current/entry.mjs'
const tags = ['ko', 'en', 'pt-BR', 'zh-Hant']
const from = (h) => route(h, tags)
const eq = (a, b, tol = 1e-10) => assert.ok(Math.abs(a - b) < tol, a + ' vs ' + b)
const init = from('#ko')
assert.equal(address(init), '#ko/sea/ride/70/R/0/1/360')
assert.deepEqual(from('#bad/thing/r/4.5/q/7/nope/-4'), from('#en'))
assert.equal(from('#en/cross').short, -1)
assert.equal(speed(from('#en/still')), 0)
assert.equal(from('#ko/cut').cut, true)
assert.equal(from('#ko/sea/ride/00/R/12/0/721').tick, 360)
assert.equal(from('#ko/sea/ride/91/R/12/0/720').tenths, 70)
assert.deepEqual(from('#pt-BR/cut/still/1/L/12/0/0'), {
  tag: 'pt-BR',
  cut: true,
  moving: false,
  tenths: 1,
  short: -1,
  blur: 12,
  detail: false,
  tick: 0,
})
let paths = 0
for (const tag of tags)
  for (const cut of [false, true])
    for (const moving of [false, true])
      for (const detail of [false, true])
        for (const short of [1, -1])
          for (const blur of [0, 2, 12])
            for (let tenths = 1; tenths <= 90; tenths++) {
              const tick = paths++ % 721
              const s = { tag, cut, moving, detail, short, blur, tenths, tick }
              assert.deepEqual(from(address(s)), s)
              const shot = pose(s)
              assert.equal(shot.speed, moving ? tenths / 10 : 0)
              eq(shot.cameraX, ((tick - anchor) / 60) * shot.speed)
            }
assert.equal(total, 720)
assert.equal(anchor, 360)
for (let b = 0; b <= 720; b++) {
  for (const n of [-2, 0, 99.9, 719, 720, 900]) {
    const p = b + Math.max(0, Math.round(n))
    assert.deepEqual(advance('single', b, n), { tick: Math.min(p, 720), done: p >= 720 })
  }
}
for (let n = 0; n <= 480; n++) {
  const a = advance('pair', 123, n)
  assert.equal(a.moving, n >= 240)
  assert.equal(a.done, n === 480)
  assert.equal(a.tick, n < 240 ? 240 + n : n)
  if (n === 120 || n === 360) eq(pose({ ...init, ...a }).cameraX, 0)
}
assert.deepEqual(advance('pair', 999, 5000), { tick: 480, moving: true, done: true })
function integrated(s, blur) {
  const o = { ...pose(s), blur }
  let sum = 0
  const samples = 128
  const h = (x, t) => surface(o.cameraX + x + t * o.speed, { ...o, time: o.time + t }).height
  const d = 0.0001
  for (let i = 0; i < samples; i++) {
    const x = i + 0.35
    const dx = (h(x + d, 0) - h(x - d, 0)) / (2 * d)
    const dt = (h(x, d) - h(x, -d)) / (2 * d)
    sum -= (dx * dt) / samples
  }
  return sum
}
let checks = 0
for (const blur of [2, 12]) {
  const rest = integrated({ ...init, moving: false }, blur)
  assert.ok(rest > 0)
  for (const short of [-1, 1])
    for (const tick of [0, 113, 360, 537, 720])
      for (let i = 0; i <= 90; i++) {
        const s = { ...init, short, moving: i > 0, tenths: i || 70, tick }
        const r = cue(s, blur, encounter)
        const score = integrated(s, blur) / rest
        eq(score, r.score, 2e-7)
        assert.equal(r.heading, Math.abs(score) < 0.1 ? 0 : Math.sign(score))
        if (blur === 12) assert.equal(r.heading, 1)
        if (short === -1 && blur === 2) assert.equal(r.heading, -1)
        checks++
      }
}
eq(cue(init, 2, encounter).zero, 5.94, 0.005)
eq(cue(init, 2, encounter).score, -0.17875, 0.00001)
eq(cue(init, 12, encounter).score, 0.50484, 0.00001)
assert.deepEqual(
  [50, 60, 70].map((tenths) => cue({ ...init, tenths }, 2, encounter).heading),
  [1, 0, -1],
)
console.log(paths, 'link round trips,', checks, 'comparisons with the two-component height field')
