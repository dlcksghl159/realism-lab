import assert from 'node:assert/strict'
import { labelLines, readingWindows } from '../skills/realism-lab/scripts/reading.mjs'
const box = (left, top, width = 24, height = 14) => ({ left, top, width, height })
assert.equal(labelLines([]), 0)
assert.equal(labelLines([box(0, 0), box(25, 2), box(54, 1, 0)]), 1)
assert.equal(labelLines([box(0, 0), box(25, 2), box(0, 18), box(0, 36)].reverse()), 3)
assert.equal(labelLines([box(0, 0), box(28, 0), box(2, 15)], true), 2)
assert.throws(() => labelLines([box(NaN, 0)]))
assert.throws(() => labelLines([box(0, 0, -1)]))
const budget = { locale: 'ko', perSecond: 10 }
const entry = (id, a, b, text = id) => ({ id, startMs: a, endMs: b, text })
const icon = entry('combined', 0, 300, '한e\u0301\r\n👩🏽‍🚀')
const [row] = readingWindows([icon], budget).rows
assert.equal(row.units, 3)
assert.equal(row.availableMs, 300)
assert.equal(row.rate, 10)
assert.equal(row.tight, false)
for (const option of [{ speed: 1.01 }, { overheadMs: 1 }, { perSecond: 9.99 }]) {
  assert(readingWindows([icon], { ...budget, ...option }).rows[0].tight)
}
for (const option of [
  { speed: 0 },
  { overheadMs: -1 },
  { perSecond: NaN },
  { locale: '' },
  { perSecond: Infinity },
]) {
  assert.throws(() => readingWindows([icon], { ...budget, ...option }))
}
for (const wrong of [
  [icon, icon],
  [entry('x', 0, 0)],
  [entry('', 1, 2)],
  [entry('x', -1, 2)],
  [entry('x', 1, 2, ' ')],
]) {
  assert.throws(() => readingWindows(wrong, budget))
}
// A long background message hides a dense pair in the middle of an otherwise easy group.
const overlap = [entry('a', 0, 5000), entry('blink', 1000, 1600), entry('cloud', 1200, 1800)]
const stress = readingWindows(overlap, budget)
assert(stress.rows.every((r) => !r.tight))
assert.deepEqual(stress.overlaps, [
  { startMs: 1000, endMs: 1800, slackMs: -200, ids: ['blink', 'cloud'] },
])
assert.equal(readingWindows([entry('a', 0, 100), entry('b', 100, 200)], budget).overlaps.length, 0)
// Independent enumeration of all whole time spans up to two seconds.
let n = 0
for (let a = 0; a < 8; a++) {
  for (let b = 0; b < 8; b++) {
    for (let d = 1; d < 8; d++) {
      const messages = [
        entry('ab', 100 * a, 100 * (a + d)),
        entry('cde', 100 * b, 100 * (b + d)),
        entry('f', 0, 2000),
      ]
      let max = 0
      for (let start = 0; start <= 1900; start += 100)
        for (let end = start + 100; end <= 2000; end += 100) {
          const inside = messages.filter((r) => r.startMs >= start && r.endMs <= end)
          if (inside.length >= 2)
            max = Math.max(max, inside.reduce((sum, c) => sum + c.text.length * 100, 0) - (end - start))
        }
      const got = readingWindows(messages, budget).overlaps
      assert.equal(got.length ? -got[0].slackMs : 0, max)
      n++
    }
  }
}
console.log('Label geometry, grapheme clusters, deadlines and', n, 'overlap fixtures')
