/** Build three standalone, hash-addressable Signal Quay exhibits. */
import assert from 'node:assert/strict'
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const check = process.argv[2] === '--check'
assert.deepEqual(process.argv.slice(2), check ? ['--check'] : [])
const file = (name) => new URL(name, import.meta.url)
const read = async (name) => (await readFile(file(name), 'utf8')).replaceAll('\r\n', '\n')
const json = async (name) => JSON.parse(await read(name))
const tags = Object.keys(await json('reed/editions.json'))
const names = await readdir(file('quay/words/'))
assert.deepEqual(new Set(names), new Set(tags.map((tag) => tag + '.json')))
const catalog = {}
const tokens = (s) => (s.match(/\{\w+\}/g) || []).sort()
for (const tag of tags) {
  const copy = await json('quay/words/' + tag + '.json')
  const { name } = await json('reed/words/' + tag + '.json')
  catalog[tag] = { name, ...copy }
  assert.deepEqual(Object.keys(catalog[tag]), Object.keys(catalog.en), tag)
  for (const [key, phrase] of Object.entries(catalog[tag])) {
    const id = tag + '/' + key
    assert.ok(phrase && phrase.trim() === phrase && phrase.normalize('NFC') === phrase, id)
    assert.doesNotMatch(phrase, /[<>\u0000-\u001f\ufffd\u202a-\u202e\u2066-\u2069]/u, id)
    assert.deepEqual(tokens(phrase), tokens(catalog.en[key]), id)
  }
}
const root = 'https://github.com/dlcksghl159/realism-lab/'
const copyright = [
  '<!-- Built by web/build-quay.mjs from web/quay and studies/bidi-hud.',
  'Signal Quay artwork and original study text by Realism Lab contributors, CC BY 4.0.',
  'https://creativecommons.org/licenses/by/4.0/',
  root,
  (await read('../LICENSE')).trim(),
  '-->',
].join('\n')
const frame = (await read('quay/layout.html'))
  .replace('<meta charset="utf-8">', (s) => s + '\n' + copyright)
  .replace('<!-- icons -->', await read('quay/icons.html'))
  .replace('<!-- emblem -->', await read('quay/emblem.html'))
const style = [
  await read('quay/style.css'),
  await read('../studies/bidi-hud/fixtures.css'),
  await read('quay/exhibits.css'),
].join('\n')
const signs = 'raw sender auto ltr sign queue MN NM MM NN unknown'
const screens = [
  {
    name: 'route', output: 'index', description: 'mission', article: 'tree/main/studies/bidi-hud/',
    words: signs + ' rawHint senderHint autoHint ltrHint signHint queueHint useRaw useSign' +
      ' readingL readingR plate matched missM missN step restart camera zoom',
  },
  {
    name: 'pair', output: 'compare', description: 'promptPairs',
    article: 'blob/main/studies/bidi-hud/method.md',
    words: signs + ' headingPairs case sequence readingL readingR',
  },
  {
    name: 'time', output: 'clock', description: 'promptTime',
    article: 'blob/main/studies/bidi-hud/clock.md',
    words: 'headingTime seconds european indic extended tight spaces padding parts hyphen reading' +
      ' correct swapped hidden unknown',
  },
]
const used = new Set()
if (!check) await mkdir(file('../docs/quay/'), { recursive: true })
for (const { name, output, article, words, description } of screens) {
  const parts = (await read('quay/' + name + '.html')).split('<!-- split -->')
  assert.equal(parts.length, 2)
  const heading = 'Signal Quay · Realism Lab'
  const title = name === 'route' ? heading : catalog.en[name] + ' · ' + heading
  const view = frame
    .replace('<!-- title -->', title)
    .replace('<!-- description -->', catalog.en[description])
    .replace('<!-- screen -->', name)
    .replace('<!-- tools -->', parts[0].trim())
    .replace('<!-- exhibit -->', parts[1].trim())
    .replace('<!-- research -->', root + article)
    .replace(/\[\[(\w+)\]\]/g, (_, id) =>
      '<svg class="ic" aria-hidden="true"><use href="#i-' + id + '"/></svg>')
  const ids = [...view.matchAll(/\sid="([^"]+)"/g)].map((v) => v[1])
  assert.equal(ids.length, new Set(ids).size, name + ' duplicate ID')
  for (const [, id] of view.matchAll(/<use href="#([^"]+)"/g)) assert.ok(ids.includes(id), id)
  const keys = new Set(['name', description, 'english', 'arabic', 'hebrew', ...words.split(' ')])
  for (const [, key] of view.matchAll(/data-(?:t|label)="([^"]+)"/g)) keys.add(key)
  for (const key of keys) {
    assert.ok(catalog.en[key], key)
    used.add(key)
  }
  const copy = {}
  for (const tag of tags) copy[tag] = Object.fromEntries([...keys].map((key) => [key, catalog[tag][key]]))
  const bundle = await build({
    entryPoints: [fileURLToPath(file('quay/' + name + '.mjs'))],
    absWorkingDir: fileURLToPath(file('../')),
    format: 'iife', target: 'es2022', charset: 'utf8', bundle: true, write: false,
    define: { __QUAY_TEXT__: JSON.stringify(copy) },
  })
  const js = bundle.outputFiles[0].text
  assert.doesNotMatch(js, /<\/script/i)
  assert.doesNotMatch(style, /@import|url\s*\(|<\/style/i)
  const html = view.replace('/* style */', () => style).replace('/* program */', () => js)
  assert.ok(Buffer.from(html).subarray(0, 1024).includes('<meta charset="utf-8">'))
  const path = '../docs/quay/' + output + '.html'
  if (check) assert.ok((await read(path)) === html, path + ' differs')
  else await writeFile(file(path), html, 'utf8')
  console.log(check ? 'Verified' : 'Built', path, tags.length, 'languages,', Buffer.byteLength(html), 'bytes')
}
assert.deepEqual(used, new Set(Object.keys(catalog.en)), 'Unused translation')
