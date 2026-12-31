/** Bundle one network-independent desk for Pages and the installed skill. */
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const path = (s) => new URL(s, import.meta.url)
const read = async (s) => (await readFile(path(s), 'utf8')).replaceAll('\r\n', '\n')
const verify = process.argv.includes('--check')
assert.equal(process.argv.length, verify ? 3 : 2)
const tags = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'de', 'es', 'pt-BR', 'fr']
const words = {}
const fields = (s) => (s.match(/\{\w+\}/g) || []).sort()
for (const tag of tags) {
  const row = words[tag] = JSON.parse(await read('text/' + tag + '.json'))
  assert.deepEqual(Object.keys(row), Object.keys(words.en), tag)
  for (const [k, v] of Object.entries(row)) {
    const label = tag + '/' + k
    assert(typeof v === 'string' && v && v === v.trim() && v === v.normalize('NFC'), label)
    assert(!/[<>\u0000-\u001f\ufffd]/.test(v), label)
    assert.deepEqual(fields(v), fields(words.en[k]), label)
  }
}
const html = await read('page.html')
const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
assert.equal(ids.length, new Set(ids).size)
for (const [, id] of html.matchAll(/<use href="#([^"]+)"/g)) assert(ids.includes(id), id)
for (const [, k] of html.matchAll(/data-(?:t|tip|label)="(\w+)"/g)) assert(Object.hasOwn(words.en, k), k)
const langs = tags.map((tag) =>
  '<option lang="' + tag + '" value="' + tag + '">' + words[tag].name + '</option>',
).join('')

const packed = await build({
  absWorkingDir: fileURLToPath(path('../../../')),
  entryPoints: ['web/chime/desk/page.mjs'],
  bundle: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8',
  define: { __CHIME__: JSON.stringify(words) },
  legalComments: 'inline',
})
const js = packed.outputFiles[0].text
assert.doesNotMatch(js, /<\/script/i)
const fonts = [['Instrument Sans', 'instrument', '400 700'], ['Cormorant Garamond', 'cormorant', '300 700']]
let type = '', notice = 'Chime by Realism Lab contributors. Software MIT. Original illustration, effects and writing CC BY 4.0.\n' +
  'https://github.com/dlcksghl159/realism-lab\nhttps://creativecommons.org/licenses/by/4.0/\n\n' +
  (await read('../../../LICENSE')).trim()
for (const [name, id, weight] of fonts) {
  const font = '../../../docs/fonts/' + id
  const data = (await readFile(path(font + '.woff2'))).toString('base64')
  type += '@font-face{font-family:"' + name + '";src:url("data:font/woff2;base64,' + data +
    '") format("woff2");font-weight:' + weight + ';font-display:swap}\n'
  notice += '\n\n' + name + '\n' + (await read(font + '-license.txt')).trim()
}
assert(!notice.includes('-->'))
let out = html
for (const [slot, body] of [
  ['<!-- credits -->', '<!--\n' + notice + '\n-->'],
  ['<!-- languages -->', langs],
  ['/* design */', type + await read('page.css')],
  ['/* source */', js],
]) {
  assert.equal(out.split(slot).length, 2)
  out = out.replace(slot, () => body)
}
assert(Buffer.byteLength(out) <= 450000)
for (const dest of ['../../../docs/chime/index.html', '../../../skills/realism-lab/scripts/chime.html']) {
  if (verify) assert((await read(dest)) === out, 'Rebuild ' + dest)
  else {
    await mkdir(new URL('.', path(dest)), { recursive: true })
    await writeFile(path(dest), out)
  }
}
console.log('Chime,', tags.length, 'languages, both copies', Buffer.byteLength(out), 'bytes')
