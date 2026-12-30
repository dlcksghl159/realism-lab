/** Reissue the four mechanical lookups. Join the blind selections only in a separate pass. */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { table } from '../../skills/realism-lab/scripts/find.mjs'
import { encode } from './prepare.mjs'
import { rank } from './rank.mjs'

const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
function items(key) {
  return table(read(key + '.tsv'))
}
function save(name, rows) {
  const text = encode(rows)
  if (process.argv.includes('--write') && !existsSync(new URL(name + '.tsv', import.meta.url)))
    writeFileSync(new URL(name + '.tsv', import.meta.url), text, { flag: 'wx' })
  else assert.equal(read(name + '.tsv'), text, 'Changed ' + name)
}
const digest = (text) => createHash('sha256').update(text).digest('hex')
const local = items('sealed/inputs')
const terms = items('queries')
const ids = (rows) => rows.map((x) => x.id)
assert.equal(local.length, 27)
assert.deepEqual(ids(terms), ids(local))
assert.deepEqual(Object.keys(terms[0]), ['id', 'literal', 'terms'])
const requests = local.map((r, i) => {
  const { literal, terms: extra } = terms[i]
  if (r.edition === 'en') assert.equal(r.request, literal)
  const words = extra.split(' / ')
  assert(words.length >= 4 && words.length <= 9 && words.every((x) => x.trim() === x && x.length > 0))
  return { ...r, literal }
})
save('requests', requests)
if (!process.argv.includes('--reader-only')) {
  const text = read('passages.tsv')
  assert.equal(digest(text), 'e29755807ed2f24de52931777a9410d37eb2b3044b992cbf98f7b523ce6db58c')
  const passages = table(text)
  const index = new Map(passages.map((row) => [row.key, row]))
  const runs = await rank(
    requests.map((r, i) => ({ ...r, terms: terms[i].terms })),
    passages,
  )
  function serialize(runs) {
    return runs.flatMap((run) =>
      Object.entries(run)
        .filter(([name]) => name !== 'id')
        .flatMap(([method, list]) => {
          if (!list.length)
            return [
              {
                id: run.id,
                method,
                rank: 0,
                key: '-',
                guide: '-',
                line: '-',
                title: '-',
                test: '-',
                localTitle: '-',
                localText: '-',
                matched: '-',
                score: '-',
              },
            ]
          return list.map((r, i) => ({
            id: run.id,
            method,
            rank: i + 1,
            key: r.key,
            guide: r.route,
            line: r.line || '-',
            title: r.title,
            test: r.test,
            localTitle: r.local?.title || r.title,
            localText: r.local?.test || r.test,
            matched: r.matched?.join(' / ') || '-',
            score: r.score?.toFixed(8) || '-',
          }))
        }),
    )
  }
  const records = serialize(runs)
  save('automatic', records)
  console.log(runs.length, 'requests,', records.filter((x) => x.rank).length, 'automatic results')
  if (!process.argv.includes('--automatic')) {
    const choices = items('reader')
    assert.deepEqual(ids(choices), ids(requests))
    const all = runs.map((run, i) => {
      const field = choices[i].choices
      const list = field === '-' ? [] : field.trim().split(/\s+/)
      assert(
        list.length <= 3 && new Set(list).size === list.length && list.every((k) => index.has(k)),
        run.id,
      )
      return { ...run, E: list.map((key) => index.get(key)) }
    })
    const raw = serialize(all)
    const cards = [],
      reuse = new Map()
    const key = ({ id, title, test }) => digest(['second-route-v1', id, title, test].join('\n'))
    for (const { id } of local) {
      const merged = new Map(
        raw.filter((row) => row.id === id && row.rank).map((row) => [key(row), row]),
      )
      for (const h of [...merged.keys()].sort()) {
        const item = 'U' + String(cards.length + 1).padStart(3, '0')
        const { title, test } = merged.get(h)
        cards.push({ item, id, title, test })
        reuse.set(h, item)
      }
    }
    const links = raw.map((r) => ({
      id: r.id,
      method: r.method,
      rank: r.rank,
      key: r.key,
      item: r.rank ? reuse.get(key(r)) : '-',
    }))
    const goals = items('sealed/goals')
    assert.deepEqual(ids(goals), ids(local))
    const briefs = local.map(({ id, request }, i) => {
      const { decision, control, outcome } = goals[i]
      return { id, request, decision, control, outcome }
    })
    save('briefs', briefs)
    save('cards', cards)
    save('links', links)
    console.log(
      cards.length,
      'unique English displays to judge,',
      links.length,
      'slots including empty lists',
    )
  }
}
