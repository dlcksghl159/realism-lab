/** Score words that do not retrieve a single result on the shelf. */
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { partial } from '../../docs/library/partial.js'
import { index } from '../../docs/library/catalog.js'
import * as api from '../../docs/library/edition.js'
const { readEdition, normalize, search } = api
const file = (p) => new URL(p, import.meta.url)
const raw = (p) => readFileSync(file(p), 'utf8').replaceAll('\r\n', '\n')
const parse = (p) =>
  raw(p)
    .trimEnd()
    .split('\n')
    .map((s) => s.split('\t'))
const rows = index(JSON.parse(raw('../../docs/notebook.json')))
const { chips } = JSON.parse(raw('../../docs/library/ko.html').match(/id="words">(.*?)<\/script>/)[1])
const variants = ['count', 'rare', 'drop', 'count2', 'rare2', 'drop2']
const means = (s) => (s ? s.join(',') || '-' : '-')
const [header, ...items] = parse('other-words.tsv')
const [tags, ...background] = parse('unrelated.tsv')
assert.deepEqual(tags, header.slice(2))

function terms(input) {
  const parts = new Set()
  for (const segment of input.match(
    /[\p{Script=Hangul}\p{Script=Katakana}\p{Script=Hiragana}\p{Script=Han}ー]+|[\p{Script=Latin}]+/gu,
  ) || []) {
    const word = Array.from(segment)
    const n = /^\p{Script=Latin}/u.test(segment) ? 4 : 2
    for (let i = n; i <= word.length; i++) parts.add(word.slice(i - n, i).join(''))
  }
  return parts
}

const data = new Map()
for (const tag of tags) {
  const table = readEdition(raw('../../docs/library/text/' + tag + '.tsv'), rows)
  const cuts = new Map(chips[tag].map((s, i) => [normalize(s), chips.en[i]]))
  const freq = new Map()
  const docs = rows.map(({ id }) => {
    const { heading, body } = table.get(id)
    const title = terms(heading)
    const all = terms(heading + ' ' + body)
    for (const t of all) freq.set(t, (freq.get(t) || 0) + 1)
    return { id, title, all }
  })
  data.set(tag, { docs, table, cuts, freq })
}
function alternatives(tag, q) {
  const { docs, table, cuts, freq } = data.get(tag)
  const primary = search(rows, { q }, table, cuts).map((r) => r.id)
  const scored = variants.map(() => [])
  const tokens = terms(normalize(q))
  if (!primary.length)
    for (const { id, title, all } of docs) {
      let number = 0,
        sum = 0,
        rare = 0,
        keep = 0,
        used = 0
      for (const key of tokens)
        if (all.has(key)) {
          const boost = title.has(key) ? 3 : 1
          const df = freq.get(key)
          number++
          sum += boost
          rare += boost * Math.floor(4096 / (df + 5))
          if (df <= 50) {
            keep += boost
            used++
          }
        }
      const vals = [
        sum,
        rare,
        keep,
        number >= 2 ? sum : 0,
        number >= 2 ? rare : 0,
        used >= 2 ? keep : 0,
      ]
      vals.forEach((v, i) => {
        if (v > 0) scored[i].push({ id, v })
      })
    }
  const lists = scored.map((hits) =>
    hits
      .sort((a, b) => b.v - a.v)
      .slice(0, 4)
      .map((x) => x.id),
  )
  if (!primary.length)
    assert.deepEqual(
      partial(rows, { q }, table).map((r) => r.row.id),
      lists[1],
      q,
    )
  return { primary, lists }
}
const result = [['goal', 'edition', 'query', 'original', ...variants]]
const scores = variants.map((method, i) => ({ method, i, gains: 0, strays: 0, best: 0, shown: 0 }))
let empty = 0
const blank = Array(tags.length).fill('')
for (const [id, _, ...terms] of [...items, ...background.map((queries) => ['-', '-', ...queries])]) {
  assert.equal(terms.length, blank.length)
  for (const [i, tag] of tags.entries()) {
    const q = terms[i]
    const { primary, lists } = alternatives(tag, q)
    result.push([id, tag, q, means(primary.slice(0, 4)), ...lists.map(means)])
    if (primary.length) continue
    if (id !== '-') empty++
    for (const [j, ids] of lists.entries()) {
      const r = scores[j]
      if (id === '-') r.strays += Number(!!ids.length)
      else {
        r.shown += Number(!!ids.length)
        r.gains += Number(ids.includes(id))
        r.best += Number(ids[0] === id)
      }
    }
  }
}
const ordered = scores
  .slice()
  .sort((a, b) => b.gains - a.gains || a.strays - b.strays || b.best - a.best || a.i - b.i)
console.log({ empty })
console.table(ordered)
function save(name, records) {
  const tsv = records.map((fields) => fields.join('\t')).join('\n') + '\n'
  if (process.argv.includes('--write')) writeFileSync(file(name), tsv)
  assert.equal(raw(name), tsv)
}
save('fragments.tsv', result)
assert.equal(ordered[0].method, 'rare')
const [columns, ...questions] = parse('queries.tsv')
assert.equal(columns.join(','), 'id,symptom,concept,reason')
const out = [['goal', 'class', 'original', 'fragments', 'old_rank', 'extra_rank']]
const where = (list, id) => list.indexOf(id) + 1 || '-'
for (const [id, a, b] of questions) {
  assert.ok(!items.some((x) => x[0] === id))
  for (const [label, q] of [
    ['symptom', a],
    ['concept', b],
  ]) {
    const { primary, lists } = alternatives('ko', q)
    const hits = lists[ordered[0].i]
    out.push([id, label, means(primary.slice(0, 4)), means(hits), where(primary, id), where(hits, id)])
  }
}
save('korean.tsv', out)
console.log('Korean requests', out.length - 1)
