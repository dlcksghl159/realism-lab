import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { initial, edit, check, grade, report, propose, clone } from '../web/hud/measure.mjs'

const data = JSON.parse(
  await readFile(new URL('../studies/hud/sample.json', import.meta.url), 'utf8'),
)
data.margin = 6
assert.deepEqual(
  data.poses.map((_, i) => data.layouts.map((_, j) => check(data, i, j).gap.toFixed(2))),
  [
    ['-11.41', '10.65'],
    ['-4.88', '51.21'],
  ],
)
assert.deepEqual(propose(data, 1), data.layouts[1])
const copy = clone(data)
copy.layouts[1] = propose(copy, 0)
for (const i of [0, 1]) assert.equal(grade(check(copy, i, 1)), 'clear')
const env = initial(120, 120, 1)
env.poses[0] = { x: 20, y: 20, radius: 5 }
env.layouts[0] = { x: 23, y: 24, width: 40, height: 20 }
env.margin = 1
assert.equal(grade(check(env, 0, 0)), 'touching')
edit(env, 'layouts', 0, 'x', 24)
assert.equal(grade(check(env, 0, 0)), 'near')
edit(env, 'poses', 0, 'x', -1)
assert.equal(grade(check(env, 0, 0)), 'cropped')
edit(env, 'poses', 0, 'x', NaN)
assert.equal(env.poses[0].x, 0)
edit(env, 'layouts', 0, 'width', 150)
edit(env, 'layouts', 0, 'height', 150)
assert.equal(propose(env, 0), null)
let seed = 68,
  pass = 0,
  reject = 0
const random = (n) => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * n
for (let i = 0; i < 5000; i++) {
  const w = 120 + Math.floor(random(1780)),
    h = 110 + Math.floor(random(1010))
  const s = initial(w, h, 1 + Math.floor(random(8)))
  edit(s, 'layouts', 0, 'width', random(w + 80))
  edit(s, 'layouts', 0, 'height', random(h + 30))
  edit(s, 'layouts', 0, 'x', random(w) - 6)
  edit(s, 'layouts', 0, 'y', random(h) - 6)
  edit(s, 'margin', 0, 'margin', random(55))
  for (const p of s.poses) {
    p.x = random(w)
    p.y = random(h)
    p.radius = random(Math.min(w, h) / 7)
    p.filename = 'omit'
  }
  assert.ok(!JSON.stringify(report(s, false)).includes('omit'))
  const old = clone(s)
  const candidate = propose(s, 0)
  assert.deepEqual(s, old)
  if (!candidate) {
    reject++
    continue
  }
  const { x, y, width, height } = candidate
  assert.ok(x >= 0 && y >= 0 && x + width <= w + 1e-7 && y + height <= h + 1e-7)
  assert.equal(width, s.layouts[0].width)
  assert.equal(height, s.layouts[0].height)
  s.layouts[1] = candidate
  for (let j = 0; j < s.poses.length; j++) assert.ok(check(s, j, 1).gap > s.margin)
  pass++
}
assert.ok(pass > 1000 && reject > 500)
console.log(pass, 'valid placements and', reject, 'no suggestion across 5,000 multi-frame examples')
