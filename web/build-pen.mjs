/** Install and serve the same self-contained comparison. */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
const url = (path) => new URL(path, import.meta.url)
const read = async (file) => (await readFile(url(file), 'utf8')).replaceAll('\r\n', '\n')
const json = async (file) => JSON.parse(await read(file))
const verify = process.argv.includes('--check')
const names = Object.keys(await json('reed/editions.json'))
const pages = await json('pen/words.json')
assert.deepEqual(Object.keys(pages), names)
const catalog = {}
const tokens = (s) => (s.match(/\{\w+\}/g) || []).sort()
for (const tag of names) {
  const texts = pages[tag]
  const { name } = await json('reed/words/' + tag + '.json')
  assert.equal(typeof name, 'string')
  catalog[tag] = { name, ...texts }
  assert.deepEqual(Object.keys(catalog[tag]), Object.keys(catalog.en))
  for (const [key, s] of Object.entries(catalog[tag])) {
    const id = tag + '/' + key
    assert.ok(s && s === s.trim() && s.normalize('NFC') === s, id)
    assert.doesNotMatch(s, /[<>\u0000-\u001f\ufffd]/, id)
    assert.deepEqual(tokens(s), tokens(catalog.en[key]), id)
  }
}
const source = await read('pen/index.html')
const ids = [...source.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
assert.equal(new Set(ids).size, ids.length, 'Duplicate HTML or SVG id')
for (const [, icon] of source.matchAll(/<use href="#([^"]+)"/g)) assert.ok(ids.includes(icon), icon)
for (const [, key] of source.matchAll(/data-(?:label|t)="([^"]+)"/g)) assert.ok(key in catalog.en, key)
for (const [elem] of source.matchAll(/<[^>]+data-label="[^"]+"[^>]*>/g))
  assert.match(elem, / id="[^"]+"/)
const bundle = await build({
  entryPoints: [fileURLToPath(url('pen/app.mjs'))],
  absWorkingDir: fileURLToPath(url('../')),

  format: 'iife',
  target: 'es2022',
  charset: 'utf8',
  write: false,
  bundle: true,
  define: { __PEN_WORDS__: JSON.stringify(catalog) },
})
const js = bundle.outputFiles[0].text
const css = await read('pen/pen.css')
const license =
  'Built by web/build-pen.mjs. Pen turns illustrations CC BY 4.0 by Realism Lab contributors.\nhttps://creativecommons.org/licenses/by/4.0/\nhttps://github.com/dlcksghl159/realism-lab\n' +
  (await read('../LICENSE')).trim()
const html = source
  .replace('<meta charset="utf-8">', (s) => s + '\n<!-- ' + license + '\n-->')
  .replace('/* layout */', () => css)
  .replace('/* program */', () => js)
assert.doesNotMatch(js, /<\/script/i)
for (const name of ['../docs/pen/index.html', '../skills/realism-lab/scripts/pen.html']) {
  if (verify) assert.ok((await read(name)) === html, name)
  else {
    await mkdir(new URL('./', url(name)), { recursive: true })
    await writeFile(url(name), html)
  }
}
console.log(
  verify ? 'Verified' : 'Built',
  'Pen turns',
  names.length,
  'languages,',
  Buffer.byteLength(html),
  'bytes',
)
