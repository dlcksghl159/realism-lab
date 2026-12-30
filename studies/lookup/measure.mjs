/** Known-item lookup. The target id is used only to score the result. */
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { find, index } from '../../docs/library/catalog.js'
import * as edition from '../../docs/library/edition.js'
const { normalize, readEdition } = edition
const before = edition.original || edition.search
const file = (s) => new URL(s, import.meta.url)
const read = async (s) => (await readFile(file(s), 'utf8')).replaceAll('\r\n', '\n')
const rows = index(JSON.parse(await read('../../docs/notebook.json')))
const terms = JSON.parse(
  (await read('../../docs/library/ko.html')).match(/id="words">(.*?)<\/script>/)[1],
).chips
const extra = process.argv.includes('--other')
const [header, ...questions] = (await read(extra ? 'other-words.tsv' : 'needs.tsv'))
  .trimEnd()
  .split('\n')
const tags = header.split('\t').slice(2)
const local = {}
for (const tag of tags) {
  const translated = readEdition(await read('../../docs/library/text/' + tag + '.tsv'), rows)
  const chips = new Map(terms[tag].map((s, i) => [normalize(s), terms.en[i]]))
  local[tag] = { translated, chips }
}
const trials = []
for (const line of questions) {
  const [goal, term, ...query] = line.split('\t')
  assert.equal(query.length, tags.length)
  for (const [i, tag] of tags.entries()) {
    const q = query[i]
    const { translated, chips } = local[tag]
    const web = before(rows, { q }, translated, chips)
    trials.push({ goal, term, tag, q, web, translated, chips })
  }
}
function score(list, goal) {
  const ids = list.map((r) => r.id)
  assert.equal(new Set(ids).size, ids.length)
  return [list.length, ids.indexOf(goal) + 1 || '-', ids.slice(0, 4).join(',') || '-']
}
const original = [
  ['goal', 'edition', 'count', 'rank', 'first_four'],
  ...trials.map((x) => [x.goal, x.tag, ...score(x.web, x.goal)]),
]
const lines = (rows) => rows.map((row) => row.join('\t')).join('\n') + '\n'
if (!extra) {
  if (process.argv.includes('--capture')) await writeFile(file('web.tsv'), lines(original))
  assert.equal(await read('web.tsv'), lines(original))
}
console.log(trials.length, 'current web lookups checked')
const { phrases } = await import('../../docs/library/phrases.js')
const lexicon = new Map()
for (const [main, ...others] of phrases)
  for (const phrase of others) {
    const k = normalize(phrase)
    if (lexicon.has(k)) assert.equal(lexicon.get(k), main, k)
    if (k !== normalize(main)) lexicon.set(k, main)
  }
const unique = (rest) => [...new Set(rest)]
const measured = [
  ['goal', 'edition', 'old', 'old_n', 'text', 'term', 'text_four', 'term_four', 'query'],
]
const rank = (list, key) => list.map((r) => r.id).indexOf(key) + 1 || '-'
for (const t of trials) {
  const { goal, tag, q, web, translated } = t
  const term = lexicon.get(normalize(q))
  const technical = term ? find(rows, { q: term }) : []
  const exact = rows.filter((r) => translated.get(r.id).heading === normalize(q))
  const localFirst = unique([...exact, ...web, ...technical])
  const termFirst = unique([...exact, ...technical, ...web])
  assert.deepEqual(
    edition.search(rows, { q }, translated, t.chips).map((r) => r.id),
    localFirst.map((r) => r.id),
    q,
  )
  measured.push([
    goal,
    tag,
    rank(web, goal),
    web.length,
    rank(localFirst, goal),
    rank(termFirst, goal),
    score(localFirst, goal)[2],
    score(termFirst, goal)[2],
    q,
  ])
}
const result = extra ? 'reserve.tsv' : 'orders.tsv'
if (process.argv.includes('--write')) await writeFile(file(result), lines(measured))
assert.equal(await read(result), lines(measured))
for (const k of [2, 4, 5]) {
  const valid = measured.slice(1).filter((r) => r[k] <= 4)
  console.log(
    header.split('\t')[0],
    measured[0][k],
    valid.length,
    valid.filter((r) => r[k] === 1).length,
  )
}
if (process.argv.includes('--titles')) {
  let count = 0
  for (const { translated, chips } of Object.values(local)) {
    for (const [id, note] of translated.entries()) {
      const list = edition.search(rows, { q: note.title }, translated, chips)
      assert.equal(list[0]?.id, id, note.title)
      count++
    }
  }
  console.log(count, 'translated exercise titles returned first')
}
