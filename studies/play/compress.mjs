// Finalize glTF without changing any selected triangle. Browser variant omits the fallback payload.
import {
  MeshoptEncoder as encoder,
  MeshoptDecoder as decoder,
  MeshoptTangents as basis,
} from 'meshoptimizer'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir = new URL('../../.local/bar-play/', import.meta.url)
const EXT = 'EXT_meshopt_compression',
  QUANT = 'KHR_mesh_quantization'
const align = (n) => (n + 3) & ~3
const types = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }
const size = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }
await Promise.all([basis.ready, encoder.ready, decoder.ready])

function parse(buffer) {
  const n = buffer.readUInt32LE(12)
  const j = JSON.parse(buffer.toString('utf8', 20, 20 + n))
  const bin = buffer.subarray(28 + n)
  function block(view) {
    const { byteOffset, byteLength } = j.bufferViews[view]
    return bin.subarray(byteOffset, byteOffset + byteLength)
  }
  function field(k) {
    const a = j.accessors[k],
      data = block(a.bufferView)
    return new types[a.componentType](data.buffer, data.byteOffset, a.count * size[a.type])
  }
  return { j, block, field }
}

function compound(rows, array, n) {
  const out = new array.constructor(rows.length * n)
  for (let i = 0; i < rows.length; i++) {
    const index = rows[i] * n
    for (let k = 0; k < n; k++) out[i * n + k] = array[index + k]
  }
  return out
}

function generate(fields, indices) {
  const uv = fields.TEXCOORD_0.values
  const tc = Float32Array.from(uv, (x) => (fields.TEXCOORD_0.spec.normalized ? x / 65535 : x))
  const p = fields.POSITION.values,
    norm = fields.NORMAL.values
  const t = basis.generateTangents(indices, p, 3, norm, 3, tc, 2, ['Compatible'])
  const ids = [],
    which = [],
    seen = new Map()
  for (let c = 0; c < indices.length; c++) {
    const k = c * 4,
      id = indices[c]
    // Keep tangent discontinuities at texture folds.
    const key = [
      id,
      Math.round(t[k] * 1e6),
      Math.round(t[k + 1] * 1e6),
      Math.round(t[k + 2] * 1e6),
      t[k + 3],
    ].join('/')
    let dst = seen.get(key)
    if (dst === undefined) {
      dst = ids.length
      seen.set(key, dst)
      ids.push(id)
      which.push(c)
    }
    indices[c] = dst
  }
  for (const a of Object.values(fields)) a.values = compound(ids, a.values, size[a.spec.type])
  const tangent = compound(which, t, 4)
  const normals = fields.NORMAL.values
  // Orthonormalize the fallback at a degenerate UV and enforce one handedness per corner.
  for (let j = 0; j < ids.length; j++) {
    let [x, y, z] = tangent.subarray(4 * j, 4 * j + 3)
    const [a, b, c] = normals.subarray(3 * j, 3 * j + 3)
    const dot = a * x + b * y + c * z
    x -= a * dot
    y -= b * dot
    z -= c * dot
    let len = Math.hypot(x, y, z)
    if (len < 1e-7) {
      if (Math.abs(a) > 0.8) {
        x = -b
        y = a
        z = 0
      } else {
        x = 0
        y = -c
        z = b
      }
      len = Math.hypot(x, y, z)
    }
    assert(len > 0)
    tangent.set([x / len, y / len, z / len, tangent[4 * j + 3] < 0 ? -1 : 1], 4 * j)
  }
  fields.TANGENT = { values: tangent, spec: { componentType: 5126, type: 'VEC4' } }
}

function channel(name, entry, permutation, compressed) {
  const { spec, values } = entry
  const n = size[spec.type]
  const packed = compressed && (name === 'NORMAL' || name === 'TANGENT')
  const dest = packed ? new Int16Array(permutation.length * 4) : new values.constructor(values.length)
  for (let i = 0; i < permutation.length; i++) {
    const at = permutation[i] * (packed ? 4 : n)
    for (let j = 0; j < n; j++) {
      const x = values[i * n + j]
      dest[at + j] = packed ? Math.round(Math.min(1, Math.max(-1, x)) * 32767) : x
    }
  }
  return {
    spec: {
      ...spec,
      ...(packed ? { componentType: 5122, normalized: true } : {}),
      count: permutation.length,
    },
    values: dest,
  }
}

async function finalize(name, compressed) {
  const source = parse(await readFile(new URL(name + '.raw.glb', dir)))
  const j = { ...source.j, buffers: [], accessors: [], bufferViews: [], images: [], meshes: [] }
  const blobs = []
  let length = 0,
    rawLength = 0,
    total = 0,
    triangles = 0
  function append(buffer) {
    const start = length
    blobs.push(buffer, Buffer.alloc(align(buffer.length) - buffer.length))
    length += align(buffer.length)
    return start
  }
  for (const im of source.j.images) {
    const bytes = source.block(im.bufferView)
    const bufferView =
      j.bufferViews.push({ buffer: 0, byteOffset: append(bytes), byteLength: bytes.length }) - 1
    j.images.push({ ...im, bufferView })
  }
  function accessor(spec, values, index) {
    const bytes = Buffer.from(values.buffer, values.byteOffset, values.byteLength)
    const stride = bytes.byteLength / spec.count
    const view = { byteLength: bytes.byteLength, target: index ? 34963 : 34962 }
    if (
      !index &&
      stride !==
        size[spec.type] * (spec.componentType === 5122 ? 2 : types[spec.componentType].BYTES_PER_ELEMENT)
    )
      view.byteStride = stride
    if (compressed) {
      const mode = index ? 'TRIANGLES' : 'ATTRIBUTES'
      const encoded = encoder.encodeGltfBuffer(bytes, spec.count, stride, mode)
      view.buffer = 1
      view.byteOffset = rawLength
      rawLength += align(bytes.length)
      view.extensions = {
        [EXT]: {
          buffer: 0,
          byteOffset: append(encoded),
          byteLength: encoded.length,
          byteStride: stride,
          count: spec.count,
          mode,
        },
      }
      const test = Buffer.alloc(bytes.length)
      decoder.decodeGltfBuffer(test, spec.count, stride, encoded, mode)
      if (index) {
        const other = new values.constructor(test.buffer, test.byteOffset, values.length)
        for (let k = 0; k < values.length; k += 3) {
          let ok = false
          for (let t = 0; t < 3; t++)
            if (
              other[k] === values[k + t] &&
              other[k + 1] === values[k + ((t + 1) % 3)] &&
              other[k + 2] === values[k + ((t + 2) % 3)]
            )
              ok = true
          assert(ok)
        }
      } else assert(test.equals(bytes))
    } else {
      view.buffer = 0
      view.byteOffset = append(bytes)
    }
    const bufferView = j.bufferViews.push(view) - 1
    return j.accessors.push({ ...spec, bufferView }) - 1
  }
  for (const m of source.j.meshes) {
    const primitives = []
    for (const p of m.primitives) {
      const fields = {}
      for (const [key, idx] of Object.entries(p.attributes)) {
        fields[key] = { values: source.field(idx), spec: source.j.accessors[idx] }
      }
      const faces = Uint32Array.from(source.field(p.indices))
      if (source.j.materials[p.material].normalTexture) generate(fields, faces)
      const [permutation, count] = encoder.reorderMesh(faces, true, true)
      assert.equal(count, permutation.length)
      assert.equal(count * 3, fields.POSITION.values.length)
      const attributes = {}
      for (const [key, a] of Object.entries(fields)) {
        const out = channel(key, a, permutation, compressed)
        attributes[key] = accessor(out.spec, out.values, false)
      }
      const i16 = count <= 65535
      const indices = accessor(
        { type: 'SCALAR', count: faces.length, componentType: i16 ? 5123 : 5125 },
        i16 ? Uint16Array.from(faces) : faces,
        true,
      )
      primitives.push({ attributes, indices, material: p.material })
      total += count
      triangles += faces.length / 3
    }
    j.meshes.push({ ...m, primitives })
  }
  j.buffers = [{ byteLength: length }]
  if (compressed) {
    j.buffers.push({ byteLength: rawLength, extensions: { [EXT]: { fallback: true } } })
    j.extensionsUsed = [...j.extensionsUsed, EXT, QUANT]
    j.extensionsRequired = [EXT, QUANT]
  }
  const json = Buffer.from(JSON.stringify(j))
  const head = Buffer.alloc(20)
  const len = align(json.byteLength)
  head.write('glTF')
  head.writeUInt32LE(2, 4)
  head.writeUInt32LE(length + len + 28, 8)
  head.writeUInt32LE(len, 12)
  head.write('JSON', 16)
  const type = Buffer.alloc(8)
  type.writeUInt32LE(length)
  type.write('BIN', 4)
  const out = Buffer.concat([head, json, Buffer.alloc(len - json.byteLength, 32), type, ...blobs])
  await writeFile(new URL((compressed ? 'bake/' : '') + name + '.glb', dir), out)
  console.log(name, compressed ? 'meshopt' : 'core', total, triangles, out.length)
}
for (const k of ['bar-05', 'machine', 'kitchen']) {
  await finalize(k, false)
  if (k !== 'bar-05') await finalize(k, true)
}
