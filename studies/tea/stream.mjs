/** Cache optimize the triangles in each draw, then round-trip the actual runtime decoder. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { MeshoptEncoder as encoder } from 'meshoptimizer'
import { MeshoptDecoder as decoder } from 'meshoptimizer/decoder'
const src = new URL('../../.local/tea/play/play.bin', import.meta.url)
const out = new URL('../../docs/tea/art/service.bin', import.meta.url)
const file = await readFile(src)
await Promise.all([encoder.ready, decoder.ready])
let p = 4 + file.readUInt32LE()
const meta = JSON.parse(file.toString('utf8', 4, p))
const chunks = []
const stride = meta.stride
for (const g of meta.groups) {
  const src = file.subarray(p, p + g.count * stride)
  p += src.length
  const n = g.tri * 3
  const index = new Uint32Array(new Uint8Array(file.subarray(p, p + n * 4)).buffer)
  p += n * 4
  const [remap, count] = encoder.reorderMesh(index, true, true)
  const v = new Uint8Array(count * stride)
  for (let i = 0; i < remap.length; i++) {
    if (remap[i] !== 0xffffffff) v.set(src.subarray(i * stride, (i + 1) * stride), remap[i] * stride)
  }
  const bytes = encoder.encodeVertexBuffer(v, count, stride)
  const ids = encoder.encodeIndexBuffer(new Uint8Array(index.buffer), n, 4)
  const xyz = new Uint8Array(v.length),
    restored = new Uint32Array(n)
  decoder.decodeGltfBuffer(xyz, count, stride, bytes, 'ATTRIBUTES')
  decoder.decodeGltfBuffer(new Uint8Array(restored.buffer), n, 4, ids, 'TRIANGLES')
  assert.deepEqual(xyz, v)
  for (let i = 0; i < n; i += 3) {
    const r = [0, 1, 2].some((gap) =>
      [0, 1, 2].every((k) => index[i + ((k + gap) % 3)] === restored[i + k]),
    )
    assert(r)
  }
  g.count = count
  g.bytes = [bytes.length, ids.length]
  chunks.push(bytes, ids)
  console.log(g.key, count, g.tri, bytes.length + ids.length)
}
assert.equal(p, file.length)
const header = Buffer.from(
  JSON.stringify(meta, (_, v) => (typeof v === 'number' ? Number(v.toFixed(8)) : v)),
)
const tag = Buffer.alloc(4)
tag.writeUInt32LE(header.length)
await writeFile(out, Buffer.concat([tag, header, ...chunks]))
