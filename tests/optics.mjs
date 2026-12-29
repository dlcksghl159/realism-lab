import assert from 'node:assert/strict'
import { gate, angle, focalLength, radius, padded } from '../skills/realism-lab/scripts/optics.mjs'
import { controls } from '../web/reed/camera.mjs'
import { PerspectiveCamera } from 'three'

const close = (a, b) => assert(Math.abs(a - b) < 1e-7, [a, b])
let count = 0
for (const [w, h] of [
  [1920, 1080],
  [844, 390],
  [1278, 718],
  [1171, 541],
  [310, 315],
  [1366, 768],
  [3840, 2160],
  [1, 1],
]) {
  for (const mm of [53, 87, 105, 160, 235, 319, 399]) {
    const camera = new PerspectiveCamera()
    const c = controls()
    for (const [x, y] of [
      [w, h],
      [h, w],
    ]) {
      c.set(0, mm, x / y)
      camera.aspect = x / y
      const p = c.apply(camera, 0)
      const g = gate(x, y)
      close(g.x / g.y, x / y)
      close(g.pixelsPerUnit, Math.min(w, h) / 24)
      close(p.fov, angle(g.y, mm))
      close(focalLength(g.y, p.fov), mm)
      close(focalLength(g.x, angle(g.x, mm)), mm)
      for (const focus of [mm * 1.1, 1024, 1900, 67000]) {
        for (const depth of [25, focus / 2, focus, focus * 2, 1e8]) {
          const image = (d) => 1 / (1 / mm - 1 / d)
          const expected = (mm / 12.6) * (image(focus) / image(depth) - 1) * g.pixelsPerUnit
          close(radius(mm, 6.3, focus, depth, g.pixelsPerUnit), expected)
          count++
        }
      }
      for (const level of [0, 1, 2, 3, 4, 5]) {
        for (const scale of [0.4, 0.5, 1])
          for (const margin of [0, 20, 80]) {
            const a = padded(x, y, scale, margin, level)
            const b = padded(y, x, scale, margin, level)
            assert.equal(a.width, b.height)
            assert.equal(a.height, b.width)
            for (const [size, ratio, d] of [
              [a.width, a.x, x],
              [a.height, a.y, y],
            ]) {
              close(size * ratio, d * scale)
              assert(
                size >= (d + 2 * margin) * scale && size < (d + 2 * margin) * scale + 2 ** (level + 1),
              )
              for (let i = 0; i <= level; i++) assert.equal((size / 2 ** i) % 2, 0)
              for (const u of [-0.45, -0.3, 0, 0.22, 0.477])
                close((0.5 + u * ratio) * size - size / 2, u * d * scale)
            }
          }
      }
    }
  }
}
assert.equal(gate(800, 900, 36, 'horizontal').x, 36)
assert.equal(gate(800, 900, 24, 'vertical').y, 24)
for (const bad of [
  () => angle(24, 0),
  () => focalLength(24, 180),
  () => radius(24, 4, 24, 13, 1),
  () => gate(0, 1),
  () => gate(24, 36, 10, 'bad'),
  () => gate(24, 1.5),
  () => padded(44, 23, 0),
  () => padded(44, 23, 0.5, -1),
  () => padded(44, 23, 0.5, 0, 21),
])
  assert.throws(bad, RangeError)
console.log(count, 'thin-lens cases, camera projection, padding, mip phases and overflow checks')
