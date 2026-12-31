// Only the game runner decides whether a proposed input exposed a failure.
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { play } from './runner.mjs'

const src = (path) => new URL(path, import.meta.url)
const read = (path) => JSON.parse(readFileSync(src(path), 'utf8'))
const encode = JSON.stringify
const original = read('proposals.json')
const access = read('access.json')
const corrected = read('redacted.json')
const demos = new Map(read('briefs.json').map((b) => [b.id, b.example.input]))

const out = [
  [
    'shown',
    'set',
    'order',
    'review',
    'case',
    'input',
    'prediction',
    'changed',
    'actual',
    'exposed',
    'wrong',
    'output',
  ],
]
function replay(shown, first, views) {
  for (const { mode, choices } of views) {
    assert.equal(choices.map((c) => c.id).join(''), first.order)
    for (const { id, input, prediction } of choices) {
      const baseline = first.views[0].choices.find((c) => c.id === id)
      const changed = encode(baseline.input) !== encode(input)
      let output = null
      try {
        if (encode(input) !== encode(demos.get(id))) output = play(id, input)
      } catch (e) {
        if (!(e instanceof RangeError)) throw e
      }
      const actual = !output ? 'invalid' : output.ok ? 'pass' : 'fail'
      const wrong = prediction === 'unsure' || !output ? '-' : Number(prediction !== actual)
      out.push([
        shown,
        first.set,
        first.order,
        mode,
        id,
        encode(input),
        prediction,
        +changed,
        actual,
        +(actual === 'fail'),
        wrong,
        encode(output),
      ])
    }
  }
}
for (const [i, first] of original.entries()) {
  assert.equal(first.set, i + 1)
  assert.equal(access[i].set, first.set)
  assert.equal(corrected[i].set, first.set)
  replay('none', first, [first.views[0]])
  replay('whole', first, [...first.views.slice(1), access[i]])
  replay('input', first, corrected[i].views)
}
assert.equal(out.length, 163)
const data = out.map((row) => row.join('\t') + '\n').join('')
if (process.argv[2] === '--write') writeFileSync(src('replay.tsv'), data)
else assert.equal(readFileSync(src('replay.tsv'), 'utf8'), data)
console.log('Replayed', out.length - 1, 'proposals')
