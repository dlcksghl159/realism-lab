/** Optional 3D module, with a light DOM-only trace and path viewer. */
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
const source = new URL('bench/', import.meta.url)
const target = new URL('../docs/bench/', import.meta.url)
const verify = process.argv.includes('--check')
const publish = [
  'plinth.bin',
  'poses.bin',
  'takes.json',
  'aligned.webp',
  'piston.webp',
  'pinned.webp',
  'train.webp',
  'workshop.webp',
  'engine.webp',
  'turn.mp4',
  'turn.webp',
  'lit-linear.png',
  'lit-mip.png',
  'metal-linear.png',
  'metal-mip.png',
]
const files = {}
async function emit(name, data) {
  const url = new URL(name, target)
  if (data && !verify) await writeFile(url, data)
  const bytes = await readFile(url)
  if (data) assert.ok(bytes.equals(Buffer.from(data)), name)
  files[name] = { bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') }
}
for (const item of publish) await emit(item)
for (const name of ['index.html', 'bench.css', 'turn.vtt'])
  await emit(name, await readFile(new URL(name, source)))
for (const file of ['bench.js', 'stage.js']) {
  const heavy = file === 'stage.js'
  const result = await build({
    entryPoints: [fileURLToPath(new URL(file, source))],
    write: false,
    bundle: true,
    format: 'esm',
    target: 'es2022',
    minify: true,
    loader: { '.glsl': 'text' },
    legalComments: 'none',
    external: heavy ? [] : ['./stage.js'],
    banner: {
      js: heavy
        ? '/*! Realism Lab | MIT | Three.js (../live/THREE-LICENSE.txt) | Meshoptimizer (../court/MESHOPT-LICENSE.md) */'
        : '/*! Realism Lab | MIT */',
    },
  })
  await emit(file, result.outputFiles[0].contents)
}
const total = Object.values(files).reduce((a, b) => a + b.bytes, 0)
await emit('manifest.json', Buffer.from(JSON.stringify({ total, files }, null, 2) + '\n'))
if (!process.argv.includes('--draft'))
  assert.deepEqual((await readdir(target)).sort(), Object.keys(files).sort())
console.log(
  verify ? 'Verified' : 'Built',
  'The missing turn',
  total,
  'bytes plus shared models and fonts',
)
