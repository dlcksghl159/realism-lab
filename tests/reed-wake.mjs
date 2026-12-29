import assert from 'node:assert/strict'
import { kingfisher } from '../web/reed/actor.mjs'
import { bead } from '../web/reed/beads.mjs'
import { RELEASE, WATER } from '../web/reed/track.mjs'
import { wake, flightTime, trace, tracers } from '../web/reed/spray.mjs'
import { mist } from '../web/reed/rim.mjs'
import { V } from '../web/reed/form.mjs'
const bird = kingfisher(undefined, 1, false, true)
const art = wake({}, null, null, null, 'fine', bird)
const { drops, parts, visible, pins } = art
const p = V(),
  velocity = V()
const small = mist(flightTime),
  large = tracers()
assert.equal(small.length, 920)
assert.equal(large.length, 723)
assert.equal(pins.length, 321)
for (const s of [...small, ...large]) {
  assert(s.size > 0 && s.life > 0 && s.time >= 0.175)
  const y = trace(s, s.life, p).y
  assert(Math.abs(y - WATER) < 1e-7)
}
function step(t) {
  const time = RELEASE + t
  bird.step(time)
  art.update(time)
  for (const [i, v] of visible.entries()) {
    const proxy = parts[visible.length + i]
    assert.equal(proxy.geometry, v.geometry)
    assert.equal(proxy.visible, v.visible)
    assert.equal(proxy.material.vertexShader, v.material.vertexShader)
    assert.equal(proxy.layers.mask, v.layers.mask)
    assert(proxy.renderOrder < v.renderOrder && proxy.material.depthWrite && !proxy.material.colorWrite)
    if (v === drops) {
      assert.equal(v.instanceMatrix, proxy.instanceMatrix)
      assert.equal(proxy.count, v.count)
      assert(v.count <= v.instanceMatrix.count)
    } else if (v.visible) {
      const { position, normal } = v.geometry.attributes
      const n = v.geometry.parameters.widthSegments
      for (const b of [position, normal]) {
        for (let j = 0; j < b.count; j += n + 1) {
          for (let c = 0; c < 3; c++) assert.equal(b.array[3 * j + c], b.array[3 * (j + n) + c])
        }
      }
    }
  }
  return drops.count
}
let max = 0,
  last = 0,
  first = Infinity,
  peak = 0
for (let i = 0; i <= 820; i++) {
  const t = i / 1000
  const n = step(t)
  if (n > max) {
    max = n
    peak = t
  }
  if (visible.some((v) => v.visible)) {
    first = Math.min(t, first)
    last = t
  }
  if (i === 300 || i === 301 || i === 749 || i === 750) {
    for (const pin of pins) {
      const size = bead(pin, t, p, velocity)
      if (i <= 301) assert(p.y + size < WATER)
      else assert(size < 0.012)
    }
  }
}
assert(max > 1000 && first > 0.175 && last === 0.77)
function snapshot(t) {
  step(t)
  return visible.map((s) =>
    !s.visible
      ? null
      : s === drops
        ? s.instanceMatrix.array.slice(0, 16 * s.count)
        : s.geometry.attributes.position.array.slice(),
  )
}
const times = [0.307, 0.19, 0.434, 0.517, 0.203, 0.373, 0.635, 0.53, 0.766, 0.244, 0.402, 0.776, 0.376]
const compare = new Map(times.map((t) => [t, snapshot(t)]))
for (const t of times.reverse()) {
  const image = snapshot(t)
  for (const a of image) if (a) assert(a.every(Number.isFinite))
  assert.deepEqual(image, compare.get(t))
}
for (const t of [-1, 0, 0.174, 0.78, 1, 2, 3]) {
  assert.equal(step(t), 0)
  assert(parts.every((p) => !p.visible))
}
console.log({ first, last, max, peak, replayed: times.length })
