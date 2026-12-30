import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { table } from '../../skills/realism-lab/scripts/find.mjs'
import { rank } from './rank.mjs'
import { tokens, extract, retrieve } from './passages.mjs'
const passages = table(readFileSync(new URL('passages.tsv', import.meta.url), 'utf8'))
assert.equal(new Set(passages.map((p) => p.route)).size, 61)
assert.equal(new Set(passages.map((p) => p.key)).size, passages.length)
assert(passages.every((p) => p.test.trim() && p.test.length <= 620 && !p.test.includes('https://')))
const raw = [
  '# Test',
  '',
  '## A',
  'Which [one](away.md)?',
  '```',
  'filler',
  '```',
  '## B',
  '| Which | How |',
  '|---|---|',
  '| Ball | Look up. |',
  '## C',
  'x'.repeat(855),
].join('\n')
const small = extract('demo', raw)
assert.deepEqual(
  small.map((p) => p.test),
  ['Which one?', 'Which — Ball · How — Look up.', 'x'.repeat(620), 'x'.repeat(235)],
)
assert.deepEqual(tokens('or the so 120'), [])
assert.deepEqual(
  tokens('colours moving rolled presses jumps axes feet'),
  tokens('color move rolling press jump axis foot'),
)
const copy = structuredClone(passages)
const lookup = retrieve(passages)
assert.deepEqual(lookup('or the 12 ⬡'), [])
assert.throws(() => lookup('jump', 0))
const questions = [
  ['The rolling wheel on the cart goes backwards whenever I pan past', 'wheel spin / reversed motion'],
  ['Rain is falling through the train roof', 'roof / rain'],
  ['The joystick drifts when I navigate a pause menu', 'thumbstick / drift / menu'],
  ['The eyes look like painted glass in a deep shadow', 'eye / shadow / painted glass'],
  ['The letters seem to jiggle when the head follows the stairs', 'lettering / shaking / stairs'],
  ['Scrubbing a cut skips the flash', 'flash / timeline / replay'],
].map(([request, terms], i) => ({ id: String(i), edition: 'en', request, literal: request, terms }))
const result = await rank(questions, passages)
for (const { A, B, C, D } of result) {
  assert.deepEqual(A, B)
  assert([A, B, C, D].every((x) => x.length <= 3))
  for (const set of [C, D]) {
    assert.equal(set.length, 3)
    assert.equal(new Set(set.map((x) => x.route + '/' + x.title)).size, 3)
    assert(set.every((p, j) => p.score > 0 && (!j || p.score <= set[j - 1].score)))
  }
}
assert.deepEqual(result, await rank(questions, passages))
assert.deepEqual(passages, copy)
console.log(
  passages.length,
  'passages, six invented queries, deterministic ranks and visible English catalog keys',
)
