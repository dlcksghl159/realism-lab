/** Build the inspection page without starting a graphics context. */
import { build } from 'esbuild'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { kit } from '../studies/court/skin-source.mjs'
import { json } from '../studies/court/skin-poses.mjs'
const src = new URL('studio/', import.meta.url)
const out = new URL('../docs/studio/', import.meta.url)
const check = process.argv.includes('--check')
const assets = process.argv.includes('--models')
const digest = (b) => createHash('sha256').update(b).digest('hex')
const info = JSON.parse(await readFile(new URL('../studies/court/skin-imports.json', import.meta.url)))
assert(!(check && assets))
if (!check) await mkdir(new URL('models/', out), { recursive: true })
const files = {}
async function emit(file, bytes, hash) {
  const path = new URL(file, out)
  if (bytes && !check) await writeFile(path, bytes)
  const data = await readFile(path)
  files[file] = { bytes: data.length, sha256: digest(data) }
  if (bytes) assert(data.equals(bytes), file)
  if (hash) assert.equal(files[file].sha256, hash)
}
for (const tag of ['heron', 'ember', 'exchange']) {
  const gene = tag === 'exchange' ? info.files.exchange : info.solo.files[tag]
  const name = tag + '.glb'
  await emit('models/' + name, assets ? await readFile(new URL(name, kit)) : null, gene.sha256)
}
if (assets) {
  const { reference, actors, times, end } = await json('playback')
  const { reference: rs, runs } = await json('solo')
  const duel = await readFile(new URL('reference.bin', kit))
  const single = await readFile(new URL('solo-ref.bin', kit))
  assert.equal(digest(duel), reference)
  assert.equal(digest(single), rs)
  const source = []
  for (const { probes } of actors)
    assert(probes[0].name === 'edge' && probes[0].vertex === 190 && probes[0].piece === 17)
  const read = (bytes, offset) => {
    for (let i = 0; i < 3; i++) source.push(bytes.readFloatLE(12 * offset + 4 * i))
  }
  let i = 0
  for (let n = 0; n <= end * 8; n++) {
    while (times[i] < n / 8) i++
    assert.equal(times[i], n / 8)
    for (let side = 0; side < 2; side++) read(duel, i * 42 + side * 21)
  }
  let start = 0
  for (const run of runs.slice(0, 9)) {
    let k = 0
    const { times } = run
    for (let n = 0; n <= times.at(-1) * 8; n++) {
      while (times[k] < n / 8) k++
      assert.equal(times[k], n / 8)
      read(single, (start + k) * 21)
    }
    start += times.length
  }
  await emit('tips.bin', Buffer.from(new Float32Array(source).buffer))
} else await emit('tips.bin')
assert.equal(
  files['tips.bin'].bytes,
  12 * ((794 * 8 + 1) * 2 + info.solo.files.heron.clips.reduce((sum, v) => sum + v.end * 8 + 1, 0)),
)
for (const f of ['index.html', 'studio.css']) await emit(f, await readFile(new URL(f, src)))
for (const n of ['studio', 'reader']) {
  const b = await build({
    entryPoints: [fileURLToPath(new URL(n + '.js', src))],
    write: false,
    minify: true,
    format: 'esm',
    target: 'es2022',
    bundle: true,
    external: n === 'studio' ? ['./reader.js'] : [],
    legalComments: 'none',
    banner: {
      js:
        n === 'studio'
          ? '/*! Realism Lab | MIT */'
          : '/*! Realism Lab | MIT | Three.js (../live/THREE-LICENSE.txt) */',
    },
  })
  await emit(n + '.js', b.outputFiles[0].contents)
}
await emit('parry.webp')
const version = { files }
await emit('manifest.json', Buffer.from(JSON.stringify(version, null, 2) + '\n'))
console.log(
  check ? 'Verified' : 'Built',
  'the motion viewer and three GLBs',
  files['tips.bin'].bytes,
  'reference bytes',
)
