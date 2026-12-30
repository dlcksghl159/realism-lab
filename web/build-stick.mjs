/** Build the offline instrument and the identical Pages copy. */
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'
import { build } from 'esbuild'

const url = (path) => new URL(path, import.meta.url)
const read = async (name) => (await readFile(url(name), 'utf8')).replaceAll('\r\n', '\n')
const verify = process.argv.includes('--check')
const tags = Object.keys(JSON.parse(await read('reed/editions.json')))
const files = (await readdir(url('look/i18n/'))).filter((file) => file.endsWith('.json'))
assert.deepEqual(new Set(files), new Set(tags.map((tag) => tag + '.json')))
const catalog = {}
const tokens = (s) => (s.match(/\{\w+\}/g) || []).sort()
for (const tag of tags) {
  const { name } = JSON.parse(await read('reed/words/' + tag + '.json'))
  const words = JSON.parse(await read('look/i18n/' + tag + '.json'))
  catalog[tag] = { name, ...words }
  assert.deepEqual(Object.keys(catalog[tag]), Object.keys(catalog.en), tag)
  for (const [key, s] of Object.entries(catalog[tag])) {
    const id = tag + '/' + key
    assert.ok(s && s === s.trim() && s.normalize('NFC') === s, id)
    assert.doesNotMatch(s, /[<>\u0000-\u001f\ufffd]/, id)
    assert.deepEqual(tokens(s), tokens(catalog.en[key]), id)
  }
}
const source = await read('look/index.html')
for (const [, key] of source.matchAll(/data-(?:t|label|manual)="([^"]+)"/g)) {
  assert.ok(Object.hasOwn(catalog.en, key), key)
}
const options = await build({
  entryPoints: [fileURLToPath(url('look/panel.js'))],
  write: false,
  bundle: true,
  format: 'iife',
  target: 'es2022',
  charset: 'utf8',
  absWorkingDir: fileURLToPath(url('../')),
  define: { __STICK_TEXT__: JSON.stringify(catalog) },
})
const css = await read('look/panel.css')
const script = options.outputFiles[0].text
assert.doesNotMatch(script, /<\/script/i)
const license = await read('../LICENSE')
const html = source
  .replace(
    '<html lang="en">',
    () =>
      '<html lang="en">\n<!-- Built by web/build-stick.mjs.\nhttps://github.com/dlcksghl159/realism-lab\n' +
      license.trim() +
      '\n-->',
  )
  .replace('/* layout */', () => css)
  .replace('/* program */', () => script)
assert.ok(html.includes('box-sizing') && html.includes(script))
for (const path of ['../docs/look/index.html', '../skills/realism-lab/scripts/stick.html']) {
  if (verify) assert.ok((await read(path)) === html, path)
  else {
    await mkdir(url(path + '/..'), { recursive: true })
    await writeFile(url(path), html)
  }
}
console.log(
  verify ? 'Verified' : 'Built',
  'Stick Check',
  tags.length,
  'languages,',
  Buffer.byteLength(html),
  'bytes including the license',
)
