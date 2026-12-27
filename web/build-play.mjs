/** Rebuild the bundled client offline from the pinned npm dependencies.
 * --assets copies only the named, generated assets from the private bake.
 * --check replays the build against the checked-in JS, HTML, CSS and assets.
 */
import { build } from 'esbuild'
import { createHash } from 'node:crypto'
import { readFile, mkdir, writeFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'

const root = new URL('../', import.meta.url)
const src = new URL('web/bar/', root)
const dest = new URL('docs/play/', root)
const bake = new URL('.local/bar-play/bake/', root)
const game = [
  'machine.glb',
  'kitchen.glb',
  'room.hdr',
  'alcove.hdr',
  'board.hdr',
  'fill.png',
  'foam.rgba',
  'pigment.bin',
  'display.rgb',
]
const update = process.argv.includes('--assets')
const check = process.argv.includes('--check')
assert(!(update && check))
if (!check) await mkdir(new URL('bar/', dest), { recursive: true })
const files = {}
const hash = (data) => createHash('sha256').update(data).digest('hex')
async function put(name, source) {
  const path = new URL(name, dest)
  if (source && !check) await writeFile(path, source)
  const content = await readFile(path)
  if (source) assert.equal(hash(content), hash(source), name)
  files[name] = { bytes: content.length, sha256: hash(content) }
}
const banner =
  '/*! Realism Lab | MIT | Three.js (../live/THREE-LICENSE.txt) | Meshoptimizer (MESHOPT-LICENSE.txt) */'
const out = await build({
  entryPoints: [fileURLToPath(new URL('player.js', src))],
  bundle: true,
  write: false,
  target: 'es2022',
  format: 'esm',
  legalComments: 'none',
  banner: { js: banner },
  minify: true,
})
assert.equal(out.outputFiles.length, 1)
for (const name of ['index.html', 'bar.css']) await put(name, await readFile(new URL(name, src)))
await put('play.js', out.outputFiles[0].contents)
await put('MESHOPT-LICENSE.txt')
await put('arrival.webp')
for (const name of game) await put('bar/' + name, update ? await readFile(new URL(name, bake)) : null)
assert.deepEqual((await readdir(new URL('bar/', dest))).sort(), [...game].sort())
const total = Object.values(files).reduce((s, item) => s + item.bytes, 0)
const summary = Buffer.from(JSON.stringify({ total, files }, null, 2) + '\n')
await put('manifest.json', summary)
console.log(
  check ? 'Verified' : 'Built',
  'Morning Shift',
  total,
  'bytes before HTTP compression, excluding fonts and film',
)
