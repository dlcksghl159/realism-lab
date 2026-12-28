/** Write one self-contained glTF with aligned typed streams, standard materials and no decoder. */
import { readFile, writeFile } from 'node:fs/promises'
import { validateBytes } from 'gltf-validator'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

const kind = new Map([
  [Float32Array, 5126],
  [Uint8Array, 5121],
  [Uint16Array, 5123],
  [Uint32Array, 5125],
])
const size = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }
const padding = (n) => (4 - (n % 4)) % 4
const pair = (n, k) => {
  const header = Buffer.alloc(8)
  header.writeUInt32LE(n)
  header.write(k, 4, 'ascii')
  return header
}
export const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
export class Asset {
  constructor(name) {
    this.json = {
      asset: {
        version: '2.0',
        generator: 'Realism Lab · The Lacquer Court',
        copyright: 'Realism Lab · CC BY 4.0 · https://github.com/dlcksghl159/realism-lab',
      },
      scene: 0,
      scenes: [{ name, nodes: [] }],
      nodes: [],
      meshes: [],
      materials: [],
      accessors: [],
      bufferViews: [],
      buffers: [],
    }
    this.parts = []
    this.offset = 0
    this.library = new Map()
  }
  push(key, object) {
    this.json[key] ??= []
    return this.json[key].push(object) - 1
  }
  root(node) {
    this.json.scenes[0].nodes.push(node)
  }
  view(bytes, target) {
    const data = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    const gap = padding(data.length)
    const index = this.push('bufferViews', {
      buffer: 0,
      byteLength: data.length,
      byteOffset: this.offset,
      target,
    })
    this.parts.push(data, Buffer.alloc(gap))
    this.offset += data.length + gap
    return index
  }
  accessor(a, type, { target, normalized, range } = {}) {
    const componentType = kind.get(a.constructor)
    assert(componentType)
    const n = size[type]
    assert(n && a.length && a.length % n === 0)
    const count = a.length / n
    const spec = { bufferView: this.view(a, target), componentType, type, count, normalized }
    if (range) {
      const lo = Array(n).fill(Infinity),
        hi = Array(n).fill(-Infinity)
      for (let i = 0; i < a.length; i++) {
        const j = i % n
        lo[j] = Math.min(lo[j], a[i])
        hi[j] = Math.max(hi[j], a[i])
      }
      spec.min = lo
      spec.max = hi
    }
    return this.push('accessors', spec)
  }
  add(attributes, ids) {
    return {
      attributes: Object.fromEntries(
        Object.entries(attributes).map(([key, [a, type, normalized]]) => [
          key,
          this.accessor(a, type, { target: 34962, normalized, range: key === 'POSITION' }),
        ]),
      ),
      indices: this.accessor(ids, 'SCALAR', { target: 34963 }),
    }
  }
  async image(name, file, mimeType = 'image/png') {
    if (this.library.has(name)) return this.library.get(name)
    const bytes = await readFile(file)
    const source = this.push('images', { name, bufferView: this.view(bytes), mimeType })
    const id = this.push('textures', { name, source })
    this.library.set(name, id)
    return id
  }
  finish() {
    this.json.buffers = [{ byteLength: this.offset }]
    const data = Buffer.from(JSON.stringify(this.json))
    const json = Buffer.concat([data, Buffer.alloc(padding(data.length), 32)])
    const length = this.offset + 28 + json.length
    const head = Buffer.concat([Buffer.from('glTF'), Buffer.alloc(8)])
    head.writeUInt32LE(2, 4)
    head.writeUInt32LE(length, 8)
    return Buffer.concat([
      head,
      pair(json.length, 'JSON'),
      json,
      pair(this.offset, 'BIN\0'),
      ...this.parts,
    ])
  }
  async save(name, dir, validate = true) {
    const bytes = this.finish()
    const result = { name, bytes: bytes.length, sha256: digest(bytes) }
    if (validate) {
      const { issues, info } = await validateBytes(bytes, {
        uri: name,
        writeTimestamp: false,
        maxIssues: 400,
      })
      const codes = {}
      for (const msg of issues.messages) codes[msg.code] = (codes[msg.code] || 0) + 1
      result.validator = {
        errors: issues.numErrors,
        warnings: issues.numWarnings,
        information: issues.numInfos,
        codes,
      }
      result.triangles = info.totalTriangleCount
      result.vertices = info.totalVertexCount
      if (issues.numErrors || issues.numWarnings)
        console.log(issues.messages.filter((s) => s.severity < 2).slice(0, 4))
      assert(!issues.numErrors, 'Invalid glTF')
    }
    await writeFile(new URL(name, dir), bytes)
    return result
  }
}
