/** Pack quantized vertex and triangle streams. Verify the decoded geometry on every build. */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { MeshoptEncoder as encoder, MeshoptDecoder as decoder } from 'meshoptimizer'
const keys = process.argv.slice(2)
const project = keys[0] === '--line' ? 'line' : 'court'
if (project === 'line') keys.shift()
const dir = new URL(`../../.local/${project}/`, import.meta.url)
await Promise.all([encoder.ready, decoder.ready, mkdir(new URL('site/gear/', dir), { recursive: true })])

for (const key of keys) {
  assert.ok(/^[a-z0-9_-]+$/.test(key))
  const input = await readFile(new URL(key + '.raw', dir))
  const dataAt = input.readUInt32LE() + 4
  const header = JSON.parse(input.toString('utf8', 4, dataAt))
  const { indexCount, vertexCount } = header
  const old = input.subarray(dataAt, dataAt + 24 * vertexCount)
  const triangles = new Uint32Array(new Uint8Array(input.subarray(dataAt + 24 * vertexCount)).buffer)
  assert.equal(triangles.length, indexCount)
  const [remap, count] = encoder.reorderMesh(triangles, true, true)
  const ordered = new Uint8Array(count * 24)
  for (let i = 0; i < remap.length; i++) {
    if (remap[i] === 0xffffffff) continue
    ordered.set(old.subarray(24 * i, 24 * (i + 1)), 24 * remap[i])
  }
  const vertices = encoder.encodeVertexBuffer(ordered, count, 24)
  const indices = encoder.encodeIndexBuffer(new Uint8Array(triangles.buffer), indexCount, 4)
  const v = new Uint8Array(count * 24)
  const ids = new Uint32Array(indexCount)
  decoder.decodeVertexBuffer(v, count, 24, vertices)
  decoder.decodeIndexBuffer(new Uint8Array(ids.buffer), indexCount, 4, indices)
  assert.deepEqual(v, ordered)
  // A triangle codec may rotate the three vertices, preserving winding.
  for (let i = 0; i < indexCount; i += 3) {
    const k = ids[i] === triangles[i] ? 0 : ids[i] === triangles[i + 1] ? 1 : 2
    for (let j = 0; j < 3; j++) assert.equal(ids[i + j], triangles[i + ((k + j) % 3)])
  }
  const spec = Buffer.from(JSON.stringify({ ...header, vertexCount: count, size: vertices.length }))
  const lead = Buffer.alloc(4)
  lead.writeUInt32LE(spec.length)
  const packed = Buffer.concat([lead, spec, vertices, indices])
  await writeFile(new URL('site/gear/' + key + '.bin', dir), packed)
  console.log(key, count, 'vertices', indexCount / 3, 'triangles', packed.byteLength, 'bytes')
}
