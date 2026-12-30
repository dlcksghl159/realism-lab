/** Exhaustively check small plans against a seeded collection of independent pair judgements. */
import { chooseMoments } from '../skills/realism-lab/scripts/moments.mjs'
import assert from 'node:assert/strict'
const pair = ['timing', 'owner']
const a = { name: 'cross', controlsAgree: true, detects: [true, true], different: [[0, 1]] }
const b = { name: 'late', controlsAgree: true, detects: [true, false], different: [] }
const c = { ...a, name: 'finish', controlsAgree: false }
const study = chooseMoments(pair, [a, b, c])
assert.deepEqual(study.excluded, ['finish'])
assert.deepEqual(study.detect.chosen, ['cross'])
assert.deepEqual(study.flags.chosen, ['cross', 'late'])
assert.deepEqual(study.images.chosen, ['cross'])
assert.deepEqual(chooseMoments(pair, [a]).flags.missing, [pair])
assert.deepEqual(chooseMoments(pair, [c]).images.missing, [[pair[0]], [pair[1]], pair])
assert.deepEqual(chooseMoments(pair, [b]).detect.missing, [[pair[1]]])
assert.equal(chooseMoments(['one'], []).images.ways, '0')
for (const bad of [null, [], [''], ['a', 'a'], ['a', 'b', 'c', 'd', 'e', 'f']])
  assert.throws(() => chooseMoments(bad, []))
for (const bad of [
  null,
  [null],
  [a, a],
  [{ ...a, name: 5 }],
  [{ ...a, controlsAgree: 1 }],
  [{ ...a, detects: [true] }],
  [{ ...a, detects: [true, 0] }],
  [{ ...a, different: [[2, 1]] }],
  [
    {
      ...a,
      different: [
        [1, 0],
        [0, 1],
      ],
    },
  ],
  [{ ...a, different: [[1, 1]] }],
]) {
  assert.throws(() => chooseMoments(pair, bad))
}

let seed = 1535
function next() {
  seed = (Math.imul(seed, 1103515245) + 12345) >>> 0
  return seed / 2 ** 32
}
const trials = 96
for (let t = 0; t < trials; t++) {
  const names = Array.from('ABCDE'.slice(0, (t % 5) + 1))
  const pairs = names.flatMap((_, i) => names.slice(i + 1).map((__, d) => [i, i + d + 1]))
  const rows = Array.from({ length: 8 }, (_, i) => ({
    name: String(i),
    controlsAgree: next() > 0.15,
    detects: names.map(() => next() > 0.5),
    different: pairs.filter(() => next() > 0.45),
  }))
  const check = chooseMoments(names, rows)
  const solutions = { detect: [], flags: [], images: [] }
  for (let k = 0; k < 256; k++) {
    const selected = rows.filter((_, i) => k & (1 << i))
    if (selected.some((x) => !x.controlsAgree)) continue
    const bits = names.map((_, i) => selected.map((s) => Number(s.detects[i])).join(''))
    if (!bits.every((x) => x.includes('1'))) continue
    const code = selected.map((s) => s.name).join('')
    solutions.detect.push(code)
    if (new Set(bits).size === names.length) solutions.flags.push(code)
    if (pairs.every((p) => selected.some((row) => row.different.includes(p))))
      solutions.images.push(code)
  }
  for (const [key, found] of Object.entries(solutions)) {
    found.sort((a, b) => a.length - b.length || a.localeCompare(b))
    assert.equal(check[key].chosen?.join(''), found[0])
    assert.equal(+check[key].ways, found.filter((x) => x.length === found[0].length).length)
  }
}
const many = Array.from({ length: 15 }, (_, i) =>
  Array.from({ length: 12 }, (_, j) => ({
    name: 'pic' + i + '-' + j,
    controlsAgree: true,
    detects: [0, 1, 2, 3, 4].map((k) => k === i),
    different:
      i < 5
        ? []
        : [
            [
              [0, 1],
              [0, 2],
              [0, 3],
              [0, 4],
              [1, 2],
              [1, 3],
              [1, 4],
              [2, 3],
              [2, 4],
              [3, 4],
            ][i - 5],
          ],
  })),
).flat()
const big = chooseMoments([...'ABCDE'], many)
assert.equal(big.images.ways, String(12n ** 15n))
assert.equal(big.images.chosen.length, 15)
console.log(
  'Reconstructed three decisions in',
  trials,
  'exhaustive trials and',
  big.images.ways,
  'tied minimum sets.',
)
