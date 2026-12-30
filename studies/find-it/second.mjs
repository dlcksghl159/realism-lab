/** Pool two searches by assistants with the original wide results.
 * Restore each chosen key in the edition of the question. Hide its source and rank.
 */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { catalogue } from '../../skills/realism-lab/scripts/find.mjs'
import { historical } from '../first-route/snapshot.mjs'

const read = async (name) =>
  (await readFile(new URL(name + '.tsv', import.meta.url), 'utf8')).replaceAll('\r\n', '\n')
const parse = async (name) => {
  const [head, ...lines] = (await read(name)).trimEnd().split('\n')
  const fields = head.split('\t')
  return lines.map((s) => {
    const vals = s.split('\t')
    assert.equal(vals.length, fields.length)
    return Object.fromEntries(fields.map((k, i) => [k, vals[i]]))
  })
}
const hash = (s) => createHash('sha256').update(s).digest('hex')
const make = async (name, rows) => {
  const plain = rows.map((r) => r.join('\t') + '\n').join('')
  if (process.argv.includes('--write'))
    await writeFile(new URL(name + '.tsv', import.meta.url), plain, { flag: 'wx' })
  assert.equal(plain, await read(name))
}
const questions = (await parse('questions')).filter((q) => q.url)
const items = new Map((await parse('items')).map((i) => [i.candidate, i]))
const lists = (await parse('lists')).filter((l) => l.method === 'wide')
const assistants = {}
for (const name of ['slate', 'chalk']) {
  const picks = await parse(name)
  assert.deepEqual(
    picks.map((r) => r.id),
    questions.map((q) => q.id),
  )
  assert(picks.every((r) => r.key !== '-' && r.reason.trim()))
  assistants[name] = picks
}
const editions = new Map()
const pooled = [['candidate', 'question', 'title', 'text']]
const ballots = [['question', 'source', 'key', 'candidate', 'original']]
let count = 0
for (const [pos, { id, tag }] of questions.entries()) {
  if (!editions.has(tag)) {
    const archive = await historical(tag, new URL('baseline.json', import.meta.url))
    const texts = catalogue(archive, tag).map(({ key, title, test }) => [key, title + '\t' + test])
    const lib = new Map(texts)
    assert.equal(texts.length, 1185)
    assert.equal(lib.size, texts.length)
    editions.set(tag, lib)
  }
  const texts = editions.get(tag)
  const choices = lists
    .filter((l) => l.question === id)
    .map((row) => {
      const a = items.get(row.candidate)
      assert.equal(a.question, id)
      assert.equal(texts.get(row.key), a.title + '\t' + a.text)
      return ['wide' + row.order, row.key, row.candidate]
    })
  assert.equal(choices.length, 3)
  for (const [name, picks] of Object.entries(assistants)) choices.push([name, picks[pos].key, '-'])
  const order = (text) => hash(['roller-1', id, text].join('\n'))
  const group = [...new Set(choices.map(([, k]) => texts.get(k)))]
  assert(group.every((s) => s && s.split('\t').length === 2 && !s.includes('\n')))
  group.sort((a, b) => order(a).localeCompare(order(b), 'en'))
  const refs = new Map(
    group.map((s) => {
      const label = 'M' + String(++count).padStart(3, '0')
      pooled.push([label, id, ...s.split('\t')])
      return [s, label]
    }),
  )
  for (const [source, key, old] of choices)
    ballots.push([id, source, key, refs.get(texts.get(key)), old])
}
await make('second-items', pooled)
await make('second-choices', ballots)
console.log('Reconstructed', count, 'distinct suggestions across', questions.length, 'requests.')
