/** Compress the baked attributes. The reader bundled with Three.js verifies each stream here. */
import { MeshoptEncoder as codec } from 'meshoptimizer'
import { MeshoptDecoder as runtime } from 'three/addons/libs/meshopt_decoder.module.js'
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'

const vault = new URL('../../.local/moon/', import.meta.url)
await Promise.all([codec.ready, runtime.ready])

function encode(data, count, stride, mode) {
  const bin = codec.encodeGltfBuffer(data, count, stride, mode)
  const recovered = new Uint8Array(count * stride)
  runtime.decodeGltfBuffer(recovered, count, stride, bin, mode)
  if (mode === 'TRIANGLES') {
    const a = new Uint32Array(data.buffer, data.byteOffset, count)
    const b = new Uint32Array(recovered.buffer)
    // Index compression permits a cyclic rotation, never a change of winding.
    for (let i = 0; i < count; i += 3) {
      let ok = false
      for (let j = 0; j < 3; j++)
        if (a[i] === b[i + j] && a[i + 1] === b[i + ((j + 1) % 3)] && a[i + 2] === b[i + ((j + 2) % 3)])
          ok = true
      assert(ok)
    }
  } else assert.deepEqual(recovered, data)
  return bin
}
function pack(label) {
  assert(/^[A-Za-z0-9-]+$/.test(label))
  const raw = readFileSync(new URL(label + '.raw', vault))
  const start = 4 + raw.readUInt32LE(0)
  const header = JSON.parse(raw.toString('utf8', 4, start))
  const output = []
  let k = start
  const stride = header.stride
  assert.equal(stride, 24)
  for (const group of header.groups) {
    const { count: n, tri } = group
    const attrs = raw.subarray(k, k + n * stride)
    k += attrs.length
    const ids = new Uint32Array(Uint8Array.from(raw.subarray(k, k + 12 * tri)).buffer)
    k += ids.byteLength
    const [remap, size] = codec.reorderMesh(ids, true, true)
    assert.equal(size, n)
    const bytes = new Uint8Array(size * stride)
    for (let j = 0; j < n; j++)
      bytes.set(attrs.subarray(j * stride, j * stride + stride), remap[j] * stride)
    const values = encode(bytes, n, stride, 'ATTRIBUTES')
    const faces = encode(new Uint8Array(ids.buffer), tri * 3, 4, 'TRIANGLES')
    group.streams = [values.length, faces.length]
    output.push(values, faces)
  }
  assert.equal(k, raw.length)
  const a = Buffer.from(JSON.stringify(header))
  const prefix = Buffer.alloc(4)
  prefix.writeUInt32LE(a.length)
  const file = Buffer.concat([prefix, a, ...output])
  writeFileSync(new URL('bake/' + label + '.bin', vault), file)
  console.log(label, raw.length, file.length)
}
for (const label of process.argv.slice(2)) pack(label)
