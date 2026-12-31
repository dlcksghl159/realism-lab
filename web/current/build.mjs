import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
const uri = (s) => new URL(s, import.meta.url)
const read = async (s) => (await readFile(uri(s), 'utf8')).replaceAll('\r\n', '\n')
const tags = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'fr', 'de', 'es', 'pt-BR']
const pack = await build({
  entryPoints: [fileURLToPath(uri('entry.mjs'))],
  bundle: true,
  format: 'iife',
  globalName: 'Tide',
  platform: 'browser',
  target: 'es2022',
  minify: true,
  legalComments: 'none',
  write: false,
})
const art = pack.outputFiles[0].text
const [html, baseCss, app] = await Promise.all(['page.html', 'page.css', 'page.mjs'].map(read))
const texts = {}
const holes = (s) => [...s.matchAll(/\{\w+\}/g)].map((m) => m[0]).sort()
for (const locale of tags) {
  const row = (texts[locale] = JSON.parse(await read('text/' + locale + '.json')))
  assert.deepEqual(Object.keys(row), Object.keys(texts.en))
  for (const [k, v] of Object.entries(row)) {
    assert.ok(typeof v === 'string' && v.trim() && !/[<>]/.test(v), locale + ' ' + k)
    assert.deepEqual(holes(v), holes(texts.en[k]))
  }
}
for (const m of html.matchAll(/data-(?:t|tip|label)="(\w+)"/g))
  assert.ok(Object.hasOwn(texts.en, m[1]), m[1])
const mark = (s, slot, v) => {
  assert.equal(s.split(slot).length, 2)
  return s.replace(slot, () => v)
}
let css = baseCss
for (const [slot, name] of [
  ['sans', 'instrument'],
  ['serif', 'cormorant'],
]) {
  const p = '../../docs/fonts/' + name
  const font = await readFile(uri(p + '.woff2'))
  const license = await read(p + '-license.txt')
  assert.ok(license.includes('SIL OPEN FONT LICENSE') && !license.includes('*/'))
  css = '/* ' + name + '\n' + license + '*/\n' + mark(css, '__' + slot + '__', font.toString('base64'))
}
const opts = tags
  .map((tag) => '<option value="' + tag + '" lang="' + tag + '">' + texts[tag].name + '</option>')
  .join('')
const js =
  ';(()=>{\n"use strict"\n' +
  art +
  '\n' +
  mark(app, '__TRANSLATIONS__', JSON.stringify(texts)) +
  '\n})()'
assert.ok(!/<\/script/i.test(js))
const out = mark(mark(mark(html, '<!-- languages -->', opts), '/* design */', css), '/* source */', js)
assert.ok(Buffer.byteLength(out) < 240000)
for (const path of ['../../docs/current/index.html', '../../skills/realism-lab/scripts/current.html']) {
  if (process.argv.includes('--check')) assert.ok((await read(path)) === out, 'Rebuild ' + path)
  else await writeFile(uri(path), out)
}
console.log(
  tags.length,
  'editions,',
  art.length,
  'renderer bytes,',
  Buffer.byteLength(out),
  'total bytes',
)
