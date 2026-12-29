import { build } from 'esbuild'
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
for (const key of ['bench.html', 'bench.css', 'camera.css', 'crest.svg'])
  await output(key, await readFile(new URL(key, source)))
const load = (key) => readFile(new URL(key, source), 'utf8')
const icons = await load('icons.svg')
await output(
  'index.html',
  (await load('index.html')).replace('<!-- icons -->', () => icons),
)
for (const key of ['bench.js', 'game.js', 'encode.js']) {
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
    banner: { js: '/*! Realism Lab | MIT | Includes Three.js (../live/THREE-LICENSE.txt) */' },
  })
  await output(key, result.outputFiles[0].contents)
}
console.log('Reedlight', check ? 'verified' : 'built')
