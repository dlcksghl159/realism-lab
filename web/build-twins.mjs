/** Check or build the two Twin Lights copies with the same local trial. */
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'

const here = (path) => new URL(path, import.meta.url)
const text = async (p) => (await readFile(here(p), 'utf8')).replaceAll('\r\n', '\n')
const editions = JSON.parse(await text('twins/words.json'))
const check = process.argv.includes('--check')
const tags = Object.keys(JSON.parse(await text('reed/editions.json')))
assert.deepEqual(Object.keys(editions).sort(), [...tags].sort())
const keys = Object.keys(editions.en)
const fields = (s) => (s.match(/\{\w+\}/g) || []).sort()
for (const tag of Object.keys(editions)) {
  const values = editions[tag]
  assert(tags.includes(tag))
  assert.deepEqual(Object.keys(values), keys)
  for (const [key, s] of Object.entries(values)) {
    assert(s && s === s.trim() && s.normalize('NFC') === s, tag + '/' + key)
    assert.doesNotMatch(s, /[<>\u0000-\u001f\ufffd]/)
    assert.deepEqual(fields(s), fields(editions.en[key]))
  }
}
const words = {}
for (const lang of tags) {
  const { name, language } = JSON.parse(await text('reed/words/' + lang + '.json'))
  words[lang] = { ...editions[lang], name, language }
}
const program = (
  await build({
    absWorkingDir: fileURLToPath(here('../')),
    entryPoints: ['web/twins/app.mjs'],
    format: 'iife',
    target: 'es2022',
    charset: 'utf8',
    write: false,
    bundle: true,
    minify: true,
    legalComments: 'inline',
    define: { __TWINS_WORDS__: JSON.stringify(words) },
  })
).outputFiles[0].text
assert.doesNotMatch(program, /<\/script/i)
const style = await text('twins/harbor.css')
const markup = await text('twins/index.html')
const labels = [...markup.matchAll(/data-[ta]="([^"]+)"/g)].map((m) => m[1])
assert(labels.every((key) => keys.includes(key)))
const fonts = [
  ['BeaconText', 'instrument', '400 700'],
  ['BeaconTitle', 'fraunces', '100 900'],
]
  .map(
    ([family, file, weight]) =>
      '@font-face{font-family:' +
      family +
      ';src:url("../fonts/' +
      file +
      '.woff2") format("woff2");font-weight:' +
      weight +
      ';font-display:swap}',
  )
  .join('\n')
const cjk = { ko: 'kr', ja: 'jp', 'zh-Hans': 'sc', 'zh-Hant': 'tc' }
const regional = async (pages) => {
  const blocks = []
  for (const [code, region] of Object.entries(cjk)) {
    for (const name of ['Coast', 'Beacon']) {
      const filename = 'reed-' + region + '-' + name.toLowerCase() + '.woff2'
      const f = await readFile(here('../docs/fonts/' + filename))
      const url = pages ? '../fonts/' + filename : 'data:font/woff2;base64,' + f.toString('base64')
      blocks.push(
        '@font-face{font-family:' +
          name +
          region +
          ';src:url("' +
          url +
          '") format("woff2");font-weight:400 750;font-display:swap;unicode-range:U+2E80-FFFF}',
      )
    }
    blocks.push(
      'html[lang="' +
        code +
        '"]{--letters:Coast' +
        region +
        ';--headline:Beacon' +
        region +
        '} option[lang="' +
        code +
        '"]{font-family:BeaconText,Coast' +
        region +
        ',system-ui,sans-serif}',
    )
  }
  return blocks.join('\n')
}
const note =
  'Twin Lights by Realism Lab contributors. Code is MIT. Art and writing CC BY 4.0.\n' +
  'https://github.com/dlcksghl159/realism-lab\nhttps://creativecommons.org/licenses/by/4.0/\n' +
  (await text('../LICENSE')).trim() +
  '\n\n' +
  (await text('../docs/fonts/reed-license.txt')).trim()
for (const [path, pages] of [
  ['../docs/bearings/index.html', true],
  ['../skills/realism-lab/scripts/twins.html', false],
]) {
  const regionalFaces = await regional(pages)
  const body = markup
    .replace('<meta charset="utf-8">', (s) => s + '\n<!-- ' + note + '\n-->')
    .replace('/* css */', () =>
      style.replace('/* type */', () => (pages ? fonts : '') + '\n' + regionalFaces),
    )
    .replace('/* app */', () => program)
  if (check) assert((await text(path)) === body, 'Rebuild ' + path)
  else {
    await mkdir(new URL('./', here(path)), { recursive: true })
    await writeFile(here(path), body)
  }
  console.log(
    check ? 'Verified' : 'Built',
    path,
    Buffer.byteLength(body),
    'bytes',
    Object.keys(words).length,
    'editions',
  )
}
