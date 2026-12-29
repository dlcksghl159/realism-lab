import assert from 'node:assert/strict'
import { allocationKey, drawFamily, auditPreference } from '../skills/realism-lab/scripts/variety.mjs'
import { families, practice, previous } from '../web/tea/practice.mjs'
import catalog from '../web/tea/catalog.json' with { type: 'json' }
import report from '../studies/tea/tables.json' with { type: 'json' }
import { shuffle, paths } from '../web/tea/orders.mjs'
import { restore, save } from '../web/tea/bookmark.mjs'
import { begin } from '../web/tea/orders.mjs'

const { deepEqual: eq, notDeepEqual: neq, throws } = assert
const a = [[0, 1], [0], [2], [1, 2]],
  b = [[1, 0], [2], [0], [1, 2]]
neq(allocationKey([2, 1, 1], a), allocationKey([2, 1, 1], b))
eq(allocationKey([2, 1, 1], a, 1), allocationKey([2, 1, 1], b, 1))
eq(allocationKey([2, 1, 1], a), allocationKey([1, 1, 2], [[2, 1], [2], [0], [1, 0]]))
neq(allocationKey([2, 1, 1], a), allocationKey([1, 1, 2], a))
neq(allocationKey([2, 1, 1], a, 1), allocationKey([2, 1, 1], [[0, 1], [0], [2], [0, 2]], 1))
eq(allocationKey([0], []), '0:|')
for (const [stock, rows, k] of [
  [[], []],
  [[0, 1, 2, 3, 4, 5], []],
  [[-1], [[0]]],
  [[1], [[]]],
  [[1], [[1]]],
  [[1], [[0, 0]]],
  [[1], [[0]], 2],
  [[1], [[0]], -1],
  [[1], [[0]], null],
  [[2], null],
])
  throws(() => allocationKey(stock, rows, k))
for (const value of [[], ['a', 'a'], [false], ['']]) throws(() => drawFamily(value, [], 0))
for (const history of [['z'], ['a', 'a']]) throws(() => drawFamily(['a', 'b'], history, 0))
for (const unit of [NaN, 1, -0.1, null, '0']) throws(() => drawFamily(['a'], [], unit))
eq(drawFamily(['a'], ['a'], 0), { key: 'a', history: ['a'] })
eq(drawFamily(['a', 'b'], ['b', 'a'], 0).key, 'b')
eq(drawFamily(['a', 'b'], ['a', 'b'], 0.99999999).key, 'a')

eq(families.length, 16)
const keys = new Set()
for (const [name, list] of Object.entries(catalog)) {
  for (const id of list) {
    const d = shuffle(id)
    eq(allocationKey(d.stock, d.queue, 1), name)
    const valid = paths(d)
    eq(new Set(valid.map((w) => w[0])).size, 1)
    keys.add(JSON.stringify(d.queue))
  }
}
eq(keys.size, 2940)
eq(Object.values(catalog).flat().length, keys.size)
for (const bad of [null, {}, ['x'], [families[0], families[0]]]) eq(previous(bad), [])

let state = 3133307
const random = () => {
  state = (state * 48271) % 2147483647
  return state / 2147483647
}
let history = [],
  last = ''
const mappings = new Map()
for (let i = 0; i < 256; i++) {
  const drawn = new Set()
  for (let j = 1; j <= families.length; j++) {
    const before = history.slice()
    const d = practice(history, random)
    eq(history, before)
    const key = allocationKey(d.stock, d.queue, 1)
    history = d.history
    eq(key, history.at(-1))
    eq(history.length, j)
    neq(key, last)
    last = key
    drawn.add(key)
    mappings.set(d.seed, key)
    if (j === 5) {
      const record = restore(save(begin(d), { clues: 'full' }, new Set(), history), false)
      eq(previous(record.recent), history)
      eq(record.s.deal, shuffle(d.seed))
    }
  }
  eq(drawn, new Set(families))
}
const probabilities = Object.values(report.seedsPerFamily).map((n) => n / report.last)
const expected = (n) => probabilities.reduce((a, p) => a + 1 - (1 - p) ** n, 0)
const repeat = probabilities.reduce((a, p) => a + p * p, 0)
eq(expected(16).toFixed(4), '9.8364')
eq(repeat.toFixed(6), '0.072324')
console.log(
  'Practice coverage per set',
  families.length,
  'across 256 complete sets over',
  mappings.size,
  'sampled numbers',
)
console.log(
  'Independent uniform table numbers. Expected distinct opening patterns at 4, 8, 12, 16 draws',
  [4, 8, 12, 16].map(expected),
  'repeat probability',
  repeat,
)
const row = (id, score, wins) => ({ id, score, wins })
eq(auditPreference([row('a', 1, true), row('b', 1, false)]), {
  verdict: 'tie',
  preferred: ['a', 'b'],
  viable: ['a'],
})
eq(auditPreference([row('a', 1, true), row('b', 1, true)]).verdict, 'pass')
eq(auditPreference([row('a', -7, false), row('b', -6, false)]).verdict, 'unsolvable')
eq(auditPreference([row(0, 0, false), row(1, -6, true)]).verdict, 'fail')
for (const moves of [
  [],
  {},
  [null],
  [row('', 1, true)],
  [row(false, 1, true)],
  [row(0, 1, null)],
  [row(1, NaN, true)],
  [row(1, Infinity, false)],
  [row('a', 0, false), row('a', 1, true)],
])
  throws(() => auditPreference(moves))
for (let n = 1; n <= 4; n++) {
  // All binary outcomes under all integer rankings in [0,2], including ties.
  for (let i = 0; i < 6 ** n; i++) {
    const moves = Array.from({ length: n }, (_, id) => {
      const signal = Math.floor(i / 6 ** id) % 6
      return row(id, signal % 3, signal > 2)
    })
    const j = JSON.stringify(moves)
    const best = moves.filter((m) => !moves.some((o) => o.score > m.score))
    const success = best.map((m) => m.wins)
    eq(
      auditPreference(moves).verdict,
      !moves.some((m) => m.wins)
        ? 'unsolvable'
        : success.every(Boolean)
          ? 'pass'
          : success.some(Boolean)
            ? 'tie'
            : 'fail',
    )
    eq(JSON.stringify(moves), j)
  }
}
