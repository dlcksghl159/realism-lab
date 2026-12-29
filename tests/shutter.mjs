import assert from 'node:assert/strict'
import { patch } from '../skills/realism-lab/scripts/shutter.mjs'

let seed = 5767
function unit() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return seed / 4294967296
}
let count = 0
for (const [width, height] of [
  [1, 1],
  [3, 7],
  [18, 12],
  [73, 39],
]) {
  for (const stride of [4 * width, 4 * width + 7]) {
    const bytes = new Uint8Array(stride * height)
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(unit() * 256)
    const plane = []
    for (let j = 0; j < height; j++)
      for (let i = 0; i < width; i++) {
        const k = j * stride + i * 4
        const id = (bytes[k] %= 5)
        plane.push({ u: i + 0.5, v: j + 0.5, id, brightness: 1 - bytes[k + 1] / 255 })
      }
    const reverse = new Uint8ClampedArray(bytes.length)
    for (let j = 0; j < height; j++)
      reverse.set(bytes.subarray(stride * j, stride * (j + 1)), (height - 1 - j) * stride)
    for (let n = 0; n < 420; n++) {
      const [x, y, r] =
        n === 0
          ? [0.5, 0.5, 1]
          : n === 1
            ? [width, height, 0.01]
            : n === 2
              ? [0, 0, 10]
              : n === 3
                ? [0.5, 0.5, 300]
                : n === 4
                  ? [0.2, 0.32, 0.001]
                  : [unit() * (width + 1) - 0.5, unit() * (height + 1) - 0.5, 0.02 + unit() * 9]
      const id = 1 + (n % 4)
      const inside = x >= 0 && y >= 0 && x < width && y < height
      const visible = inside ? plane.filter((p) => Math.hypot(p.u - x, p.v - y) <= r) : []
      const hits = visible.filter((p) => p.id === id)
      const sum = hits.reduce((t, p) => t + p.brightness, 0)
      for (const bottomUp of [true, false]) {
        const map = { frame: n, width, height, stride, bottomUp, bytes: bottomUp ? reverse : bytes }
        assert.equal(patch(map, n + 1, x, y, r, id), null)
        const got = patch(map, n, x, y, r, id)
        assert.equal(got.inside, inside)
        assert.equal(got.cells, visible.length)
        assert.equal(got.pixels, hits.length)
        assert(Math.abs(got.clear - sum / (hits.length || 1)) < 1e-12)
        assert(Math.abs(got.fraction - sum / (visible.length || 1)) < 1e-12)
        count++
      }
    }
  }
}
const map = { width: 2, height: 3, bytes: new Uint8Array(24), frame: 9 }
for (const props of [
  { bytes: [] },
  { height: 0 },
  { width: 3 },
  { stride: 7 },
  { bottomUp: 1 },
  { frame: Infinity },
]) {
  assert.throws(() => patch({ ...map, ...props }, 9, 1, 1, 1, 1), RangeError)
}
for (const args of [
  [1, 1, 1, 0],
  [1, 1, 1, 256],
  [1, 1, 0, 2],
  [NaN, 2, 1, 1],
]) {
  assert.throws(() => patch(map, 9, ...args), RangeError)
}
console.log(
  count,
  'feature patches and stale IDs, padded RGBA rows, clipped disks, transmission and invalid arguments',
)
