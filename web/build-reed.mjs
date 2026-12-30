import { build } from 'esbuild'
import { printFilm, printModel, printTransfer, printCamera } from './reed/press.mjs'
import { fileURLToPath } from 'node:url'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const source = new URL('./reed/', import.meta.url),
  dest = new URL('../docs/reed/', import.meta.url)
const check = process.argv.includes('--check')
if (!check) await mkdir(dest, { recursive: true })
async function output(name, data) {
  const to = new URL(name, dest)
  if (check) assert.ok((await readFile(to)).equals(Buffer.from(data)), name)
  else await writeFile(to, data)
}
for (const key of ['bench.html', 'bench.css', 'crest.svg', 'film.css', 'region.css', 'transfer.js'])
  await output(key, await readFile(new URL(key, source)))
const load = (key) => readFile(new URL(key, source), 'utf8')
await output('camera.css', (await load('camera.css')) + '\n' + (await load('framing.css')))
const rail = await load('rail.css')
for (const key of ['model.css', 'transfer.css']) await output(key, rail + (await load(key)))
const icons = await load('icons.svg')
const words = await printFilm(output)
const cameraWords = await printCamera(output, words, icons)
const viewWords = await printModel(output, words)
await printTransfer(output, words, viewWords)
const cuts = {}
for (const row of (
  await readFile(new URL('../studies/reed/film/paths.csv', import.meta.url), 'utf8')
)
  .trim()
  .split(/\r?\n/)
  .slice(1)) {
  const [move, frame, , original, revised] = row.split(',')
  const item = (cuts[move] ??= { at: Number(frame) + 23, values: [] })
  assert.equal(item.at - 23 + item.values.length, Number(frame))
  item.values.push([Number(original), Number(revised)])
}
for (const key of ['dive', 'rise', 'home']) assert.equal(cuts[key].values.length, 47)
for (const key of ['bench.js', 'game.js', 'encode.js', 'film.js', 'model.js']) {
  const result = await build({
    entryPoints: [fileURLToPath(new URL(key, source))],
    bundle: true,
    minify: true,
    write: false,
    format: 'esm',
    charset: 'utf8',
    target: 'es2022',
    loader: { '.glsl': 'text' },
    legalComments: 'none',
    define:
      key === 'film.js'
        ? { __CURVES__: JSON.stringify(cuts), __WORDS__: JSON.stringify(words) }
        : key === 'model.js'
          ? { __VIEW_WORDS__: JSON.stringify(viewWords) }
          : key === 'game.js'
            ? { __CAMERA_WORDS__: JSON.stringify(cameraWords) }
            : undefined,
    banner: {
      js:
        key === 'film.js'
          ? '/*! Realism Lab | MIT */'
          : '/*! Realism Lab | MIT | Includes Three.js (../live/THREE-LICENSE.txt) */',
    },
  })
  await output(key, result.outputFiles[0].contents)
}
console.log('Reedlight', check ? 'verified' : 'built')
