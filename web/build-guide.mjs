// Shared GitHub text and example prompts, assembled as an offline reader.
// No server, font downloads or runtime fetches. Keep web and skill copies identical.
import assert from 'node:assert/strict'
import { readFile, writeFile, stat, mkdir } from 'node:fs/promises'
import { file, read, edition, languages } from './prompts/guide.mjs'
import { fieldGuide, chapters, guides } from './prompts/field.mjs'
import { actions, exercises } from './guide/exercises.mjs'
import { prepareList } from '../skills/realism-lab/scripts/reader.mjs'
import { fineData } from './guide/fine.mjs'
const check = process.argv.includes('--check')
const get = async (p) => (await read(p)).replaceAll('\r\n', '\n')
const json = async (k) => JSON.parse(await get('web/guide/' + k + '.json'))
const plates = await json('plates')
const labels = await json('words')
assert.deepEqual(Object.keys(plates), Object.keys(chapters))
assert.deepEqual(Object.keys(labels), Object.keys(languages))
const groups = {}
const map = {}
const preview = async (id, n) => {
  const bytes = await readFile(file('web/guide/plates/' + id + '-' + n + '.webp'))
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
  return 'data:image/webp;base64,' + bytes.toString('base64')
}
for (const [key, [paths]] of Object.entries(chapters)) {
  for (const part of paths.split(' ')) map[part] = key
  const [a, b, note, scene] = plates[key]
  for (const path of [a, b, note]) assert((await stat(file(path))).isFile(), path)
  groups[key] = { scene, note, pair: [await preview(key, 'a'), await preview(key, 'b')] }
  assert.notEqual(groups[key].pair[0], groups[key].pair[1])
}
assert.deepEqual(Object.keys(map), guides)
const editions = {}
let routes
for (const [tag, { name, short }] of Object.entries(languages)) {
  const book = await edition(tag)
  const guide = await fieldGuide(book)
  const { sections, checks, link, lead, result, limit } = guide.data
  const words = labels[tag]
  assert.deepEqual(Object.keys(words), Object.keys(labels.en))
  assert.deepEqual(Object.keys(words.figures), Object.keys(groups))
  const { figures, ...rest } = words
  for (const [id, line] of Object.entries({ ...rest, ...figures })) {
    assert.ok(
      typeof line === 'string' && line && line.trim() === line && line.normalize('NFC') === line,
      tag + '/' + id,
    )
    assert.doesNotMatch(line, /[<>\u0000-\u001f\uFFFD]/, tag + '/' + id)
    if (tag !== 'en' && figures[id]) assert.notEqual(line, labels.en.figures[id])
  }
  const items = {}
  const byId = {}
  for (const { id, label, command, n, topic } of book.issues) {
    assert.ok(command.startsWith('$realism-lab '))
    items[id] = [label, command.slice(13), n, topic]
    assert.equal('$realism-lab ' + items[id][1], command)
    const dest = guide.routes[id]
    const ref = dest.startsWith('check-') ? dest.slice(6) : null
    const section = ref ? map[ref] : dest.slice(6)
    assert(Object.hasOwn(groups, section), id)
    byId[id] = [section, ref]
  }
  if (routes) assert.deepEqual(routes, byId)
  else routes = byId
  const ui = Object.fromEntries(
    'all copy copied manual clear language search close index results'
      .split(' ')
      .map((k) => [k, book.ui[k]]),
  )
  assert(Object.values(ui).every(Boolean))
  const { checks: checksLabel, ...details } = words
  editions[tag] = {
    name,
    short,
    link,
    lead,
    result,
    limit,
    sections,
    checks,
    items,
    exercises: await actions(tag),
    ui,
    checksLabel,
    ...details,
  }
}
for (const dest of Object.values(exercises)) assert(Object.hasOwn(map, dest))
const data = { groups, map, routes, exercises, editions, order: 'stable', fine: fineData() }
for (const lang of Object.keys(editions)) {
  for (const kind of ['prompt', 'check']) {
    const { rows, search } = prepareList(data, lang, kind, data.order)
    assert.equal(rows.length, kind === 'prompt' ? 90 : 95)
    assert.equal(new Set(rows.map((r) => r.title)).size, rows.length)
    for (const r of rows) assert.equal(search(r.title)[0]?.id, r.id, lang + ' ' + r.title)
  }
}
const payload = JSON.stringify(data)
assert.doesNotMatch(payload, /<\/script/i)
const template = await get('web/guide/index.html')
const fineScript = await get('web/guide/dial.js')
const app = (await get('web/guide/app.js'))
  .replace('/* search */', () => String(prepareList))
  .replace('/* fine */', () => fineScript)

const css = await get('web/guide/app.css')
const ids = [...template.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
assert.equal(new Set(ids).size, ids.length)
for (const [, key] of template.matchAll(/data-icon="([a-z-]+)"/g))
  assert.ok(ids.includes('i-' + key), key)
assert.doesNotMatch(app, /<\/script/i)
const license =
  'Built by web/build-guide.mjs. Text, prompts and images © Realism Lab contributors, CC BY 4.0.\nhttps://creativecommons.org/licenses/by/4.0/\nhttps://github.com/dlcksghl159/realism-lab/blob/main/ATTRIBUTION.md\n' +
  (await get('LICENSE')).trim()
const html = template
  .replace('<!-- checks -->', String(guides.length + Object.keys(exercises).length))
  .replace('<html lang="en">', (s) => s + '\n<!-- ' + license + '\n-->')
  .replace('/* css */', () => css)
  .replace('/* code */', () => app)
  .replace('/* data */', () => payload)
for (const key of ['docs/guide/index.html', 'skills/realism-lab/scripts/guide.html']) {
  if (check) assert.equal((await get(key)) === html, true, 'Rebuild ' + key)
  else {
    await mkdir(new URL('./', file(key)), { recursive: true })
    await writeFile(file(key), html)
  }
}
console.log(
  check ? 'Verified' : 'Built',
  'field guide ·',
  Object.keys(editions).length,
  'languages,',
  Buffer.byteLength(html),
  'bytes',
)
