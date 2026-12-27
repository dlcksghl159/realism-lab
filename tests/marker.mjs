/** Compare a constrained HUD placement with enumeration of every possible center. */
import assert from 'node:assert/strict'
import { slot } from '../skills/realism-lab/scripts/marker.mjs'

const s = [0, 0, 8, 8]
assert.deepEqual(slot(s, [7, 0], [4, 4]), [4, 4])
assert.deepEqual(slot(s, [4, 4], [1, 1], [[5, 3, 8, 5]]), [4, 4])
assert.equal(slot(s, [4, 4], [1, 1], [s]), null)
assert.equal(slot(s, [4, 4], [4.01, 4]), null)
assert.deepEqual(slot(s, [1, 1], [1, 1], [], [7, 7], 2), [5, 5])
assert.deepEqual(slot(s, [3, 3], [1, 1], [], [7, 7], Number.MAX_VALUE), [7, 7])
for (const args of [
  [s, [0, NaN], [3, 3]],
  [s, [1, 2], [0, 3]],
  [s, [1, 2], [1, 3], [[]]],
  [s, [1, 2], [1, 3], [[8, 0, 0, 8]]],
  [s, [1, 2], [1, 3], [], [4, Infinity]],
  [s, [1, 2], [1, 3], [], null, -1],
  [s, Array(2), [1, 1]],
  [s, [1, 1], [1, 1], Array(1)],
])
  assert.throws(() => slot(...args), RangeError)

let seed = 928203
const sample = (n) => {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
  return Math.floor((n * seed) / 4294967296)
}
let blocked = 0,
  constrained = 0,
  checked = 0
for (let trial = 0; trial < 20000; trial++) {
  const w = 5 + sample(24),
    h = 5 + sample(15)
  const view = [sample(8) / 4 - 2, sample(8) / 4 - 2, w + sample(4) / 4, h + sample(4) / 4]
  const point = () => [sample(4 * (w + 6)) / 4 - 3, sample(4 * (h + 6)) / 4 - 3]
  const p = point(),
    b = point(),
    q = sample(10) / 4
  const half = [(1 + sample(14)) / 4, (1 + sample(15)) / 4]
  const [a, d] = half
  const rectangles = Array.from({ length: sample(8) }, () => {
    const [x, y] = point()
    return [x, y, x + (1 + sample(39)) / 4, y + (1 + sample(19)) / 4]
  })
  const test = slot(view, p, half, rectangles, b, q)
  let best = Infinity
  let same = false
  function cost(i, j) {
    return (i - p[0]) ** 2 + (j - p[1]) ** 2 + q * ((i - b[0]) ** 2 + (j - b[1]) ** 2)
  }
  for (let i = Math.ceil(view[0]); i <= view[2]; i++) {
    for (let j = Math.ceil(view[1]); j <= view[3]; j++) {
      checked++
      const left = i - a,
        top = j - d,
        right = i + a,
        bot = j + d
      if (left < view[0] || top < view[1] || right > view[2] || bot > view[3]) continue
      if (
        rectangles.some(
          ([l, t, r, z]) =>
            Math.min(right, r) > Math.max(left, l) && Math.min(bot, z) > Math.max(top, t),
        )
      )
        continue
      best = Math.min(best, cost(i, j))
      if (test && i === test[0] && j === test[1]) same = true
    }
  }
  if (!Number.isFinite(best)) {
    assert.equal(test, null)
    blocked++
  } else {
    assert(test && same)
    assert.equal(cost(...test), best)
    if (cost(...slot(view, p, half, [], b, q)) < best) constrained++
  }
}
assert(blocked > 100 && constrained > 1000)
console.log(
  '20,000 HUD layouts',
  checked,
  'centers checked,',
  blocked,
  'blocked,',
  constrained,
  'forced moves',
)
