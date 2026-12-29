/** Compare the actual page transforms with small direct 2D kernels. */
import assert from 'node:assert/strict'
import { encode, luminance, point, ratio, valueView, soften, reduce } from '../web/frame/pair.mjs'
import { compare } from '../studies/frame/edges.mjs'
import { readFile } from 'node:fs/promises'
const before = await readFile(new URL('../skills/realism-lab/scripts/frame.html', import.meta.url))
assert.ok(before.equals(await readFile(new URL('../docs/frame/index.html', import.meta.url))))
assert.ok(before.includes("connect-src 'none'"))

class BufferImage {
  constructor(width, height) {
    this.width = width
    this.height = height
    this.data = new Uint8ClampedArray(width * height * 4)
  }
}
globalThis.ImageData = BufferImage
const linear = (c) => (c <= 10 ? c / 3294.6 : ((c + 14.025) / 269.025) ** 2.4)
const clip = (x, n) => Math.min(n - 1, Math.max(0, x))
function collect(m, w, h, ij) {
  const back = new Float64Array(w * h * 3)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const coords = ij(x, y)
      for (const [u, v] of coords)
        for (let a = 0; a < 3; a++)
          back[(x + w * y) * 3 + a] +=
            m.data[(clip(u, m.w) + m.w * clip(v, m.h)) * 3 + a] / coords.length
    }
  return { data: back, w, h }
}
const expected = (c) => Math.round(255 * (c < 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055))
let samples = 0,
  max = 0
function check(a, ref, tolerance = 0) {
  assert.equal(a.width, ref.w)
  assert.equal(a.height, ref.h)
  for (let i = 0; i < a.width * a.height; i++) {
    for (let c = 0; c < 3; c++) {
      const d = Math.abs(a.data[4 * i + c] - expected(ref.data[3 * i + c]))
      assert.ok(d <= tolerance)
      max = Math.max(max, d)
      samples++
    }
    assert.equal(a.data[4 * i + 3], 255)
  }
}
for (let i = 0; i < 256; i++) {
  assert.equal(encode(linear(i)), i)
  assert.ok(Math.abs(luminance(i, i, i) - linear(i)) < 1e-12)
}
assert.equal(ratio(0, 1), 21)
assert.equal(ratio(0.2, 0.2), 1)
assert.ok(ratio(0, 0.17495) < 4.5)
assert.equal(ratio(0, 0.175).toFixed(2), '4.50')
let seed = 31
for (let [w, h] of [
  [1, 1],
  [1, 16],
  [3, 5],
  [23, 8],
  [132, 133],
  [201, 167],
]) {
  let img = new BufferImage(w, h)
  let ref = { w, h, data: new Float64Array(w * h * 3) }
  for (let k = 0; k < w * h; k++) {
    for (let c = 0; c < 3; c++) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      const v = (img.data[k * 4 + c] = seed >>> 24)
      ref.data[3 * k + c] = linear(v)
    }
    img.data[k * 4 + 3] = 255
  }
  for (let p = 0; p < 4; p++) {
    const dx = p % 2,
      dy = Math.floor(p / 2)
    const refHalf = collect(ref, Math.ceil((w + dx) / 2), Math.ceil((h + dy) / 2), (x, y) =>
      [
        [0, 0],
        [1, 0],
        [0, 1],
        [1, 1],
      ].map(([i, j]) => [x * 2 - dx + i, y * 2 - dy + j]),
    )
    check(reduce(img, p), refHalf, 0)
  }
  assert.throws(() => point(img, w, 0), RangeError)
  assert.throws(() => point(img, 0, -1), RangeError)
  assert.throws(() => point(img, 0, 0.6), RangeError)
  const r = Math.max(1, Math.round(Math.min(w, h) / 88))
  const soft = structuredClone(img)
  assert.equal(soften(soft), r)
  let src = ref
  for (let z = 0; z < 2; z++)
    src = collect(src, w, h, (x, y) => {
      const offsets = []
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) offsets.push([x + dx, y + dy])
      return offsets
    })
  check(soft, src, 1)
  const gray = structuredClone(img),
    tone = structuredClone(img)
  valueView(gray)
  valueView(tone, 4)
  for (let i = 0; i < w * h; i++) {
    const L = ref.data[i * 3] * 0.2126 + ref.data[i * 3 + 1] * 0.7152 + ref.data[i * 3 + 2] * 0.0722
    assert.ok(Math.abs(point(img, i % w, Math.floor(i / w)).luminance - L) < 1e-12)
    assert.equal(gray.data[4 * i], expected(L))
    assert.equal(tone.data[4 * i], 85 * Math.round(expected(L) / 85))
  }
}
console.log(samples, 'channel comparisons, peak error', max, 'code levels')
const rows = JSON.parse(
  await readFile(new URL('../studies/frame/results.json', import.meta.url)),
).results
const sum = (f) => rows.reduce((t, r) => t + f(r), 0)
assert.deepEqual(
  rows.map((r) => r.width),
  [224, 320, 428],
)
assert.equal(
  sum((r) => r.frames),
  411,
)
assert.equal(
  sum((r) => r.perPhase),
  12330,
)
assert.deepEqual(
  [0, 1, 2].map((i) => [
    sum((r) => r.strokes[i].native),
    sum((r) => r.strokes[i].half.reduce((a, b) => a + b)),
  ]),
  [
    [11465, 48349],
    [0, 33011],
    [0, 22870],
  ],
)
for (const row of rows) {
  assert.equal(row.perPhase, 30 * row.frames)
  assert.equal(
    row.envelopes.reduce((a, b) => a + b),
    row.frames,
  )
}
assert.throws(() => compare([[], [], []]), assert.AssertionError)
console.log('Checked all aggregate counts and both distributions of Frame Check')
