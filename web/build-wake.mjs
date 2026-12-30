/** Install and serve the same self-contained comparison. */
import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
const url = (path) => new URL(path, import.meta.url)
const read = async (file) => (await readFile(url(file), 'utf8')).replaceAll('\r\n', '\n')
const json = async (file) => JSON.parse(await read(file))
const verify = process.argv.includes('--check')
const names = Object.keys(await json('reed/editions.json'))
const available = (await readdir(url('wake/words/')))
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.slice(0, -5))
assert.deepEqual(new Set(names), new Set(available))
const catalog = {}
const tokens = (s) => (s.match(/\{\w+\}/g) || []).sort()
for (const tag of names) {
  const texts = await json('wake/words/' + tag + '.json')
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
const source = await read('wake/index.html')
const ids = [...source.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])
assert.equal(new Set(ids).size, ids.length, 'Duplicate HTML or SVG id')
for (const [, icon] of source.matchAll(/<use href="#([^"]+)"/g)) assert.ok(ids.includes(icon), icon)
for (const [, key] of source.matchAll(/data-(?:label|t)="([^"]+)"/g)) assert.ok(key in catalog.en, key)
const bundle = await build({
  entryPoints: [fileURLToPath(url('wake/app.mjs'))],
  absWorkingDir: fileURLToPath(url('../')),
  loader: { '.glsl': 'text' },
  format: 'iife',
  target: 'es2022',
  charset: 'utf8',
  write: false,
  bundle: true,
  define: { __WAKE_TEXT__: JSON.stringify(catalog) },
})
const js = bundle.outputFiles[0].text
const css = await read('wake/style.css')
const license =
  'Built by web/build-wake.mjs. Original Wake illustrations CC BY 4.0 by Realism Lab contributors.\nhttps://creativecommons.org/licenses/by/4.0/\nhttps://github.com/dlcksghl159/realism-lab\n' +
  (await read('../LICENSE')).trim()
const html = source
  .replace('<html lang="en">', (s) => s + '\n<!-- ' + license + '\n-->')
  .replace('/* layout */', () => css)
  .replace('/* program */', () => js)
assert.doesNotMatch(js, /<\/script/i)
for (const name of ['../docs/wake/index.html', '../skills/realism-lab/scripts/wake.html']) {
  if (verify) assert.ok((await read(name)) === html, name)
  else {
    await mkdir(new URL('./', url(name)), { recursive: true })
    await writeFile(url(name), html)
  }
}
console.log(
  verify ? 'Verified' : 'Built',
  'Wake',
  names.length,
  'languages,',
  Buffer.byteLength(html),
  'bytes',
)
// Keep the film and its language notes out of the installed, offline instrument.
const { scores, cuts, fps } = await import('../studies/wake/film/timeline.mjs')
const shots = scores().map((q, i) => ({
  key: q.name,
  cut: cuts[i + 1] / fps,
  view: q.type,
  speed: q.speed,
  rate: q.name === 'camera' ? q.deck.rate : 0,
  peak: q.deck.at + q.add,
  rms: q.deck.rms.map((x) => x * 1000),
}))
const notes = await json('wake/film.json')
const watch = await read('wake/watch.html')
const keys = new Set([...watch.matchAll(/data-(?:copy|label)="([^"]+)"/g)].map((v) => v[1]))
for (const q of shots)
  for (const suffix of ['', 'Title', 'A', 'B', 'Method', 'Cost']) keys.add(q.key + suffix)
for (const key of ['pause', 'restore']) keys.add(key)
const locales = {}
assert.deepEqual(new Set(Object.keys(notes)), new Set(names))
for (const tag of names) {
  const note = notes[tag]
  const body = { ...catalog[tag], ...note }
  assert.deepEqual(Object.keys(note), Object.keys(notes.en))
  assert.equal(note.descriptions.length, 4)
  for (const s of [...Object.values(note).flat()]) {
    assert.ok(s === s.trim() && s && s.normalize('NFC') === s, tag + ' film')
    assert.doesNotMatch(s, /[<>\u0000-\u001f\ufffd]/)
  }
  for (const key of keys) assert.ok(body[key], tag + ' ' + key)
  locales[tag] = {
    name: body.name,
    ...Object.fromEntries([...keys].map((k) => [k, body[k]])),
    descriptions: note.descriptions,
  }
}
const video = await build({
  entryPoints: [fileURLToPath(url('wake/watch.mjs'))],
  format: 'iife',
  target: 'es2022',
  charset: 'utf8',
  bundle: true,
  write: false,
  define: {
    __WAKE_WATCH__: JSON.stringify({ locales, shots }),
    __PRINTED_CLOCK__: JSON.stringify((await read('wake/ink.txt')).trim()),
  },
})
const program = video.outputFiles[0].text
assert.doesNotMatch(program, /<\/script/i)
const style = await read('wake/watch.css')
const output = watch
  .replace('<html lang="en">', (s) => s + '\n<!-- ' + license + '\n-->')
  .replace('/* layout */', () => style)
  .replace('/* program */', () => program)
const filmPath = '../docs/wake/watch.html'
if (verify) assert.equal((await read(filmPath)) === output, true, filmPath)
else await writeFile(url(filmPath), output)
console.log(
  verify ? 'Verified' : 'Built',
  'Wake film notes',
  names.length,
  'languages,',
  Buffer.byteLength(output),
  'bytes',
)
