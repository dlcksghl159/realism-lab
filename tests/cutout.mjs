import assert from 'node:assert/strict'
import { cutoutMips, coverage } from '../skills/realism-lab/scripts/cutout.mjs'
import { sprig, sprigMips } from '../web/line/sprig.mjs'

const sample = Uint8Array.of(0, 128, 255)
assert.equal(coverage(sample, 3, 1, { sub: 1 }), 2 / 3)
assert.equal(coverage(sample, 3, 1, { sub: 1, cut: 129 }), 1 / 3)
assert.equal(coverage(Uint8Array.of(255, 0), 2, 1), 0.5)
assert.deepEqual([...cutoutMips(Uint8Array.of(0, 0, 255, 0, 255), 5, 1)[1].raw], [51, 153])
for (const opts of [{ cut: 0 }, { cut: 255 }, { cut: 1.1 }, { sub: 0 }, { sub: 18 }, { sub: 0.5 }]) {
  assert.throws(() => cutoutMips(sample, 3, 1, opts), RangeError)
}
for (const w of [0, 3.1, 1, NaN, Infinity, -3]) assert.throws(() => cutoutMips(sample, w, 1), RangeError)
for (const data of [[1, 2, 3], null, new Float32Array(3)])
  assert.throws(() => coverage(data, 3, 1), RangeError)
for (const col of [0, 126, 128, 255]) {
  const levels = cutoutMips(new Uint8Array(29 * 7).fill(col), 29, 7)
  for (const m of levels) {
    assert.equal(m.error, 0)
    assert.equal(m.pivot, 128)
    assert.ok(m.data.every((v) => v === col))
  }
}
// An independent box integral on the least-common grid. Include odd and
// one-dimensional images, repeated ties, and clip values close to the ends.
let seed = 47009,
  cases = 0
const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0)
for (let i = 0; i < 320; i++) {
  let w = (next() % 19) + 1,
    h = (next() % 17) + 1
  const mask = Uint8Array.from({ length: w * h }, () => next() >>> 24)
  const cut = [1, 48, 128, 193, 254][i % 5],
    sub = [1, 2, 3, 4][i % 4]
  const levels = cutoutMips(mask, w, h, { cut, sub })
  assert.deepEqual(levels[0].data, mask)
  for (let j = 1; j < levels.length; j++) {
    const m = levels[j],
      a = levels[j - 1],
      sum = new Float64Array(m.width * m.height)
    assert.equal(m.width, Math.max(1, Math.floor(w / 2)))
    assert.equal(m.height, Math.max(1, Math.floor(h / 2)))
    for (let y = 0; y < h * m.height; y++)
      for (let x = 0; x < w * m.width; x++) {
        const k = Math.floor(x / w) + Math.floor(y / h) * m.width
        sum[k] += a.raw[Math.floor(x / m.width) + Math.floor(y / m.height) * w]
      }
    assert.deepEqual(
      m.raw,
      Uint8Array.from(sum, (v) => Math.round(v / (w * h))),
    )
    assert.equal(m.area, coverage(m.data, m.width, m.height, { cut, sub }))
    assert.ok(m.error <= Math.abs(levels[0].area - m.unadjusted))
    if (i < 40) {
      for (let pivot = 1; pivot <= 254; pivot++) {
        const d = m.raw.map((x) =>
          Math.round(x <= pivot ? (x * cut) / pivot : cut + ((x - pivot) * (255 - cut)) / (255 - pivot)),
        )
        const diff = Math.abs(coverage(d, m.width, m.height, { cut, sub }) - levels[0].area)
        assert.ok(m.error <= diff)
      }
    }
    const pairs = Array.from(m.raw, (x, k) => [x, m.data[k]]).sort((a, b) => a[0] - b[0])
    for (let k = 1; k < pairs.length; k++) assert.ok(pairs[k][1] >= pairs[k - 1][1])
    w = m.width
    h = m.height
    cases++
  }
  assert.equal(w * h, 1)
}
const chain = cutoutMips(sprig().mask, 128, 128)
for (const [i, m] of sprigMips().entries()) {
  assert.deepEqual(
    m.data.filter((v, k) => k % 4 === 0),
    chain[i].raw,
  )
  assert.deepEqual(
    m.data.filter((v, k) => k % 4 === 1),
    chain[i].data,
  )
}
console.log(cases, 'generated mip levels checked')
