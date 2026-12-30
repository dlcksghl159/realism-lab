/** Compare a constrained HUD placement with enumeration of every possible center. */
import assert from 'node:assert/strict'
import { slot } from '../skills/realism-lab/scripts/marker.mjs'
import { hudEdges, measureHud } from '../skills/realism-lab/scripts/landmarks.mjs'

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
const pane = [20, 5, 100, 90]
const eye = { id: 'eye', x: 40, y: 50, radius: 5 }
// The same four numbers can be valid in both conventions yet disagree on a hit.
const demoView = [0, 0, 400, 300]
const badge = [{ id: 'badge', x: 140, y: 35, radius: 5 }]
const clearance = (rect) => measureHud(demoView, badge, [{ id: 'bar', rect }], 2)
const layout = { x: 40, y: 20, width: 120, height: 32 }
assert.deepEqual(hudEdges(layout), [40, 20, 160, 52])
assert.equal(clearance(hudEdges(layout)).closest.gap, -20)
assert.equal(clearance(hudEdges(layout)).blocked.length, 1)
assert.equal(clearance([40, 20, 120, 32]).blocked.length, 0)
assert.throws(() => hudEdges([40, 20, 120, 32]), TypeError)
assert.throws(() => hudEdges({ ...layout, width: -1 }), RangeError)
assert.throws(() => hudEdges({ ...layout, y: Infinity }), RangeError)
assert.throws(() => hudEdges({ ...layout, x: 1e25 }), RangeError)
assert.equal(clearance(hudEdges({ ...layout, height: 0 })).closest, null)
const line = (rect, id = 'title') => ({ id, rect })
const test = (boxes, margin = 0, points = [eye]) => measureHud(pane, points, boxes, margin)
assert.deepEqual(test([]), { blocked: [], clipped: [], closest: null })
const grazing = line([43, 54, 53, 59])
assert.deepEqual(test([grazing]).blocked, [{ target: 'eye', overlay: 'title', gap: 0 }])
assert.equal(test([line([44, 54, 53, 59])]).blocked.length, 0)
assert.equal(test([line([44, 54, 53, 59])], 1).blocked.length, 1)
const lines = [line([21, 38, 63, 43]), line([21, 57, 63, 70])]
assert.deepEqual(test(lines, 1), {
  blocked: [],
  clipped: [],
  closest: { target: 'eye', overlay: 'title', gap: 2 },
})
assert.equal(test(lines, 2).blocked.length, 1)
assert.deepEqual(test([grazing, ...lines, line([32, 43, 47, 52])]).blocked, [
  { target: 'eye', overlay: 'title', gap: -7 },
])
assert.equal(test([line([40, 32, 70, 52])]).closest.gap, -5)
assert.equal(test([line([10, 10, 20, 55]), line([35, 43, 35, 59])]).closest, null)
const partial = { id: 'bill', x: 18, y: 50, radius: 3 }
assert.deepEqual(test([line([0, 5, 21, 60])], 0, [partial]).closest, {
  target: 'bill',
  overlay: 'title',
  gap: -1,
})
assert.deepEqual(test([], 0, [partial, { ...eye, x: 25 }]).clipped, ['bill'])
assert.equal(test([line([30, 42, 60, 70], '__proto__')], 0, [{ ...eye, radius: 0 }]).closest.gap, -8)
for (const invalid of [
  () => test(Array(2)),
  () => test([], 0, Array(1)),
  () => test([], 0, [eye, eye]),
  () => test([], 0, [{ ...eye, id: ' ' }]),
  () => test([], 0, [{ ...eye, radius: -1 }]),
  () => test([], 0, [{ ...eye, x: NaN }]),
  () => test([], Infinity),
  () => test([], -1),
  () => test([line([1, 1, 0, 0])]),
  () => test([line([1, 1, Infinity, 9])]),
  () => test([line(Array(4))]),
  () => measureHud([0, 2, 7, 2], [], []),
  () => test([line(pane)], 0, [{ ...eye, x: Number.MAX_VALUE, y: Number.MAX_VALUE }]),
])
  assert.throws(invalid, RangeError)

// Independent oracle projects the center onto each closed, visible box.
// With integral coordinates the squared distance gives an exact predicate.
for (let i = 0; i < 20000; i++) {
  const x = sample(120),
    y = sample(105),
    radius = sample(11),
    gap = sample(8)
  const a = sample(118),
    b = sample(102),
    c = a + sample(50),
    d = b + sample(50)
  const l = Math.max(20, a),
    t = Math.max(5, b),
    r = Math.min(100, c),
    f = Math.min(90, d)
  const u = Math.min(Math.max(x, l), r),
    v = Math.min(Math.max(y, t), f)
  const hit = l < r && t < f && (x - u) ** 2 + (y - v) ** 2 <= (gap + radius) ** 2
  const outcome = test([line([a, b, c, d])], gap, [{ id: 'eye', x, y, radius }])
  assert.equal(outcome.blocked.length, Number(hit))
  assert.equal(outcome.clipped.length, Number(Math.min(x - 20, y - 5, 100 - x, 90 - y) < radius))
}
console.log(
  '20,000 projected landmark checks, plus tangencies, repeated lines, cropped boxes and invalid inputs',
)
