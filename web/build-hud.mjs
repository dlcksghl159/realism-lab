/** A single local file with no network dependencies. */
import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
const url = (path) => new URL(path, import.meta.url)
const read = async (file) => (await readFile(url(file), 'utf8')).replaceAll('\r\n', '\n')
const json = async (file) => JSON.parse(await read(file))
const verify = process.argv.includes('--check')
const data = await json('../studies/hud/sample.json')
const names = Object.keys(await json('reed/editions.json'))
const available = (await readdir(url('hud/i18n/')))
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.slice(0, -5))
assert.deepEqual(new Set(names), new Set(available))
const catalog = {}
const tokens = (s) => (s.match(/\{\w+\}/g) || []).sort()
for (const tag of names) {
  const texts = await json('hud/i18n/' + tag + '.json')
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
const items = await Promise.all(
  data.poses.map(
    async ({ key }) =>
      'data:image/webp;base64,' +
      (await readFile(url('../studies/hud/' + key + '.webp'))).toString('base64'),
  ),
)
const source = await read('hud/index.html')
const ids = [...source.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
assert.equal(new Set(ids).size, ids.length, 'Duplicate HTML or SVG id')
for (const [, icon] of source.matchAll(/data-icon="([^"]+)"/g))
  assert.ok(ids.includes('glyph-' + icon), icon)
for (const [, key] of source.matchAll(/data-(?:label|t)="([^"]+)"/g))
  assert.ok(key in catalog.en, key)
const bundle = await build({
  entryPoints: [fileURLToPath(url('hud/hud.js'))],
  absWorkingDir: fileURLToPath(url('../')),
  format: 'iife',
  target: 'es2022',
  charset: 'utf8',
  write: false,
  bundle: true,
  define: {
    __HUD_TEXT__: JSON.stringify(catalog),
    __HUD_STUDY__: JSON.stringify({ data: { ...data, margin: 6 }, items }),
  },
})
const js = bundle.outputFiles[0].text
const css = await read('hud/hud.css')
const license =
  'Built by web/build-hud.mjs. Reedlight examples CC BY 4.0 by Realism Lab contributors.\nhttps://creativecommons.org/licenses/by/4.0/\nhttps://github.com/dlcksghl159/realism-lab\n' +
  (await read('../LICENSE')).trim()
const html = source
  .replace('<html lang="en">', (s) => s + '\n<!-- ' + license + '\n-->')
  .replace('/* layout */', () => css)
  .replace('/* program */', () => js)
assert.doesNotMatch(js, /<\/script/i)
for (const name of ['../docs/hud/index.html', '../skills/realism-lab/scripts/hud.html']) {
  if (verify) assert.ok((await read(name)) === html, name)
  else {
    await mkdir(new URL('./', url(name)), { recursive: true })
    await writeFile(url(name), html)
  }
}
console.log(
  verify ? 'Verified' : 'Built',
  'HUD Check',
  names.length,
  'languages,',
  Buffer.byteLength(html),
  'bytes',
)
