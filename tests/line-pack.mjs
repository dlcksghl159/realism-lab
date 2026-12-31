/** Compare the browser decoder and Node zlib with the pre-pack Line corpus. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { gzipSync, inflateSync } from 'node:zlib'
import { decode, readMesh, unpack } from '../web/line/mesh.js'
import { isMesh, packMesh } from '../web/line/pack.mjs'

const read = (name) => readFile(new URL('../docs/line/' + name, import.meta.url))
const sha = (data) => createHash('sha256').update(data).digest('hex')
const buffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length)
const gzip = (b) => gzipSync(b, { level: 6 }).length
const { files } = JSON.parse(await read('manifest.json'))
const meshes = [],
  fields = []
let original = 0,
  packed = 0,
  before = 0,
  after = 0
for (const path of Object.keys(files).sort()) {
  if (!path.startsWith('gear/')) continue
  const bytes = await read(path)
  assert.deepEqual({ bytes: bytes.length, sha256: sha(bytes) }, files[path], path)
  const row = (b) => [path, b.length, sha(b)].join('\t') + '\n'
  if (!isMesh(path.slice(5))) {
    fields.push(row(bytes))
    continue
  }
  assert.equal(bytes.toString('utf8', 0, 4), 'RLG1')
  const raw = inflateSync(bytes.subarray(8), { maxOutputLength: 2 ** 21 })
  assert.equal(bytes.readUInt32LE(4), raw.length)
  assert.deepEqual(Buffer.from(await unpack(buffer(bytes))), raw)
  assert.deepEqual(await packMesh(bytes), bytes)
  assert.deepEqual(Buffer.from(await unpack(buffer(await packMesh(raw)))), raw)
  const a = await decode(buffer(raw))
  const b = await readMesh(new Response(bytes))
  assert.deepEqual(a.spec, b.spec)
  assert.deepEqual(a.geometry.index.array, b.geometry.index.array)
  for (const [key, attr] of Object.entries(a.geometry.attributes))
    assert.deepEqual(attr.data.array, b.geometry.attributes[key].data.array)
  a.geometry.dispose()
  b.geometry.dispose()
  await assert.rejects(unpack(buffer(bytes.subarray(0, -1))))
  meshes.push(row(raw))
  original += raw.length
  packed += bytes.length
  before += gzip(raw)
  after += gzip(bytes)
}
// These digests cover path, decoded length and SHA-256 in the original manifest.
assert.equal(meshes.length, 62)
assert.equal(sha(meshes.join('')), 'e0b8aaaf5b19c2c433795ecc69e11dba9a9e28d7914c34c3497f24ad3f55b409')
assert.equal(fields.length, 6)
assert.equal(sha(fields.join('')), 'aebbb9142a90bb9ba9622b93fefc89c4121dcce3a91bfcf732e855b9bd029242')

const engine = await read('gear/engine.bin')
const length = engine.readUInt32LE(4)
function declared(n) {
  const b = Buffer.from(engine)
  b.writeUInt32LE(n, 4)
  return buffer(b)
}
await assert.rejects(unpack(declared(0)), /length/)
await assert.rejects(unpack(declared(2 ** 21 + 1)), /length/)
await assert.rejects(unpack(declared(8)), /Oversized/)
await assert.rejects(unpack(declared(length + 1)), /Incomplete/)
await assert.rejects(unpack(new ArrayBuffer(7)), /size/)
await assert.rejects(unpack(buffer(Buffer.concat([engine, Buffer.alloc(1)]))))
const corrupt = Buffer.from(engine)
corrupt[corrupt.length - 1] ^= 1
await assert.rejects(unpack(buffer(corrupt)))
const raw = Buffer.from(await unpack(buffer(engine)))
const end = 4 + raw.readUInt32LE(0)
const spec = JSON.parse(raw.toString('utf8', 4, end))
for (const key of ['vertexCount', 'indexCount', 'size']) {
  const json = Buffer.from(JSON.stringify({ ...spec, [key]: 2 ** 31 }))
  const invalid = Buffer.concat([Buffer.alloc(4), json, raw.subarray(end)])
  invalid.writeUInt32LE(json.length)
  await assert.rejects(decode(buffer(invalid)), /fields/)
}
let cancelled = false
const excess = new ReadableStream({
  start(controller) {
    controller.enqueue(new Uint8Array(2 ** 21))
    controller.enqueue(new Uint8Array(1))
  },
  cancel() {
    cancelled = true
  },
})
await assert.rejects(readMesh(new Response(excess)), /Oversized/)
assert.ok(cancelled)
console.log('Verified Line meshes, unchanged fields and stream limits', {
  original,
  packed,
  gzipBefore: before,
  gzipAfter: after,
})

if (process.argv.includes('--browser')) {
  const { build } = await import('esbuild')
  const { openBrowser, engine: browserName } = await import('./engines.mjs')
  const root = new URL('line/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
  const script = await build({
    entryPoints: ['web/line/mesh.js'],
    bundle: true,
    write: false,
    globalName: 'lineMesh',
    target: 'es2022',
  })
  const browser = await openBrowser()
  try {
    const page = await browser.newPage()
    const fixture = new URL('pack-test', root).href
    await page.route(fixture, (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }))
    await page.goto(fixture)
    await page.addScriptTag({ content: script.outputFiles[0].text })
    const rows = await page.evaluate(async (names) => {
      const output = []
      for (const name of names) {
        const response = await fetch(name)
        if (!response.ok) throw Error(name)
        const bytes = await response.arrayBuffer()
        const raw = await lineMesh.unpack(bytes)
        const model = await lineMesh.readMesh(new Response(bytes))
        model.geometry.dispose()
        const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', raw))
        const hash = Array.from(digest, (v) => v.toString(16).padStart(2, '0')).join('')
        output.push([name, raw.byteLength, hash].join('\t') + '\n')
      }
      return output
    }, meshes.map((line) => line.split('\t')[0]))
    assert.deepEqual(rows, meshes)
    console.log(browserName, rows.length, 'matching meshes')
  } finally {
    await browser.close()
  }
}
