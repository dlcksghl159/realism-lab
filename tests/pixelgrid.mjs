import assert from 'node:assert/strict'
import { pixelGrid, pixelFit, grids } from '../skills/realism-lab/scripts/pixelgrid.mjs'
import { advance, newRun, roofs, firstDraft, hz } from '../web/pixel/route.mjs'
for (const [mode, minimum, maximum] of [
  ['world', 428, 432],
  ['view', 428, 428],
  ['remainder', 428, 431],
  ['output', 430, 430],
]) {
  const x = Array.from({ length: 9 }, (_, i) => {
    const c = 53.25 + i / 8
    return pixelGrid(c, 4, mode).project(c + 107.375)
  })
  assert.deepEqual([Math.min(...x), Math.max(...x)], [minimum, maximum])
}
for (const [camera, expected] of [
  [53.375, [427, 426]],
  [53.5, [426, 426]],
]) {
  const above = ['output', 'remainder'].map((mode) => pixelGrid(camera, 4, mode).project(160))
  assert.deepEqual(above, expected)
}
let origins = 0
for (const mode of grids)
  for (let zoom = 1; zoom <= 6; zoom++)
    for (let n = -317; n < 317; n++) {
      const eye = n * 0.2375
      const map = pixelGrid(eye, zoom, mode)
      const tile = 3 + ((n + 317) % 57)
      const width = 327
      const { first, end } = map.tiles(width, tile)
      assert.ok(map.project(first * tile) <= 0)
      assert.ok(map.project(end * tile) >= width)
      for (let j = first; j < end; j++) {
        assert.equal(map.project(j * tile) + zoom * tile, map.project((j + 1) * tile))
        const offset = pixelGrid(eye - 7, zoom, mode)
        assert.equal(offset.project(j * tile - 7), map.project(j * tile))
      }
      origins++
    }
const fit = pixelFit(1281, 731, 320, 180)
assert.deepEqual([fit.scale, fit.left, fit.top], [4, 0, 5])
assert.deepEqual(fit.cell(0.5, 5), [0, 0])
assert.deepEqual(fit.cell(1279.5, 724.5), [319, 179])
assert.equal(fit.cell(1280, 724), null)
assert.equal(fit.cell(1, 725), null)
assert.equal(fit.cell(0.5, 4.5), null)
assert.equal(pixelFit(319, 730, 320, 180), null)
assert.throws(() => pixelGrid(0, 1.5))
assert.throws(() => pixelGrid(0, 1, 'bad'))
assert.throws(() => pixelGrid(0, 1).project(NaN))
assert.throws(() => pixelGrid(NaN, 1))
assert.throws(() => pixelGrid(1, 1).tiles(-1, 2))
assert.throws(() => fit.cell(Infinity, 0))

const full = { direction: 1, press: true, hold: true },
  coast = { ...full, press: false }
const timeToJump = (delay) => {
  const s = newRun()
  while (s.ground !== null) advance(s, coast)
  for (let k = 0; k < delay; k++) advance(s, coast)
  advance(s, full)
  return s.takeoff === s.tick
}
assert.equal(timeToJump(0), true)
assert.equal(timeToJump(8), true)
assert.equal(timeToJump(9), false)
function testBuffer(ticks) {
  const s = newRun()
  const y = roofs[0].y
  s.ground = null
  s.vy = 308
  s.y = y - (ticks - 0.5) * (308 / hz)
  advance(s, { ...full, direction: 0 })
  while (s.ground === null) advance(s, { direction: 0, press: false, hold: true })
  assert.equal(s.tick, ticks)
  advance(s, coast)
  return s.takeoff === s.tick
}
assert.ok(testBuffer(1) && testBuffer(11))
assert.ok(!testBuffer(12))
const s = newRun()
while (!s.arrived && s.tick < hz * 30) advance(s, firstDraft(s))
assert.equal(s.tick, 2231)
assert.ok(s.arrived && s.attempts === 0)
const finished = structuredClone(s)
advance(s, full)
assert.deepEqual(s, finished)
console.log(origins, 'tile ranges, negative edges, conditional jump windows and a complete route')
