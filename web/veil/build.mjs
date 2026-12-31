/** Inline the railway, both views, stripe experiment and nine translations for the site and skill. */
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const path = (name) => new URL(name, import.meta.url)
const read = async (f) => (await readFile(path(f), 'utf8')).replaceAll('\r\n', '\n')
const tags = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'fr', 'de', 'es', 'pt-BR']
const texts = {}
const fields = (s) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort()
const [html, css, shore, road, bands, route, logic] = await Promise.all(
  [
    'page.html',
    'page.css',
    'shore/side.mjs',
    'harbor/road.mjs',
    '../../studies/veil/bands.mjs',
    'route.mjs',
    'page.mjs',
  ].map(read),
)
for (let tag of tags) {
  const t = (texts[tag] = JSON.parse(await read('text/' + tag + '.json')))
  assert.deepEqual(Object.keys(t), Object.keys(texts.en), tag)
  for (let [k, v] of Object.entries(t)) {
    assert.ok(v && typeof v === 'string' && !/[<>]/.test(v), tag + ' ' + k)
    assert.deepEqual(fields(v), fields(texts.en[k]), tag + ' ' + k)
  }
}
for (let m of html.matchAll(/data-(?:t|label|tip)="(\w+)"/g))
  assert.ok(Object.hasOwn(texts.en, m[1]), m[1])
const langs = tags
  .map((tag) => '<option lang="' + tag + '" value="' + tag + '">' + texts[tag].name + '</option>')
  .join('')
const joined = (src) => src.replace(/^export /gm, '')
const isolated = (src, expose) =>
  'const {' + expose + '}=(()=>{\n' + joined(src) + '\nreturn {' + expose + '}})()\n'
const scene =
  isolated(shore, 'createShore') +
  isolated(road, 'createHarbor') +
  isolated(bands, 'makeBands') +
  joined(route)
assert.ok(!/^\s*(import|export)\s/m.test(scene))
const body =
  ';(()=>{\n"use strict"\n' +
  scene +
  '\n' +
  logic.replace('__TRANSLATIONS__', () => JSON.stringify(texts)) +
  '\n})()'
assert.ok(!body.includes('</script>'))
const out = html
  .replace('<!-- languages -->', () => langs)
  .replace('/* design */', () => css)
  .replace('/* source */', () => body)
assert.ok(Buffer.byteLength(out) < 330000)
for (let dest of ['../../docs/veil/index.html', '../../skills/realism-lab/scripts/veil.html']) {
  if (process.argv.includes('--check')) assert.ok((await read(dest)) === out, 'Rebuild ' + dest)
  else await writeFile(path(dest), out)
}
console.log(tags.length, 'languages, both copies', Buffer.byteLength(out), 'bytes')
