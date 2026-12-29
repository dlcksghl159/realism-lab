/** Enumerate the entire share-number domain. This is an offline release check. */
import { shuffle } from '../../web/tea/orders.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import { allocationKey } from '../../skills/realism-lab/scripts/variety.mjs'
import assert from 'node:assert/strict'

// Independent of the backtracking generator. Each solution is a different
// arrangement of two of each garnish in a six-letter word.
const words = []
for (let i = 0; i < 729; i++) {
  const a = i.toString(3).padStart(6, '0').split('').map(Number)
  if ([0, 1, 2].every((k) => a.filter((x) => x === k).length === 2)) words.push(a)
}
assert.equal(words.length, 90)
const options = new Map()
const catalog = {}
const weighted = {}
const faces = new Set()
const openings = [0, 0, 0]
const counts = {}
const distinct = {}
const variants = new Set()
const openingsOnly = new Set()
const forced = new Set()
const perms = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
]
function canon(queue, key) {
  const all = perms.map((mapping) => {
    const q = queue.map((r) => r.reduce((mask, i) => mask | (1 << mapping[i]), 0))
    if (key === 'opening') q.splice(1, 5, ...q.slice(1).sort())
    if (key === 'orders') q.sort()
    return q.join('')
  })
  return all.sort()[0]
}
const outcome = {
  first: 1,
  last: 999999,
  queues: 0,
  guestOrders: 0,
  byOpening: openings,
  bySolutions: counts,
  uniqueBySolutions: distinct,
}
for (let table = outcome.first; table <= outcome.last; table++) {
  const { queue, stock, guests } = shuffle(table)
  const key = queue.reduce((x, q) => 8 * x + q.reduce((a, i) => a | (1 << i), 0), 0)
  let summary = options.get(key)
  if (!summary) {
    assert.deepEqual(stock, [2, 2, 2])
    assert.equal(queue.length, 6)
    assert.equal(queue[0].length, 2)
    assert.ok(queue.filter((q) => q.length === 2).length >= 4)
    const legal = words.filter((word) => word.every((x, i) => queue[i].includes(x)))
    assert.ok(legal.length >= 1 && legal.length <= 4, table)
    assert.deepEqual([...new Set(legal.map((w) => w[0]))], [legal[0][0]])
    variants.add(canon(queue, 'ordered'))
    openingsOnly.add(canon(queue, 'opening'))
    forced.add(canon(queue, 'orders'))
    const family = allocationKey(stock, queue, 1)
    assert.equal(family.split(':')[1].replace('|', ''), canon(queue, 'opening'))
    assert.equal(allocationKey(stock, queue).split(':')[1].slice(0, -1), canon(queue, 'ordered'))
    if (!catalog[family]) catalog[family] = []
    catalog[family].push(table)
    summary = [legal[0][0], legal.length, family]
    options.set(key, summary)
    distinct[legal.length] = (distinct[legal.length] || 0) + 1
  }
  let order = 0,
    seen = 0
  for (const i of guests) {
    order = order * 6 + i
    seen |= 1 << i
  }
  if (seen !== 63 || guests.length !== 6) throw Error('missing guest on table ' + table)
  faces.add(key * 46656 + order)
  const [first, n, family] = summary
  weighted[family] = (weighted[family] || 0) + 1
  openings[first]++
  counts[n] = (counts[n] || 0) + 1
}
outcome.queues = options.size
outcome.guestOrders = faces.size
outcome.upToRelabeling = {
  ordered: variants.size,
  fixedFirst: openingsOnly.size,
  multisets: forced.size,
}
outcome.seedsPerFamily = weighted
const deck = new URL('../../web/tea/catalog.json', import.meta.url)
if (process.argv.includes('--save')) await writeFile(deck, JSON.stringify(catalog) + '\n')
else assert.deepEqual(catalog, JSON.parse(await readFile(deck)))
const file = new URL('tables.json', import.meta.url)
if (process.argv.includes('--save')) await writeFile(file, JSON.stringify(outcome, null, 2) + '\n')
else assert.deepEqual(outcome, JSON.parse(await readFile(file)))
console.log(outcome)
