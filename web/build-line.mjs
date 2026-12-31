/** Copy only the named publications. The playable diagram has no 3D runtime dependency. */
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { wagons } from './line/yard.mjs'
import { isMesh, packMesh } from './line/pack.mjs'
const source = new URL('line/', import.meta.url)
const target = new URL('../docs/line/', import.meta.url)
const staged = new URL('../.local/line/site/gear/', import.meta.url)
const common = 'blooms case contact desk grit link pebble room sedge tuft'.split(' ')
const tiers = [
  ...'apple ash bridges depot earth engine fence grove hedge market mill pippin points poplar rail seeds sleepers tower wagon water wheel'.split(
    ' ',
  ),
  ...[...wagons].map((id) => 'goods-' + id),
]
const assets = [...common, ...tiers.flatMap((name) => [name, name + '-s'])].map((k) => k + '.bin')
const verify = process.argv.includes('--check'),
  copy = process.argv.includes('--assets'),
  pack = process.argv.includes('--pack')
assert.ok([verify, copy, pack].filter(Boolean).length <= 1)
if (!verify) await mkdir(new URL('gear/', target), { recursive: true })
const files = {}
async function emit(name, data) {
  const url = new URL(name, target)
  if (data && !verify) await writeFile(url, data)
  const bytes = await readFile(url)
  if (data) assert.ok(bytes.equals(Buffer.from(data)), name)
  files[name] = { bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') }
}
// Check the whole set before replacing any published asset. --pack also works on
// the original checkout without requiring the geometry generation toolchain.
const prepared = new Map()
for (const name of assets) {
  const bytes = await readFile(new URL(name, copy ? staged : new URL('gear/', target)))
  const output = isMesh(name) ? await packMesh(bytes) : bytes
  if (!copy && !pack) assert.ok(output === bytes, 'Run node web/build-line.mjs --pack')
  if (copy || output !== bytes) prepared.set(name, output)
}
for (const name of assets) await emit('gear/' + name, prepared.get(name))
assert.deepEqual((await readdir(new URL('gear/', target))).sort(), assets.sort())
for (const file of ['arrival.webp', 'carriage.webp']) await emit(file)
if (process.argv.includes('--gear-only')) {
  console.log(assets.length, 'model resources')
  process.exit(0)
}
for (const file of ['index.html', 'signal.svg']) await emit(file, await readFile(new URL(file, source)))
const css = ['style', 'menu', 'board', 'cards', 'tour']
await emit(
  'line.css',
  Buffer.concat(await Promise.all(css.map((k) => readFile(new URL(k + '.css', source))))),
)
for (const name of ['game', 'miniature']) {
  const image = name === 'miniature'
  const result = await build({
    entryPoints: [fileURLToPath(new URL(name + '.js', source))],
    write: false,
    bundle: true,
    format: 'esm',
    target: 'es2022',
    minify: true,
    loader: { '.glsl': 'text' },
    legalComments: 'none',
    external: image ? [] : ['./miniature.js'],
    banner: {
      js: image
        ? '/*! Realism Lab | MIT | Three.js (../live/THREE-LICENSE.txt) | Meshoptimizer (../court/MESHOPT-LICENSE.md) */'
        : '/*! Realism Lab | MIT */',
    },
  })
  await emit(name + '.js', result.outputFiles[0].contents)
}
const size = (names) => names.reduce((s, k) => s + files[k].bytes, 0)
const counts = {
  core: size(['game.js', 'index.html', 'signal.svg', 'line.css']),
  model: size(['miniature.js', ...[...common, ...tiers].map((k) => 'gear/' + k + '.bin')]),
  small: size([
    'miniature.js',
    ...[...common.filter((k) => k !== 'room'), ...tiers.map((k) => k + '-s')].map(
      (k) => 'gear/' + k + '.bin',
    ),
  ]),
  total: size(Object.keys(files)),
}
await emit('manifest.json', Buffer.from(JSON.stringify({ counts, files }, null, 2) + '\n'))
console.log(verify ? 'Verified' : 'Built', 'The Orchard Line', counts)
