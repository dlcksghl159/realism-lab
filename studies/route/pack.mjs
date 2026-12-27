/** Encode in drawing order. The browser uses the decoder distributed with Three. */
import { readFileSync, writeFileSync } from 'node:fs'
import { MeshoptEncoder as encoder } from 'meshoptimizer'
import { MeshoptDecoder as decoder } from 'three/addons/libs/meshopt_decoder.module.js'
import assert from 'node:assert/strict'
import { dir } from './forge.mjs'
const load = (name) => readFileSync(new URL(name, dir))
const meta = JSON.parse(load('geometry.json'))
const light = JSON.parse(load('gi.json'))
assert.equal(meta.vertices, light.count)
const buf = load('geometry.bin')
const gi = new Float32Array(Uint8Array.from(load('gi.bin')).buffer)
const output = [],
  groups = []
await Promise.all([encoder.ready, decoder.ready])
let offset = 0
function emit(data, count, stride, mode) {
  const stream = encoder.encodeGltfBuffer(data, count, stride, mode)
  const dst = new Uint8Array(data.length)
  decoder.decodeGltfBuffer(dst, count, stride, stream, mode)
  if (mode === 'TRIANGLES') {
    const a = new Uint32Array(data.buffer, data.byteOffset, count)
    const b = new Uint32Array(dst.buffer, dst.byteOffset, count)
    // The codec may choose a cyclic rotation.
    for (let i = 0; i < count; i += 3) {
      let good = false
      for (let j = 0; j < 3; j++)
        if (a[i] === b[i + j] && a[i + 1] === b[i + ((j + 1) % 3)] && a[i + 2] === b[i + ((j + 2) % 3)])
          good = true
      assert(good)
    }
  } else assert.deepEqual(Uint8Array.from(data), dst)
  output.push(stream)
  return stream.byteLength
}
const sq = (v) => Math.round(255 * Math.sqrt(Math.max(0, Math.min(1, v))))
const rgb = (v) => sq(v / (1 + v))
const quant = (v, s) => {
  const k = Math.round(v * s)
  if (Math.abs(k) > 32767 || !Number.isFinite(v)) throw Error('Range ' + v + ' × ' + s)
  return k
}
const stride = 24
for (const { n, m, part, tex, mutable, offset: start } of meta.records) {
  const fields = new Float32Array(buf.buffer, buf.byteOffset + offset, n * meta.stride)
  offset += fields.byteLength
  const indices = Uint32Array.from(new Uint32Array(buf.buffer, buf.byteOffset + offset, m * 3))
  offset += indices.byteLength
  assert(fields.every(Number.isFinite))
  const [order, count] = encoder.reorderMesh(indices, true, true)
  assert.equal(n, count)
  const scale = mutable ? 8192 : 1600
  const v = Buffer.alloc(count * stride)
  for (let i = 0; i < count; i++) {
    const base = i * meta.stride,
      j = order[i] * stride,
      q = (start + i) * 4
    for (let a = 0; a < 3; a++) {
      v.writeInt16LE(quant(fields[base + a], scale), j + a * 2)
      v.writeInt8(Math.round(127 * fields[base + 3 + a]), j + 10 + a)
      v[j + 14 + a] = sq(fields[base + 8 + a])
      v[j + 20 + a] = rgb(gi[q + a])
    }
    for (let a = 0; a < 2; a++) v.writeInt16LE(quant(fields[base + 6 + a], 1536), j + 6 + a * 2)
    v[j + 13] = Math.round(255 * fields[base + 12])
    v[j + 17] = Math.round(255 * fields[base + 11])
    v[j + 18] = sq(fields[base + 13] / 12)
    v[j + 23] = Math.round(255 * gi[q + 3])
  }
  const bytes = emit(v, n, stride, 'ATTRIBUTES')
  const idx = emit(new Uint8Array(indices.buffer), indices.length, 4, 'TRIANGLES')
  groups.push({ part, tex, mutable, scale, n, m, bytes, idx })
}
const probes = gi.subarray(4 * meta.vertices)
assert.equal(probes.length, 24 * light.probes[2].reduce((a, b) => a * b))
const field = Uint8Array.from(probes, (q, i) => (i % 4 === 3 ? Math.round(255 * q) : rgb(q)))
const sampling = emit(field, field.length / 4, 4, 'ATTRIBUTES')
const header = Buffer.from(JSON.stringify({ version: 1, stride, light, sampling, groups }))
const first = Buffer.alloc(4)
first.writeUInt32LE(header.length)
const packed = Buffer.concat([first, header, ...output])
writeFileSync(new URL('bake/depot.bin', dir), packed)
console.log(
  groups.length,
  'batches',
  meta.vertices,
  'vertices',
  meta.triangles,
  'triangles',
  packed.length,
  'bytes',
)
