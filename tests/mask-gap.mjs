import assert from 'node:assert/strict'
import { maskGap } from '../skills/realism-lab/scripts/mask-gap.mjs'
function check(w, h, a, b, t = 1) {
  const indices = (m) => [...m.keys()].filter((i) => m[i] >= t)
  const position = (i) => [(i % w) + 0.5, Math.floor(i / w) + 0.5]
  const A = indices(a),
    B = indices(b)
  let min = Infinity,
    overlap = 0
  for (const i of A)
    for (const j of B) {
      if (i === j) overlap++
      min = Math.min(min, ((i % w) - (j % w)) ** 2 + (Math.floor(i / w) - Math.floor(j / w)) ** 2)
    }
  const out = maskGap(w, h, a, b, t)
  assert.deepEqual([out.countA, out.countB, out.overlap], [A.length, B.length, overlap])
  if (min === Infinity) {
    assert.deepEqual([out.gap, out.a, out.b], [null, null, null])
    return
  }
  assert.equal(out.gap, Math.sqrt(min))
  for (const [list, p] of [
    [A, out.a],
    [B, out.b],
  ])
    assert(list.some((i) => position(i).every((x, k) => p[k] === x)))
  assert.equal((out.a[0] - out.b[0]) ** 2 + (out.a[1] - out.b[1]) ** 2, min)
}
for (const [w, h] of [
  [1, 6],
  [6, 1],
  [2, 3],
  [3, 2],
]) {
  const sets = Array.from({ length: 64 }, (_, i) =>
    Uint8Array.from({ length: 6 }, (_, k) => (i >> k) & 1),
  )
  for (const a of sets) for (const b of sets) check(w, h, a, b)
}
let r = 713
const rng = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296
for (let i = 0; i < 2770; i++) {
  const w = 1 + Math.floor(rng() * 49),
    h = 1 + Math.floor(rng() * 39)
  const mask = () => Uint8ClampedArray.from({ length: w * h }, () => (rng() < 0.083 ? 255 * rng() : 0))
  check(w, h, mask(), mask(), Math.ceil(rng() * 255))
}
const long = new Uint8Array(91114),
  opposite = long.slice()
long[0] = opposite[91113] = 1
check(91114, 1, long, opposite)
check(1, 91114, long, opposite)
for (const args of [
  [0, 1],
  [1, 2, Uint8Array.of(2), Uint8Array.of(1)],
  [1, 1, [0], [0]],
  [1, 1, new Float32Array(1), Uint8Array.of(1)],
  [1, 1, Uint8Array.of(2), Uint8Array.of(1), 0],
])
  assert.throws(() => maskGap(...args))
console.log(
  '16,384 exhaustive pairs, 2,770 random rasters and two 91,114-pixel axes matched brute force',
)
