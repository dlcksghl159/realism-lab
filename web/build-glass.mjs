/** Build a local file and a Pages edition. Both run the same code and need no network to play. */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
const file = (name) => new URL(name, import.meta.url)
const read = async (name) => (await readFile(file(name), 'utf8')).replaceAll('\r\n', '\n')
const json = async (name) => JSON.parse(await read(name))
const verify = process.argv.includes('--check')
const tags = Object.keys(await json('reed/editions.json'))
const catalog = {}
const filmWords = await json('glass/film/words.json')
const tokens = (s) => (s.match(/\{\w+\}/g) || []).sort()
for (const tag of tags) {
  const { name, short, language } = await json('reed/words/' + tag + '.json')
  const entries = await json('glass/words/' + tag + '.json')
  catalog[tag] = { name, short, language, ...entries, film: filmWords[tag].watch }
  assert.deepEqual(Object.keys(catalog[tag]), Object.keys(catalog.en))
  for (const [key, s] of Object.entries(catalog[tag])) {
    const desc = tag + '/' + key
    assert.equal(typeof s, 'string', desc)
    assert.ok(s && s === s.trim() && s.normalize('NFC') === s, desc)
    assert.doesNotMatch(s, /[<>\u0000-\u001f\ufffd]/, desc)
    assert.deepEqual(tokens(s), tokens(catalog.en[key]), desc)
  }
}
const html = await read('glass/index.html')
const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1])
assert.equal(new Set(ids).size, ids.length)
for (const [, id] of html.matchAll(/<use (?:id="[^"]+" )?href="#([^"]+)"/g))
  assert.ok(ids.includes(id), id)
for (const [, key] of html.matchAll(/data-(?:t|a)="([^"]+)"/g)) assert.ok(key in catalog.en, key)
const result = await build({
  absWorkingDir: fileURLToPath(file('../')),
  entryPoints: ['web/glass/app.mjs'],
  format: 'iife',
  target: 'es2022',
  charset: 'utf8',
  loader: { '.vert': 'text', '.frag': 'text' },
  define: { __GLASS_WORDS__: JSON.stringify(catalog) },
  write: false,
  bundle: true,
  minify: true,
  legalComments: 'inline',
})
const script = result.outputFiles[0].text
assert.doesNotMatch(script, /<\/script/i)
const styles = await read('glass/glass.css')
const face = (family, path, weight) =>
  '@font-face{font-family:' +
  family +
  ';src:url("../fonts/' +
  path +
  '.woff2") format("woff2");font-weight:' +
  weight +
  ';font-display:swap}'
const fonts =
  face('GText', 'instrument', '400 700') +
  face('GDisplay', 'fraunces', '100 900') +
  face('GKo', 'pretendard', '100 900')
const note =
  'Glasshouse by Realism Lab contributors. Code under MIT. Original art, writing and studies CC BY 4.0.\n' +
  'https://github.com/dlcksghl159/realism-lab\nhttps://creativecommons.org/licenses/by/4.0/\n' +
  (await read('../LICENSE')).trim() +
  '\n\n' +
  (await read('../docs/live/THREE-LICENSE.txt')).trim()
for (const [target, web] of [
  ['../docs/glass/index.html', true],
  ['../skills/realism-lab/scripts/glass.html', false],
]) {
  const css = styles.replace('/* type */', () => (web ? fonts : ''))
  const out = html
    .replace('<meta charset="utf-8">', (s) => s + '\n<!-- ' + note + '\n-->')
    .replace('/* sheet */', () => css)
    .replace('/* program */', () => script)
  if (verify) assert.equal((await read(target)) === out, true, 'Rebuild ' + target)
  else {
    await mkdir(new URL('./', file(target)), { recursive: true })
    await writeFile(file(target), out)
  }
  console.log(
    verify ? 'Verified' : 'Wrote',
    target,
    Buffer.byteLength(out),
    'bytes',
    tags.length,
    'editions',
  )
}
