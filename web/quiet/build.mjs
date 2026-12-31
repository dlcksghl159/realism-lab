/** A single page, including translations, so the first showing has no dependencies on JS hosting. */
import assert from 'node:assert/strict'
import { readFile, writeFile, stat } from 'node:fs/promises'
const root = new URL('./', import.meta.url)
const read = async (path) => readFile(new URL(path, root), 'utf8')
let [html, css, js, data] = await Promise.all(
  ['page.html', 'page.css', 'page.mjs', 'words.json'].map(read),
)
const words = JSON.parse(data)
const regions = { ko: 'kr', ja: 'jp', 'zh-Hans': 'sc', 'zh-Hant': 'tc' }
const languages = Object.keys(words)
assert.equal(languages.length, 9)
for (const tag of languages) {
  assert.match(tag, /^[a-z]{2}(-[A-Za-z]+)?$/)
  assert.deepEqual(Object.keys(words[tag]), Object.keys(words.en))
  assert.ok(Object.values(words[tag]).every((q) => q && typeof q === 'string' && !/[<>]/.test(q)))
  const name = tag === 'en' ? 'index' : 'index.' + tag
  assert.ok((await stat(new URL('../../docs/' + name + '.html', root))).size > 100)
}
const labels = languages
  .map((tag) => '<option lang="' + tag + '" value="' + tag + '">' + words[tag].name + '</option>')
  .join('')
const faces = Object.entries(regions).map(
  ([tag, region]) =>
    '@font-face{font-family:Satin' +
    region +
    ';src:url(../fonts/reed-' +
    region +
    '-satin.woff2) format("woff2");font-display:swap;unicode-range:U+2E80-FFFF}' +
    'body:lang(' +
    tag +
    '),option[lang="' +
    tag +
    '"]{--face:Case,Satin' +
    region +
    ';font-family:var(--face),system-ui,sans-serif}',
)
assert.ok(
  html.includes('<!-- names -->') && html.includes('/* quiet */') && html.includes('/* show */'),
)
assert.ok(js.includes('__WORDS__') && css.includes('/* scripts */'))
const script = ';(()=>{\n"use strict"\n' + js.replace('__WORDS__', () => data) + '\n})()'
assert.ok(!script.includes('</script'))
const output = html
  .replace('<!-- names -->', labels)
  .replace('/* quiet */', () => css.replace('/* scripts */', faces.join('\n')))
  .replace('/* show */', () => script)
const dest = '../../docs/quiet/index.html'
if (process.argv.includes('--check')) assert.ok((await read(dest)) === output, 'Rebuild web/quiet')
else await writeFile(new URL(dest, root), output)
console.log('Thimble ·', languages.length, 'languages,', Buffer.byteLength(output), 'bytes')
