import assert from 'node:assert/strict'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { subtitles, fps, frames } from './glass/film/time.mjs'
const only = process.argv.includes('--check')
const file = (n) => new URL(n, import.meta.url)
const read = async (n) => (await readFile(file(n), 'utf8')).replaceAll('\r\n', '\n')
const json = async (n) => JSON.parse(await read(n))
const docs = '../docs/glass/'
const emit = async (n, body) => {
  if (only) assert((await read(docs + n)) === body, 'Regenerate ' + n)
  else await writeFile(file(docs + n), body)
}
const stamp = (f) => new Date(Math.round((1000 * f) / fps)).toISOString().slice(11, 23)
const tags = Object.keys(await json('reed/editions.json'))
const words = await json('glass/film/words.json')
assert.deepEqual(Object.keys(words).sort(), [...tags].sort())
assert.equal(subtitles.at(-1), frames)
if (!only) await mkdir(file(docs + 'text/'), { recursive: true })
const tracks = []
const catalog = {}
for (const tag of tags) {
  const t = words[tag]
  const { name, short, language } = await json('reed/words/' + tag + '.json')
  const {
    stepBack,
    stepNext,
    tickCount: tick,
    play: start,
    pause: hold,
    full,
    leave,
    speed,
  } = await json('glass/words/' + tag + '.json')
  assert.deepEqual(Object.keys(t), Object.keys(words.en))
  assert.equal(t.cues.length + 1, subtitles.length)
  for (const x of Object.values(t).flat()) {
    assert(x.trim() && x.trim() === x && x.normalize('NFC') === x && x.length < 232, tag + ' ' + x)
    assert.doesNotMatch(x, /[<>\u0000-\u001f\ufffd]/)
  }
  const back = stepBack.replace('1/60', '1/30'),
    next = stepNext.replace('1/60', '1/30')
  assert(back.includes('1/30') && next.includes('1/30'), tag)
  catalog[tag] = { ...t, name, short, language, back, next, tick, start, hold, full, leave, speed }
  const data = t.cues
    .map((s, i) => stamp(subtitles[i]) + ' --> ' + stamp(subtitles[i + 1]) + '\n' + s)
    .join('\n\n')
  await emit('text/' + tag + '.vtt', 'WEBVTT\n\n' + data + '\n')
  assert.doesNotMatch(name, /["&<>]/)
  tracks.push(
    '<track kind="captions" srclang="' + tag + '" label="' + name + '" src="text/' + tag + '.vtt">',
  )
}
const script = (
  await build({
    absWorkingDir: fileURLToPath(file('../')),
    entryPoints: ['web/glass/film/page.mjs'],
    format: 'iife',
    target: 'es2022',
    charset: 'utf8',
    define: { __WORDS__: JSON.stringify(catalog) },
    bundle: true,
    write: false,
    minify: true,
  })
).outputFiles[0].text
assert.doesNotMatch(script, /<\/script/i)
const sprig = (await read('glass/index.html')).match(/<symbol id="sprig"[\s\S]+?<\/symbol>/)[0]
const page = await read('glass/film/page.html')
for (const [, w] of page.matchAll(/data-w="([^"]+)"/g)) assert(Object.hasOwn(words.en, w), w)
const html = page
  .replace('<!-- sprig -->', () => sprig)
  .replace('<!-- tracks -->', () => tracks.join('\n'))
  .replace('/* js */', () => script)
const css = await read('glass/film/page.css')
await emit(
  'film.html',
  html.replace('/* css */', () => css),
)
console.log(only ? 'Verified' : 'Wrote', 'Glasshouse film and', tags.length, 'timed text tracks')
