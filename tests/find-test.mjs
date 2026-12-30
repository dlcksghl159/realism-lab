/** Inventory and regression checks. Looking up a known title is a wiring check. */
import assert from 'node:assert/strict'
import { stat, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { catalogue, index, tags, detect, table } from '../skills/realism-lab/scripts/find.mjs'
import { historical } from '../studies/first-route/snapshot.mjs'
import { data, prepare } from '../skills/realism-lab/scripts/start.mjs'
const skill = new URL('../skills/realism-lab/', import.meta.url)
assert.equal(detect('한글'), 'ko')
assert.equal(detect('手が滑る'), 'ja')
assert.equal(detect('手柄'), 'zh-Hans')
assert.equal(detect('Câmera'), 'en')
await assert.rejects(prepare('__proto__'), /edition/)
await assert.rejects(data('../'), /edition/)
assert.throws(() => table('id\ttitle\n01'), /Incomplete/)
const examples = table(await readFile(new URL('../studies/doors/probes.tsv', import.meta.url), 'utf8'))
const results = table(
  await readFile(new URL('../studies/first-route/practice/runs.tsv', import.meta.url), 'utf8'),
)
let titleHits = 0,
  atThree = 0
let count = 0
for (const tag of tags) {
  const frozen = index(catalogue(await historical(tag), tag), tag)
  const source = await data(tag)
  const rows = catalogue(source, tag)
  const find = index(rows, tag)
  assert.equal(rows.length, 1185)
  assert(rows.some((row) => row.key === 'guide/visits'))
  assert.deepEqual(
    source.starts[tag].map((r) => r.id),
    source.starts.index.map((r) => r.id),
  )
  assert.equal(source.starts[tag].length, 33)
  for (const key of ['title', 'test']) {
    const parts = source.starts[tag].map((r) => r[key])
    assert.equal(new Set(parts).size, parts.length)
    for (const text of parts) {
      assert.equal(text.trim(), text)
      assert.equal(text.normalize('NFC'), text)
      assert.doesNotMatch(text, /[\u0000-\u001f<>\ufffd]/u)
    }
  }
  for (const row of rows) {
    const result = find(row.title)
    if (row.key.startsWith('test/')) assert.equal(result[0]?.key, row.key)
    titleHits += Number(result[0]?.key === row.key)
    atThree += Number(result.some((r) => r.key === row.key))
    assert.equal(
      result.some((r) => r.key === row.key),
      true,
      row.key + ' ' + tag,
    )
    count++
  }
  const routes = [...new Set(rows.map((r) => r.route))]
  assert.equal(routes.length, 62)
  for (const id of routes) {
    const info = await stat(new URL('references/' + id + '.md', skill))
    assert(info.isFile())
  }
  assert.deepEqual(find(''), [])
  assert.deepEqual(find('!\n!!!\ufffd'), [])
  assert.deepEqual(find('⛵️🪼🧮'), [])
  for (const example of examples.filter((r) => r.edition === tag)) {
    for (const query of ['terms', 'question']) {
      const keys = results
        .filter(
          (r) =>
            r.case === example.id && r.query === query && r.method === 'candidate' && r.rank !== '0',
        )
        .map((r) => r.source)
      assert.deepEqual(
        frozen(example[query]).map((r) => r.key),
        keys,
        example.id + ' at first publication',
      )
      const current =
        example.id === 'D09' && query === 'question' ? ['test/atlas', 'note/p645', 'note/p642'] : keys
      assert.deepEqual(
        find(example[query]).map((r) => r.key),
        current,
        example.id + ' in the installed skill',
      )
    }
  }
  if (tag === 'ko') {
    assert(!find('스틱 하나').some((r) => r.route === 'surface' || r.route === 'economy'))
    assert(find('플라스틱').some((r) => r.route === 'surface'))
    assert.deepEqual(find('스틱 하나'.normalize('NFD')), find('스틱 하나'))
  }
}
const check = JSON.parse(
  execFileSync(
    process.execPath,
    [fileURLToPath(new URL('scripts/start.mjs', skill)), '--json', '스틱 하나'],
    { cwd: fileURLToPath(skill), encoding: 'utf8' },
  ),
)
assert.equal(check.edition, 'ko')
assert.equal(check.results[0].key, 'test/stick')
console.log('Known titles only', { count, titleHits, atThree })
