import assert from 'node:assert/strict'
import { read } from '../prompts/guide.mjs'
import { table } from '../../skills/realism-lab/scripts/find.mjs'

const readRows = async (tag) =>
  table(await read('skills/realism-lab/references/starts/' + tag + '.tsv'))
const cards = await readRows('index')
export const exercises = Object.fromEntries(cards.map(({ id, guide }) => ['t-' + id, guide]))
assert.equal(Object.keys(exercises).length, cards.length)
assert.equal(cards.length, 33)

export async function actions(tag) {
  const tests = await readRows(tag)
  assert.deepEqual(
    tests.map((r) => r.id),
    cards.map((r) => r.id),
    tag,
  )
  const items = {}
  for (const { id, title, test } of tests) {
    for (const part of [title, test]) {
      assert.equal(part.trim(), part, tag + '/' + id)
      assert.doesNotMatch(part, /[<>\u0000-\u001f\uFFFD]/)
    }
    items['t-' + id] = [title, test]
  }
  return items
}
