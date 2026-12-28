/** Rebuild Moonwinder offline. --assets installs only named output from the local bake. */
import { build } from 'esbuild'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const source = new URL('moon/', import.meta.url),
  depot = new URL('../.local/moon/bake/', import.meta.url)
const output = new URL('../docs/moon/', import.meta.url)
const assets = [
  'wings.bin',
  'stage.bin',
  'globe.bin',
  'room.bin',
  'chime.bin',
  ...[
    'dials',
    'grain',
    'hide',
    'light',
    'occlusion',
    'patina',
    'settle',
    'silver',
    'twist',
    'walnut',
  ].map((s) => s + '.webp'),
]
const check = process.argv.includes('--check')
const copy = process.argv.includes('--assets')
assert(!(check && copy))
if (!check) await mkdir(new URL('workshop/', output), { recursive: true })
const digest = (b) => createHash('sha256').update(b).digest('hex')
const files = {}
async function emit(name, bytes) {
  const path = new URL(name, output)
  if (bytes && !check) await writeFile(path, bytes)
  const data = await readFile(path)
  if (bytes) assert.equal(digest(bytes), digest(data), name)
  files[name] = { bytes: data.length, sha256: digest(data) }
}
const bundle = await build({
  entryPoints: [fileURLToPath(new URL('player.js', source))],
  write: false,
  bundle: true,
  format: 'esm',
  target: 'es2022',
  loader: { '.glsl': 'text' },
  minify: true,
  legalComments: 'none',
  banner: {
    js: '/*! Realism Lab | MIT | Three.js (../live/THREE-LICENSE.txt) | Meshoptimizer (../play/MESHOPT-LICENSE.txt) */',
  },
})
assert.equal(bundle.outputFiles.length, 1)
await emit('index.html', await readFile(new URL('index.html', source)))
await emit(
  'moon.css',
  Buffer.concat(
    await Promise.all(
      ['moon.css', 'menu.css', 'hud.css', 'photo.css'].map((name) => readFile(new URL(name, source))),
    ),
  ),
)
await emit('moon.js', bundle.outputFiles[0].contents)
for (const name of ['wordmark.svg', 'crest.svg', 'glyphs.svg'])
  await emit(name, await readFile(new URL(name, source)))
for (const name of ['moonTitle.webp', 'moonSmall.webp']) await emit(name)
for (const name of assets)
  await emit('workshop/' + name, copy ? await readFile(new URL(name, depot)) : null)
assert.deepEqual((await readdir(new URL('workshop/', output))).sort(), assets.sort())
const total = Object.values(files).reduce((a, b) => a + b.bytes, 0)
await emit('manifest.json', Buffer.from(JSON.stringify({ total, files }, null, 2) + '\n'))
console.log(
  check ? 'Verified' : 'Built',
  'Moonwinder',
  total,
  'bytes before HTTP compression, excluding fonts and film',
)
