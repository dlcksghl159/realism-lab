/** Cross-check a serving picker against a slower per-ID map. */
import assert from 'node:assert/strict'
import { makePicker, resolvePick, Tap } from '../skills/realism-lab/scripts/selection.mjs'
const a = makePicker([
  { id: null, box: [-1, -1, 1, 1] },
  { id: 0, disk: [1, 0, 2] },
  { id: 'two', disk: [10, 0, 1] },
  { id: 0, box: [-5, -5, -3, 0] },
])
assert.equal(resolvePick(a(0, 0), 100), null)
assert.equal(resolvePick(a(3, 0)), 0)
assert.equal(resolvePick(a(5, 0), 2), 0)
assert.equal(resolvePick(a(6, 0), 3), null)
assert.equal(resolvePick(a(7, 0), 2, 2), null)
assert.equal(resolvePick(a(7, 0), 2, 1.99), 'two')
assert.equal(resolvePick(makePicker([])(1, 1), 30), null)
// Measure closed edges and a strict gap in translated coordinates. Rounding
// at typical display magnitudes must not let a point fall off a circle.
for (let i = 0; i < 16; i++) {
  const dx = Math.cos((Math.PI * i) / 8),
    dy = Math.sin((Math.PI * i) / 8)
  const x = 311,
    y = 65
  const at = makePicker([{ id: 0, disk: [x, y, 12] }])
  assert.equal(resolvePick(at(x + dx * 12, y + dy * 12)), 0)
  assert.equal(resolvePick(at(x + dx * 16, y + dy * 16), 4), 0)
  assert.equal(resolvePick(at(x + dx * 16.00001, y + dy * 16.00001), 4), null)
  const pair = makePicker([
    { id: 0, disk: [x + dx * 8, y + dy * 8, 4] },
    { id: 1, disk: [x - dx * 16, y - dy * 16, 4] },
  ])
  assert.equal(resolvePick(pair(x, y), 4, 8), null)
  assert.equal(resolvePick(pair(x, y), 4, 7.99999), 0)
  const mark = new Tap(4)
  assert.ok(mark.begin('tip', 0, 1, x, y))
  assert.equal(mark.finish('tip', 0, 1, x + dx * 4, y + dy * 4), 0)
}
const overlap = makePicker([
  { id: 'foreground', disk: [0, 0, 2] },
  { id: 'scene', box: [-2, -2, 2, 2] },
])
assert.equal(resolvePick(overlap(0, 1), 0, 50), 'foreground')
const rounded = makePicker([{ id: 1, box: [0, 0, 40, 26, 7] }])
assert.ok(Math.abs(rounded(0, 0).distance - (Math.SQRT2 - 1) * 7) < 1e-12)
assert.equal(rounded(7, 0).distance, 0)
const elbow = [
  [1, 1],
  [8, 1],
  [8, 3],
  [4, 3],
  [4, 9],
  [1, 9],
]
for (const p of [elbow, elbow.slice().reverse()]) {
  const polygon = makePicker([{ id: 'elbow', polygon: p }])
  for (const [u, v] of p) assert.equal(polygon(u, v).distance, 0)
  assert.equal(polygon(6, 5).distance, 2)
  assert.equal(polygon(8, 9).distance, 4)
  assert.equal(polygon(7, 2).distance, 0)
  assert.equal(polygon(4, 5).distance, 0)
}
const shape = { id: 'a', disk: [0, 0, 2] }
const original = makePicker([shape])
shape.disk[0] = 3
shape.id = 'new'
assert.equal(resolvePick(original(0, 0)), 'a')
for (const r of [
  null,
  {},
  { id: 0 },
  {
    id: 0,
    polygon: [
      [1, 1],
      [1, 1],
      [1, 1],
    ],
  },
  { id: {}, disk: [1, 1, 5] },
  { id: '', disk: [1, 1, 5] },
  { id: 0, box: [1, 1, 2, 2, 2] },
  { id: 1, box: [1, 1, 3, 2], disk: [0, 1, 1] },
  { id: 1, disk: [NaN, 1, 3] },
  { id: 1, box: [3, 4, 3, 5] },
  { id: 1, disk: [0, 0, 0] },
])
  assert.throws(() => makePicker([r]))
assert.throws(() => a(Infinity, 0))
assert.throws(() => resolvePick(a(1, 1), -1))
assert.throws(() => resolvePick(a(2, 2), 4, NaN))

let seed = 20339
const rng = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
let cases = 0
for (let episode = 0; episode < 100; episode++) {
  const regions = Array.from({ length: 15 }, (_, i) => {
    const x = rng() * 200 - 100,
      y = rng() * 200 - 100,
      w = 6 + rng() * 10,
      h = 6 + rng() * 20
    const cx = Math.cos(i),
      sx = Math.sin(i)
    const vertices = [
      [-w, -h],
      [w, -h],
      [w, h],
      [-w, h],
    ].map(([u, v]) => [x + cx * u - sx * v, y + sx * u + cx * v])
    const id = [0, 1, null, 'multi', 'fifth'][(rng() * 5) | 0]
    const kind = (rng() * 3) | 0
    const corner = rng() * Math.min(w, h)
    const shape =
      kind === 0
        ? { disk: [x, y, w] }
        : kind === 1
          ? { polygon: vertices }
          : { box: [x - w, y - h, x + w, y + h, corner] }
    // Analytic reference in local coordinates, independent of polygon edges.
    return {
      id,
      ...shape,
      ref(a, b) {
        let u = a - x,
          v = b - y
        if (!kind) return Math.max(0, Math.sqrt(u * u + v * v) - w)
        if (kind === 1) [u, v] = [cx * u + sx * v, -sx * u + cx * v]
        const r = kind === 1 ? 0 : corner
        const dx = Math.max(Math.abs(u) - w + r, 0),
          dy = Math.max(Math.abs(v) - h + r, 0)
        return Math.max(0, Math.sqrt(dx * dx + dy * dy) - r)
      },
    }
  })
  const at = makePicker(regions)
  for (let trial = 0; trial < 256; trial++) {
    const x = rng() * 260 - 130,
      y = rng() * 260 - 130
    const all = regions.map((region) => [region.id, region.ref(x, y)]).sort((a, b) => a[1] - b[1])
    const [id, d] = all[0]
    const alt = all.find((r) => r[0] !== id)
    const m = at(x, y)
    assert.equal(m.id, id)
    assert.ok(Math.abs(d - m.distance) < 1e-9)
    if (d && alt) {
      assert.equal(m.other, alt[0])
      assert.ok(Math.abs(m.next - alt[1]) < 1e-9)
    }
    const radius = rng() * 28,
      lead = rng() * 9
    const accepted = d === 0 || (d <= radius && (!alt || d + lead < alt[1] - 1e-9))
    assert.equal(resolvePick(m, radius, lead), accepted ? id : null)
    cases++
  }
}

const tap = new Tap(5)
assert.throws(() => new Tap(-1))
assert.throws(() => tap.begin(1, 0, NaN, 1, 2))
assert.equal(tap.begin('k', null, 0, 0, 0), false)
assert.equal(tap.begin(0, 0, 0, 0, 0), true)
assert.equal(tap.begin(0, 1, 0, 0, 0), false)
assert.equal(tap.cancel(2), false)
assert.equal(tap.finish(2, 0, 0, 0, 0), null)
assert.equal(tap.armed, 0)
assert.equal(tap.finish(0, 0, 0, 3, 4), 0)
assert.equal(tap.finish(0, 0, 0, 3, 4), null)
assert.equal(tap.owner, null)
tap.begin(1, 'go', 'a', 0, 0)
tap.move(1, 3, 4.01)
assert.equal(tap.armed, null)
assert.equal(tap.finish(1, 'go', 'a', 0, 0), null)
for (const v of [
  [2, 1, 0, 1],
  [1, 2, 0, 1],
  [1, 1, 0, 6],
  [1, 1, NaN, 1],
  [null, 1, 0, 0],
]) {
  tap.begin(1, 1, 1, 0, 0)
  assert.equal(tap.finish(1, ...v), null)
}
let paths = 0
// Independent trace oracle. One forward pass locates the first terminal event.
const symbols = ['away', 'foreign', 'return', 'far-release', 'same', 'replaced', 'cancel', 'wrong']
for (let i = 0; i < 8 ** 5; i++) {
  let k = i
  const events = Array.from({ length: 5 }, () => {
    const e = symbols[k % 8]
    k = Math.floor(k / 8)
    return e
  })
  const end = events.findIndex((e) => !['away', 'foreign', 'return'].includes(e))
  const success = end >= 0 && events[end] === 'same' && !events.slice(0, end).includes('away')
  const committed = []
  tap.begin(1, 'slot', 3, 0, 0)
  events.forEach((e, j) => {
    if (e === 'away') tap.move(1, -3, -5)
    else if (e === 'return') tap.move(1, 1, 2)
    else if (e === 'foreign') {
      tap.move(42, -12, 32)
      assert.equal(tap.finish(42, 'slot', 3, 0, 0), null)
    } else if (e === 'cancel') tap.cancel()
    else if (
      tap.finish(
        1,
        e === 'wrong' ? 'next' : 'slot',
        e === 'replaced' ? 4 : 3,
        e === 'far-release' ? 9 : 0,
        2,
      ) !== null
    )
      committed.push(j)
  })
  assert.deepEqual(committed, success ? [end] : [])
  assert.equal(tap.owner, end < 0 ? 1 : null)
  tap.cancel()
  paths++
}
console.log(cases, 'point queries and', paths, 'single-owner tap paths passed')
