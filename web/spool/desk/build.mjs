/** Generate the same single offline file for the skill and the hosted table. */
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { build } from 'esbuild'

const uri = name => new URL(name, import.meta.url)
const read = async name => (await readFile(uri(name), 'utf8')).replaceAll('\r\n', '\n')
const fill = (s, slot, source) => {
  assert.equal(s.split(slot).length, 2, slot)
  return s.replace(slot, () => source)
}
const languages = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'de', 'es', 'pt-BR', 'fr']
const catalog = {}
const tokens = s => (s.match(/\{\w+\}/g) || []).sort()
for (const tag of languages) {
  const edition = catalog[tag] = JSON.parse(await read('text/' + tag + '.json'))
  assert.deepEqual(Object.keys(edition), Object.keys(catalog.en), tag)
  for (const [key, text] of Object.entries(edition)) {
    const id = tag + '/' + key
    assert.ok(typeof text === 'string' && text && text.trim() === text && text === text.normalize('NFC'), id)
    assert.doesNotMatch(text, /[<>\u0000-\u001f\ufffd]/, id)
    assert.deepEqual(tokens(text), tokens(catalog.en[key]), id)
  }
}
let html = await read('index.html')
const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), m => m[1])
assert.equal(new Set(ids).size, ids.length, 'Duplicate ID')
for (const [, key] of html.matchAll(/data-(?:label|tip|t)="([^"]+)"/g)) assert.ok(catalog.en[key], key)
for (const [, name] of html.matchAll(/<use href="#([^"]+)"/g)) assert.ok(ids.includes(name), name)
for (const [, name] of html.matchAll(/\bfor="([^"]+)"/g)) assert.ok(ids.includes(name), name)
const options = languages.map(tag =>
  '<option lang="' + tag + '" value="' + tag + '">' + catalog[tag].name + '</option>').join('')
html = fill(html, '<!-- languages -->', options)

const dependencies = '../../../node_modules/'
const fonts = dependencies + '@fontsource-variable/'
const three = JSON.parse(await read(dependencies + 'three/package.json'))
assert.equal(three.version, '0.180.0')
const notices = [
  'Spool • Built by web/spool/desk/build.mjs',
  'Original artwork and writing by Realism Lab contributors under CC BY 4.0.',
  'https://creativecommons.org/licenses/by/4.0/',
  'https://github.com/dlcksghl159/realism-lab',
  (await read('../../../LICENSE')).trim(),
  'Three.js r180\n' + (await read(dependencies + 'three/LICENSE')).trim(),
]
let style = await read('style.css')
for (const [slot, name, variant] of [
  ['__FRAUNCES__', 'fraunces', 'opsz-italic'],
  ['__INSTRUMENT__', 'instrument-sans', 'wght-normal'],
]) {
  const path = fonts + name + '/'
  const file = uri(path + 'files/' + name + '-latin-' + variant + '.woff2')
  style = fill(style, slot, (await readFile(file)).toString('base64'))
  notices.push((await read(path + 'LICENSE')).trim())
}
const license = notices.join('\n\n')
assert.doesNotMatch(license, /-->/)
html = fill(html, '<!-- notices -->', '<!--\n' + license + '\n-->')
html = fill(html, '/* style */', style)
const output = await build({
  entryPoints: [fileURLToPath(uri('app.mjs'))],
  absWorkingDir: fileURLToPath(uri('../../../')),
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2022',
  charset: 'utf8',
  minify: true,
  write: false,
  legalComments: 'none',
  define: { __SPOOL_WORDS__: JSON.stringify(catalog) },
})
const js = output.outputFiles[0].text
assert.doesNotMatch(js, /<\/script/i)
html = fill(html, '/* app */', js)
assert.doesNotMatch(html, /(?:<script[^>]+src|(?:src|href)="(?:https?:|\/\/)|url\(\s*['"]?(?:https?:|\/\/))/i)
const size = Buffer.byteLength(html)
assert.ok(size <= 1100000, 'Spool exceeds 1.1 MB')
const check = process.argv.includes('--check')
for (const target of ['../../../docs/spool/index.html', '../../../skills/realism-lab/scripts/spool.html']) {
  if (check) assert.ok((await read(target)) === html, 'Rebuild ' + target)
  else {
    await mkdir(new URL('./', uri(target)), { recursive: true })
    await writeFile(uri(target), html)
  }
}
console.log(check ? 'Verified' : 'Built', 'Spool,', languages.length, 'languages,', size, 'bytes')
