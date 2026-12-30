import assert from 'node:assert/strict'
import { contacts, model, supports } from './audit.mjs'

export const groups = [
  ['shape', Array.from({ length: 8 }, (_, i) => i + 1)],
  ['held', Array.from({ length: 16 }, (_, i) => i + 41)],
]
const key = pair => pair.i + '/' + pair.j
const heading = 'group seed detail degrees triangles leaves fruit pairs boxes cuts tip_missed tip_false chord_missed chord_false only_here'
function anchors(high, low) {
  assert.equal(low.fruit.length, high.fruit.length)
  for (let i = 0; i < high.fruit.length; i++) {
    const a = high.fruit[i].points, b = low.fruit[i].points
    assert.deepEqual([a[0], a.at(-1)], [b[0], b.at(-1)], 'changed fruit poles')
  }
  for (let i = 0; i < high.leaves.length; i++) {
    const a = high.leaves[i].points, b = low.leaves[i].points
    assert.deepEqual([a[0], a.at(-1)], [b[0], b.at(-1)], 'changed leaf endpoints')
    for (const v of b) {
      assert(a.some(p => p[0] === v[0] && p[1] === v[1] && p[2] === v[2]), 'leaf point moved')
    }
  }
}

export function replay(group, seed) {
  const high = model(seed, 1), low = model(seed, 0)
  anchors(high, low)
  for (const sample of [high, low]) {
    assert.deepEqual(supports(sample), { missing: [], fruitOff: 0, detached: [] }, 'missing support')
  }
  const rows = []
  for (const degrees of [0, -35, 35]) {
    const sample = [low, high]
    const result = sample.map(item => {
      const pairs = contacts(item, degrees)
      for (const eps of [1e-8, 1e-6]) {
        assert.deepEqual(contacts(item, degrees, eps), pairs, 'unstable boundary result')
      }
      return pairs
    })
    const cuts = result.map(r => new Set(r.filter(x => x.cut).map(key)))
    for (const detail of [1, 0]) {
      const { total, leaves, fruit } = sample[detail]
      const pairs = result[detail]
      const misses = test => pairs.filter(x => x.cut && !x[test]).length
      const falseCalls = test => pairs.filter(x => !x.cut && x[test]).length
      const only = [...cuts[detail]].filter(v => !cuts[1 - detail].has(v))
      rows.push([group, seed, detail, degrees, total, leaves.length, fruit.length, leaves.length * fruit.length,
        pairs.length, cuts[detail].size, misses('tip'), falseCalls('tip'), misses('chord'), falseCalls('chord'), only.length])
    }
  }
  return rows
}

export function report() {
  const rows = groups.flatMap(([group, seeds]) => seeds.flatMap(seed => replay(group, seed)))
  return [heading.split(' '), ...rows].map(row => row.join('\t') + '\n').join('')
}
