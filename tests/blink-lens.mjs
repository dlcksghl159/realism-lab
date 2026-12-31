import assert from 'node:assert/strict'
import {
  pointFrom,
  centered,
  cropAt,
  scanFrame,
  difference,
  sampleAt,
  color,
  example,
  readFields,
  address,
  methods,
} from '../web/blink/lens.mjs'
const tags = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'fr', 'de', 'es', 'pt-BR']
let positions = 0,
  urls = 0
for (const w of [96, 288]) {
  for (let y = 0; y < w; y++)
    for (let x = 0; x < w; x++) {
      const p = { x, y }
      assert.deepEqual(pointFrom((x + 0.5) / w, (y + 0.5) / w, w), p)
      const crop = cropAt(p, w)
      assert.equal(crop.width, (23 * w) / 96)
      assert.equal(crop.height, (11 * w) / 96)
      assert.equal(crop.x, Math.max(0, Math.min(w - crop.width, x - (crop.width - 1) / 2)))
      assert.equal(crop.y, Math.max(0, Math.min(w - crop.height, y - (crop.height - 1) / 2)))
      if (w === 96) assert.deepEqual(centered(centered(p, 96, 288), 288, 96), p)
      else assert.deepEqual(centered(p, 288, 96), { x: Math.floor(x / 3), y: Math.floor(y / 3) })
      positions++
    }
  for (const art of ['paint', 'round'])
    for (const sign of [1, -1])
      for (const mode of methods)
        for (const aim of ['L', 'R'])
          for (let pose = 0; pose <= 12; pose++)
            for (const lang of tags) {
              const view = { art, sign, mode, aim, pose, size: w }
              for (const point of [{ x: 0, y: w - 1 }, null]) {
                const s = { lang, view, native: pose % 2 === 1, reference: pose % 3 === 1, point }
                assert.deepEqual(readFields(address(s), tags), s)
                urls++
              }
            }
}
assert.equal(readFields('#ko', tags).view.size, 288)
assert.deepEqual(pointFrom(1, -0.25, 96), { x: 95, y: 0 })
const s = { view: example(0).view, lang: 'fr', point: null, reference: true, native: false }
assert.deepEqual(readFields('#fr/paint/-1/2/G1/R/96/81/96/0/1', tags), s)
assert.deepEqual(readFields('#fr/paint/-1/2/G1/R/96/-/-/0/1', tags), s)
assert.equal(readFields('#__proto__', tags).lang, 'en')
const shot = (data) => ({ width: 3, height: 1, data: new Uint8ClampedArray(data) })
const base = shot([0, 0, 0, 255, 115, 50, 102, 255, 90, 240, 99, 255])
const other = shot([0, 0, 0, 255, 34, 50, 110, 255, 90, 159, 101, 255])
const diag = scanFrame(base, other)
assert.deepEqual(diag, { total: 2, peak: 81, choice: { x: 1, y: 0 } })
const a = sampleAt(base, diag.choice),
  b = sampleAt(other, diag.choice)
assert.equal(color(a), '#733266')
assert.equal(difference(a, b), 81)
assert.equal(color([0, 9, 255]), '#0009FF')
assert.deepEqual(scanFrame(base, base), { total: 0, peak: 0, choice: null })
assert.throws(() => scanFrame(base, { width: 1, height: 1 }), RangeError)
console.log(
  positions,
  'source pixel and crop positions,',
  urls,
  'view links, selection and scan checks',
)
