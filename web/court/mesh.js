import * as T from 'three'
import { MeshoptDecoder } from 'meshoptimizer/decoder'

export async function decode(buffer) {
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
  const geometry = new T.BufferGeometry()
  const bytes = new T.InterleavedBuffer(new Uint8Array(v), 24)
  const shorts = new T.InterleavedBuffer(new Int16Array(v), 12)
  function attribute(name, g, n, start, normalized = false) {
    geometry.setAttribute(name, new T.InterleavedBufferAttribute(g, n, start, normalized))
  }
  attribute('position', shorts, 3, 0)
  attribute('normal', new T.InterleavedBuffer(new Int8Array(v), 24), 3, 6, true)
  attribute('links', bytes, 3, 9)
  attribute('paint', bytes, 4, 12, true)
  attribute('surface', bytes, 4, 16, true)
  attribute('uv', shorts, 2, 10)
  geometry.setIndex(new T.BufferAttribute(ids, 1))
  const skin = spec.rests.map(() => new T.Matrix4())
  const bones = Object.fromEntries(spec.joints.map((name, i) => [name, i]))
  return { geometry, bones, skin, spec, scale: 1 / (pitch * 1000) }
}

export async function readAsset(base, key) {
  const r = await fetch(new URL(key + '.bin', base))
  if (!r.ok) throw new Error('Could not fetch ' + key)
  const model = await decode(await r.arrayBuffer())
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
