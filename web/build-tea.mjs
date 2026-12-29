import { build } from 'esbuild'
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const source = new URL('tea/', import.meta.url),
  out = new URL('../docs/tea/', import.meta.url)
const check = process.argv.includes('--check'),
  files = {}
if (!check) await mkdir(out, { recursive: true })
async function emit(name, data) {
  const dest = new URL(name, out)
  if (data && !check) await writeFile(dest, data)
  const bytes = await readFile(dest)
  if (data) assert.ok(bytes.equals(Buffer.from(data)), name)
  files[name] = { bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex') }
}
const read = (k) => readFile(new URL(k, source), 'utf8')
await emit(
  'index.html',
  (await read('index.html')).replace(
    '<!-- artwork -->',
    (await read('icons.svg')) + (await read('guests.svg')) + (await read('keepsakes.svg')),
  ),
)
for (const key of ['seal.svg', 'paper.svg']) await emit(key, await read(key))
await emit(
  'house.css',
  (await read('house.css')) + '\n' + (await read('extras.css')) + '\n' + (await read('reading.css')),
)
for (const name of ['house', 'porcelain']) {
  const bundle = await build({
    entryPoints: [fileURLToPath(new URL(name + '.js', source))],
    format: 'esm',
    target: 'es2022',
    bundle: true,
    write: false,
    loader: { '.glsl': 'text' },
    external: name === 'house' ? ['./porcelain.js'] : [],
    minify: true,
    legalComments: 'none',
    banner: {
      js: '/*! Realism Lab | MIT | Three.js (../live/THREE-LICENSE.txt) | Meshoptimizer (../play/MESHOPT-LICENSE.txt) */',
    },
  })
  await emit(name + '.js', bundle.outputFiles[0].contents)
}
const assets = [
  'service.bin',
  'herbs.png',
  'light.png',
  'plum-grain.png',
  ...'celadon cloth-grain mint-grain mint oak-grain oak peel-grain peel plum room walnut-grain walnut house house-bloom house-mint daylight receipt end pick-yuja pick-bloom pick-mint'
    .split(' ')
    .map((k) => k + '.webp'),
]
assert.deepEqual((await readdir(new URL('art/', out))).sort(), assets.sort())
for (const a of assets) await emit('art/' + a)
const total = Object.values(files).reduce((n, m) => n + m.bytes, 0)
await emit('manifest.json', JSON.stringify({ total, files }, null, 2) + '\n')
console.log(
  check ? 'Verified' : 'Built',
  'Yuja House',
  total,
  'bytes before HTTP compression, excluding fonts and film',
)
