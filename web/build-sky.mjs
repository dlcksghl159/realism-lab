/** Bundle a static Pages edition and one offline camera without third-party runtime code. */
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const path = (p) => new URL(p, import.meta.url)
const read = async (p) => (await readFile(path(p), 'utf8')).replaceAll('\r\n', '\n')
const json = async (p) => JSON.parse(await read(p))
const verify = process.argv.includes('--check')
assert.equal(process.argv.length, verify ? 3 : 2)
const html = await read('sky/index.html')
const keys = Object.keys(await json('reed/editions.json'))
const words = {}
const tokens = (x) => (x.match(/\{\w+\}/g) || []).sort()
for (const lang of keys) {
  const { language, name } = await json('reed/words/' + lang + '.json')
  const body = await json('sky/words/' + lang + '.json')
  words[lang] = { language, name, ...body }
  assert.deepEqual(Object.keys(words[lang]), Object.keys(words.en))
  for (const [k, v] of Object.entries(words[lang])) {
    assert(
      typeof v === 'string' && v.length > 0 && v.trim() === v && v.normalize('NFC') === v,
      lang + '/' + k,
    )
    assert(!/[<>\u0000-\u001f\ufffd]/.test(v), lang + '/' + k)
    assert.deepEqual(tokens(v), tokens(words.en[k]), lang + '/' + k)
  }
}
const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1])
assert.equal(ids.length, new Set(ids).size)
for (const [, name] of html.matchAll(/<use href="#([^"]+)"/g)) assert(ids.includes(name), name)
for (const [, key] of html.matchAll(/data-(?:t|a)="([^"]+)"/g)) assert(key in words.en, key)
const { outputFiles } = await build({
  absWorkingDir: fileURLToPath(path('../')),
  entryPoints: ['web/sky/app.mjs'],
  write: false,
  bundle: true,
  format: 'iife',
  charset: 'utf8',
  target: 'es2022',
  loader: { '.frag': 'text', '.svg': 'dataurl', '.webp': 'dataurl' },
  define: { __SKY__: JSON.stringify(words) },
  minify: true,
  legalComments: 'inline',
})
const script = outputFiles[0].text
assert.doesNotMatch(script, /<\/script/i)
const notice =
  'Kites at Dusk by Realism Lab contributors. Code under MIT. Original artwork, game text and studies CC BY 4.0.\n' +
  'https://github.com/dlcksghl159/realism-lab\nhttps://creativecommons.org/licenses/by/4.0/\n' +
  (await read('../LICENSE')).trim()
const css = await read('sky/sky.css')
const font = (name, src, weight) =>
  '@font-face{font-family:' +
  name +
  ';src:url("../fonts/' +
  src +
  '.woff2") format("woff2");font-weight:' +
  weight +
  ';font-display:swap}'
const faces =
  font('SkyText', 'instrument', '400 700') +
  font('SkyTitle', 'fraunces', '100 900') +
  font('SkyKorean', 'pretendard', '100 900')
for (const [file, fonts] of [
  ['../docs/sky/index.html', faces],
  ['../skills/realism-lab/scripts/sky.html', ''],
]) {
  const page = html
    .replace('<meta charset="utf-8">', (match) => match + '\n<!-- ' + notice + '\n-->')
    .replace('/* styles */', () => css.replace('/* type */', fonts))
    .replace('/* app */', () => script)
  if (verify) assert((await read(file)) === page, 'Rebuild ' + file)
  else {
    await mkdir(new URL('.', path(file)), { recursive: true })
    await writeFile(path(file), page)
  }
  console.log(file, Object.keys(words).length, 'languages', Buffer.byteLength(page), 'bytes')
}
