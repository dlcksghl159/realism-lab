/**
 * The release export stays private until each public file is selected here.
 * Node 22. Run Godot 4.8 --export-release Web .local/docks/public/far.html
 * using an absolute output path, then run this script from the repository.
 * --check needs just the checked-in site and Node.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { gzipSync, gunzipSync } from 'node:zlib'

const output = (n) => new URL('../docs/harbor/' + n, import.meta.url)
const source = (n) => new URL('harbor/' + n, import.meta.url)
const stock = (n) => new URL('../.local/docks/public/' + n, import.meta.url)
const checking = process.argv.includes('--check')
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
const templates = {
  'far.wasm': 'ff9a6dd128625680e56144c68144397c3ae8118f7b4af23ade85e5adee4446e0',
  'far.js': 'c430d0e8fbfdbb756b1809ef7b5bb5a3131325ed100bd23c8ff9f353129bbd16',
  'far.audio.worklet.js': '5b476a9c9ce642c0ee4256436d1bc31d9c38f868aca0f9a8e2a57c18d2dec2a3',
  'far.audio.position.worklet.js': '9563a71ccf01e408b2ca37f5a0c9945a49f03c24971c3c7b88bc0c8f047a74a9',
}
const license = {
  'GODOT-LICENSE.txt': 'b0435e3b3e4e55238f05f4b306f30524a1b2e20147810d436eaa554fa6855c80',
  'GODOT-COPYRIGHT.txt': '6acd88cfabbcdca0e435cb90b2f90145e06bdd84231b63a420a9ee3585f1a07a',
  'GODOT-AUTHORS.txt': '8f8ef98a147594b07b35f56640823411ef8f84a34a9ce9453eb64921a2c8a6c2',
}
for (const [name, expected] of Object.entries(license))
  assert.equal(hash(await readFile(output(name))), expected, name)
const oldLine = 'loadPromise = preloader.loadPromise(`${loadPath}.wasm`, size, true);'
const newLine = 'loadPromise = window.farwaterModule();'
// On WebKit present to the canvas directly. The additional offscreen copy
// hit INVALID_OPERATION here, and the fallback quad retained the first frame.
const gpuOriginal =
  'if(webGLContextAttributes.renderViaOffscreenBackBuffer)GL.createOffscreenFramebuffer(context);'
const gpuAdapted = 'if(window.farwaterDirect===true)context.defaultFbo=null;else ' + gpuOriginal
const replace = (str, from, to) => {
  assert.equal(str.split(from).length, 2, from)
  return str.replace(from, () => to)
}
async function emit(path, data) {
  const bytes = Buffer.from(data)
  assert(bytes.length < 23_000_000, 'file too large ' + path)
  if (checking) assert.equal(hash(await readFile(output(path))), hash(bytes), 'stale ' + path)
  else await writeFile(output(path), bytes)
}
if (!checking) await mkdir(output(''), { recursive: true })
const pack = {}
for (const name of [...Object.keys(templates), 'far.pck']) {
  const binary = name.endsWith('.wasm') || name.endsWith('.pck')
  const path = name + (binary ? '.gz' : '')
  let bytes, publicFile
  if (checking) {
    publicFile = await readFile(output(path))
    bytes = binary ? gunzipSync(publicFile, { maxOutputLength: 40_000_000 }) : publicFile
    if (name === 'far.js')
      bytes = Buffer.from(replace(replace(bytes.toString(), newLine, oldLine), gpuAdapted, gpuOriginal))
  } else {
    bytes = await readFile(stock(name))
    publicFile = binary ? gzipSync(bytes, { level: 9 }) : bytes
    if (name === 'far.js')
      publicFile = Buffer.from(
        replace(replace(bytes.toString(), oldLine, newLine), gpuOriginal, gpuAdapted),
      )
  }
  if (name === 'far.pck') {
    assert.equal(bytes.toString('ascii', 0, 4), 'GDPC')
    assert.deepEqual(
      [4, 8, 12, 16].map((i) => bytes.readUInt32LE(i)),
      [4, 4, 8, 0],
    )
    for (const required of ['main.gd', 'src/trace.gd', 'art/Station.glb', 'shaders/lake.gdshader'])
      assert(bytes.includes(required), required)
    for (const forbidden of [
      'orbit.gd',
      'passage.gd',
      'budget.gd',
      'reflect.gd',
      'record.gd',
      'export_credentials.cfg',
      'res://.env',
      'http://',
      'https://',
    ])
      assert(!bytes.includes(forbidden), forbidden)
    assert(
      !/([a-z]:[\\/]users[\\/]|\/home\/[^/]+\/|[\\/]\.local[\\/]docks)/i.test(bytes.toString('latin1')),
    )
  } else assert.equal(hash(bytes), templates[name], name)
  await emit(path, publicFile)
  pack[name] = {
    path,
    size: publicFile.length,
    unpacked: bytes.length,
    hash: hash(publicFile),
    raw: hash(bytes),
  }
  console.log(path, publicFile.length, bytes.length)
}
const meta = JSON.stringify({ engine: '4.8.stable', pack }, null, 2) + '\n'
await emit('bundle.json', meta)
const total = Object.values(pack).reduce((n, e) => n + e.size, 0)
console.log('Game payload before HTTP content encoding', total)
if (!process.argv.includes('--files-only')) {
  const html = await readFile(source('index.html'), 'utf8')
  const css = await readFile(source('launch.css'))
  const js = await readFile(source('launch.js'))
  const stamp = hash(Buffer.concat([js, css, Buffer.from(meta)])).slice(0, 12)
  await emit('launch.css', css)
  await emit('launch.js', js)
  await emit(
    'index.html',
    html.replaceAll('@@STAMP@@', stamp).replaceAll('@@MB@@', (total / 1e6).toFixed(1)),
  )
}
