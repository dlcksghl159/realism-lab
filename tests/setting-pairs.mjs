import assert from 'node:assert/strict'
import { settingPairs } from '../skills/realism-lab/scripts/setting-pairs.mjs'

const cube = (n) => Array.from({ length: 2 ** n }, (_, i) => [...i.toString(2).padStart(n, '0')])
const cc = cube(3)
assert.deepEqual(settingPairs(cc), {
  pairs: 12,
  size: 4,
  sets: [
    [0, 3, 5, 6],
    [1, 2, 4, 7],
  ],
})
assert.deepEqual(settingPairs(cc, [7, 7]), { pairs: 12, size: 4, sets: [[1, 2, 4, 7]] })
assert.equal(settingPairs(cc, [0, 1]).size, 5)
assert.deepEqual(settingPairs(cube(2)), { pairs: 4, size: 4, sets: [[0, 1, 2, 3]] })
assert.deepEqual(settingPairs([['🎨', 'low']]), { pairs: 1, size: 1, sets: [[0]] })
assert.deepEqual(
  settingPairs([
    ['a,b', 'c'],
    ['a', 'b,c'],
    ['a,b', 'b,c'],
  ]),
  { pairs: 3, size: 3, sets: [[0, 1, 2]] },
)
const rows = cube(4)
const result = settingPairs(rows)
assert.equal(result.size, 5)
assert.equal(result.pairs, 24)
assert.equal(new Set(result.sets.map((s) => s.join(','))).size, result.sets.length)
assert.deepEqual(
  settingPairs(rows, [0]).sets,
  result.sets.filter((s) => s.includes(0)),
)
for (const test of result.sets) {
  for (let i = 0; i < 4; i++)
    for (let j = i + 1; j < 4; j++)
      assert.equal(new Set(test.map((x) => rows[x][i] + rows[x][j])).size, 4)
}
for (const r of [
  [],
  null,
  ['00'],
  [[]],
  [[1, 2]],
  [['a', ' ']],
  [[, 'a']],
  cube(5),
  [cc[0], cc[0]],
  [[...cc[0]], [...cc[1], 'more']],
  [Array(9).fill('yes')],
  Array(3),
])
  assert.throws(() => settingPairs(r))
for (const pin of [null, false, [-1], [2.5], [8], ['2']]) assert.throws(() => settingPairs(cc, pin))
console.log(
  'Four binary factors',
  result.pairs,
  'pairs,',
  result.sets.length,
  'tied minimum suites of',
  result.size,
  'rows.',
)
