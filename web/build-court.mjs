/** One light menu and a 3D module fetched on demand. No remote assets. */
import { build } from 'esbuild'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'

const source = new URL('court/', import.meta.url)
const depot = new URL('../.local/court/site/gear/', import.meta.url)
const output = new URL('../docs/court/', import.meta.url)
const assets = [
  ...'guards conifers crag crown granite-pass meadow pavilion terrace timber'
    .split(' ')
    .map((k) => k + '.bin'),
  ...'bark chisel cliff fir granite heaven iron leather light patina seal shoot silk'
    .split(' ')
    .map((k) => k + '.webp'),
]
const light = 'crag granite-pass pavilion terrace timber caster'.split(' ').map((k) => k + '.bin')
const check = process.argv.includes('--check')
const copy = process.argv.includes('--assets')
assert(!(check && copy))
if (!check) await mkdir(new URL('gear/', output), { recursive: true })
const digest = (b) => createHash('sha256').update(b).digest('hex')
const files = {}
async function emit(name, bytes) {
  const path = new URL(name, output)
  if (bytes && !check) await writeFile(path, bytes)
  const data = await readFile(path)
  if (bytes) assert.equal(digest(bytes), digest(data), name)
  files[name] = { bytes: data.length, sha256: digest(data) }
}
async function bundle(key) {
  const runtime = key === 'arena'
  const out = await build({
    entryPoints: [fileURLToPath(new URL(key + '.js', source))],
    write: false,
    bundle: true,
    format: 'esm',
    target: 'es2022',
    loader: { '.glsl': 'text' },
    minify: true,
    legalComments: 'none',
    external: runtime ? [] : ['./arena.js'],
    banner: {
      js: runtime
        ? '/*! Realism Lab | MIT | Three.js (../live/THREE-LICENSE.txt) | Meshoptimizer (../play/MESHOPT-LICENSE.txt) */'
        : '/*! Realism Lab | MIT */',
    },
  })
  assert.equal(out.outputFiles.length, 1)
  await emit(key + '.js', out.outputFiles[0].contents)
}
for (const name of ['index.html', 'seal.svg', 'marks.svg', 'brush.svg'])
  await emit(name, await readFile(new URL(name, source)))
for (const key of ['lobby', 'arena']) await bundle(key)
await emit(
  'court.css',
  Buffer.concat(
    await Promise.all(
      ['court.css', 'title.css', 'sheets.css', 'score.css', 'review.css'].map((name) =>
        readFile(new URL(name, source)),
      ),
    ),
  ),
)
for (const name of ['heron', 'mask']) await emit('frames/' + name + '.webp')
for (const name of assets) await emit('gear/' + name, copy ? await readFile(new URL(name, depot)) : null)
assert.deepEqual((await readdir(new URL('gear/', output))).sort(), assets.sort())
if (!check) await mkdir(new URL('small/', output), { recursive: true })
const compact = process.argv.includes('--tiers')
assert(!(compact && check))
for (const name of light) {
  const from = new URL(
    '../.local/court/tiers/' + (name === 'caster.bin' ? 'paint' : 'fine') + '/' + name,
    import.meta.url,
  )
  await emit('small/' + name, compact ? await readFile(from) : null)
}
assert.deepEqual((await readdir(new URL('small/', output))).sort(), light.sort())
const total = Object.values(files).reduce((a, b) => a + b.bytes, 0)
await emit('manifest.json', Buffer.from(JSON.stringify({ total, files }, null, 2) + '\n'))
console.log(
  check ? 'Verified' : 'Built',
  'The Lacquer Court',
  total,
  'bytes for both scenery sets before compression, excluding fonts and film',
)
