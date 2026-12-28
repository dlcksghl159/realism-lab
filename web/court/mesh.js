import * as T from 'three'
import { MeshoptDecoder } from 'meshoptimizer/decoder'

// Split a 24-byte file record once. Three full-size typed views on it
// would allocate three WebGL stores. Static geometry needs no joint stream.
export function streams(v, ids, skinned, align = true) {
  const count = v.byteLength / 24
  const word = align ? 6 : 5,
    normal = align ? 4 : 3,
    color = skinned ? (align ? 12 : 11) : 8
  const shorts = new Int16Array(count * word)
  const normals = new Int8Array(count * normal)
  const paint = new Uint8Array(count * color)
  const source = new Uint8Array(v),
    xy = new Int16Array(v)
  for (let i = 0; i < count; i++) {
    const a = i * 12,
      b = i * 24,
      s = i * word,
      n = i * normal,
      p = i * color
    shorts[s] = xy[a]
    shorts[s + 1] = xy[a + 1]
    shorts[s + 2] = xy[a + 2]
    shorts[s + 3] = xy[a + 10]
    shorts[s + 4] = xy[a + 11]
    normals[n] = source[b + 6]
    normals[n + 1] = source[b + 7]
    normals[n + 2] = source[b + 8]
    if (skinned) for (let j = 0; j < 3; j++) paint[p + 8 + j] = source[b + 9 + j]
    for (let j = 0; j < 8; j++) paint[p + j] = source[b + 12 + j]
  }
  const geometry = new T.BufferGeometry()
  const pos = new T.InterleavedBuffer(shorts, word)
  const attr = new T.InterleavedBuffer(paint, color)
  function add(name, data, size, offset, normalized = false) {
    geometry.setAttribute(name, new T.InterleavedBufferAttribute(data, size, offset, normalized))
  }
  add('position', pos, 3, 0)
  add('normal', new T.InterleavedBuffer(normals, normal), 3, 0, true)
  if (skinned) add('links', attr, 3, 8)
  add('paint', attr, 4, 0, true)
  add('surface', attr, 4, 4, true)
  add('uv', pos, 2, 3)
  geometry.setIndex(new T.BufferAttribute(count <= 65535 ? Uint16Array.from(ids) : ids, 1))
  return geometry
}

export async function decode(buffer, pack = streams) {
  const length = new DataView(buffer).getUint32(0, true)
  const spec = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length)))
  const { size, vertexCount: count, indexCount, pitch } = spec
  const v = new ArrayBuffer(count * 24)
  const ids = new Uint32Array(indexCount)
  await MeshoptDecoder.ready
  MeshoptDecoder.decodeVertexBuffer(
    new Uint8Array(v),
    count,
    24,
    new Uint8Array(buffer, 4 + length, size),
  )
  MeshoptDecoder.decodeIndexBuffer(
    new Uint8Array(ids.buffer),
    indexCount,
    4,
    new Uint8Array(buffer, 4 + length + size),
  )
  const geometry = pack(v, ids, spec.joints.length > 0)
  const skin = spec.rests.map(() => new T.Matrix4())
  const bones = Object.fromEntries(spec.joints.map((name, i) => [name, i]))
  return { geometry, bones, skin, spec, scale: 1 / (pitch * 1000) }
}

export async function caster(buffer, geometry) {
  const n = new DataView(buffer).getUint32(0, true)
  if (!n || n % 3 || n > geometry.index.count) throw Error('Invalid shadow size')
  const ids = new Uint32Array(n)
  await MeshoptDecoder.ready
  MeshoptDecoder.decodeIndexBuffer(new Uint8Array(ids.buffer), n, 4, new Uint8Array(buffer, 4))
  if (ids.some((v) => v >= geometry.attributes.position.count)) throw Error('Invalid shadow index')
  const proxy = new T.BufferGeometry()
  for (const [name, a] of Object.entries(geometry.attributes)) proxy.setAttribute(name, a)
  proxy.setIndex(new T.BufferAttribute(ids, 1))
  return proxy
}
const scenery = new Set(['granite-pass', 'pavilion', 'terrace', 'crag', 'timber'])
export async function readAsset(base, key) {
  const source = base.small && scenery.has(key) ? base.small : base
  const r = await fetch(new URL(key + '.bin', source))
  if (!r.ok) throw new Error('Could not fetch ' + key)
  const model = await decode(await r.arrayBuffer(), base.pack)
  base?.loaded?.(key)
  return model
}

export async function map(base, key, repeat = true) {
  const tex = await new T.TextureLoader().loadAsync(new URL(key + '.webp', base).href)
  base?.loaded?.(key)
  tex.flipY = false
  if (repeat) {
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.anisotropy = 4
  } else {
    tex.generateMipmaps = false
    tex.minFilter = T.LinearFilter
  }
  return tex
}
