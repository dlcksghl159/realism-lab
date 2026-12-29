import assert from 'node:assert/strict'
import { luminance, ratio } from '../../web/frame/pair.mjs'

const sides = []
for (const sign of [-1, 1]) {
  for (let x = -4; x <= 4; x++) sides.push([x, sign === 1 ? 2 : -3, 0, sign])
  for (let y = -3; y <= 2; y++) sides.push([sign * 4, y, sign, 0])
}
assert.equal(sides.length, 30)
const offset = (x, y) => x + 8 + 17 * (y + 7)
function measure(sample, totals) {
  const { data, x: cx, y: cy } = sample
  const light = []
  for (let k = 0; k < data.length; k += 4) {
    assert.equal(data[k + 3], 255)
    light.push(luminance(data[k], data[k + 1], data[k + 2]))
  }
  const pixel = (x, y) => {
    assert.ok(x >= -8 && x <= 8 && y >= -7 && y <= 6)
    return light[offset(x, y)]
  }
  const block = (x, y) => (pixel(x, y) + pixel(x + 1, y) + pixel(x, y + 1) + pixel(x + 1, y + 1)) / 4
  for (const [x, y, i, j] of sides) {
    if (ratio(pixel(x, y), pixel(x + i, y + j)) < 3) totals.native++
    for (let phase = 0; phase < 4; phase++) {
      const u = x - ((cx + x + (phase & 1)) & 1),
        v = y - ((cy + y + (phase >> 1)) & 1)
      if (ratio(block(u, v), block(u + 2 * i, v + 2 * j)) < 3) totals.half[phase]++
    }
  }
}
function checkBand(a, b, p) {
  const rgb = (s, x, y) => s.data.slice(offset(x, y) * 4, offset(x, y) * 4 + 3)
  for (let y = -7; y < 7; y++)
    for (let x = -8; x <= 8; x++) {
      const d = Math.max(Math.abs(x) - 4, y - 2, -3 - y)
      if (d === p) assert.deepEqual(rgb(b, x, y), [26, 23, 50])
      else assert.deepEqual(rgb(a, x, y), rgb(b, x, y))
    }
}
export function compare(variants) {
  const strokes = variants.map((_v, p) => ({ p, native: 0, half: [0, 0, 0, 0] }))
  const frames = variants[0].length
  const envelopes = [0, 0, 0]
  for (const v of variants) assert.equal(v.length, frames)
  for (let i = 0; i < frames; i++) {
    const { data, ...key } = variants[0][i]
    envelopes[key.goal]++
    for (let p = 0; p < 3; p++) {
      const { data, ...point } = variants[p][i]
      assert.deepEqual(point, key)
      if (p > 0) checkBand(variants[p - 1][i], variants[p][i], p)
      measure(variants[p][i], strokes[p])
    }
  }
  assert.ok(envelopes.every((x) => x > 0))
  return { frames, envelopes, perPhase: frames * sides.length, strokes }
}
