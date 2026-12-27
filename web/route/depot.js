import * as T from 'three'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'

const folder = new URL('./hall/', import.meta.url)
const atlas = ['slab', 'cement', 'masonry', 'rib', 'siding', 'timber', 'diamond']
export function unpack(bytes) {
  const header = new DataView(bytes).getUint32(0, true)
  const data = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, header)))
  if (data.version !== 1 || data.stride !== 24) throw Error('Unknown depot format')
  let i = 4 + header
  function read(count, stride, length, mode = 'ATTRIBUTES') {
    const result = new Uint8Array(count * stride)
    MeshoptDecoder.decodeGltfBuffer(result, count, stride, new Uint8Array(bytes, i, length), mode)
    i += length
    return result
  }
  const meshes = []
  for (const r of data.groups) {
    const a = read(r.n, 24, r.bytes)
    const indices = read(r.m * 3, 4, r.idx, 'TRIANGLES')
    const q = new Int16Array(a.buffer),
      s = new Int8Array(a.buffer)
    const p = new Float32Array(r.n * 3),
      n = new Int8Array(r.n * 3),
      uv = new Float32Array(r.n * 2)
    const color = new Uint8Array(r.n * 4),
      extra = new Uint8Array(r.n * 2),
      bake = new Uint8Array(r.n * 4)
    for (let j = 0; j < r.n; j++) {
      const k = j * 24
      for (let t = 0; t < 3; t++) {
        p[j * 3 + t] = q[j * 12 + t] / r.scale
        n[j * 3 + t] = s[k + 10 + t]
        color[j * 4 + t] = a[k + 14 + t]
      }
      for (let t = 0; t < 4; t++) bake[j * 4 + t] = a[k + 20 + t]
      for (let t = 0; t < 2; t++) uv[j * 2 + t] = q[j * 12 + 3 + t] / 1536
      color[j * 4 + 3] = a[k + 17]
      extra[j * 2] = a[k + 13]
      extra[j * 2 + 1] = a[k + 18]
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(p, 3))
    g.setAttribute('normal', new T.BufferAttribute(n, 3, true))
    g.setAttribute('paint', new T.BufferAttribute(color, 4, true))
    g.setAttribute('coat', new T.BufferAttribute(extra, 2, true))
    g.setAttribute('bounce', new T.BufferAttribute(bake, 4, true))
    if (r.tex !== 'plain') g.setAttribute('uv', new T.BufferAttribute(uv, 2))
    g.setIndex(new T.BufferAttribute(new Uint32Array(indices.buffer), 1))
    g.computeBoundingSphere()
    meshes.push({ ...r, geometry: g })
  }
  const [base, step, [nx, ny, nz]] = data.light.probes
  const voxels = nx * ny * nz
  const source = read(voxels * 6, 4, data.sampling)
  if (i !== bytes.byteLength) throw Error('Depot length mismatch')
  // Trilinear within each directional slab. Clamp to its first and last texel centres.
  const grid = new Uint8Array(voxels * 6 * 4)
  for (let j = 0; j < voxels; j++)
    for (let f = 0; f < 6; f++)
      for (let t = 0; t < 4; t++) grid[4 * (f * voxels + j) + t] = source[j * 24 + f * 4 + t]
  const lightVolume = new T.Data3DTexture(grid, nz, ny, 6 * nx)
  lightVolume.type = T.UnsignedByteType
  lightVolume.format = T.RGBAFormat
  lightVolume.minFilter = lightVolume.magFilter = T.LinearFilter
  lightVolume.needsUpdate = true
  const volume = {
    lightVolume: { value: lightVolume },
    origin: { value: new T.Vector3(...base) },
    spacing: { value: new T.Vector3(...step) },
    counts: { value: new T.Vector3(nx, ny, nz) },
  }
  return { light: data.light, meshes, volume }
}
export async function depot(onProgress = () => {}) {
  const texture = new T.TextureLoader()
  const maps = {},
    pairs = {}
  let done = 0
  const total = 4 + atlas.length * 2
  async function load(promise) {
    const data = await promise
    onProgress(++done, total)
    return data
  }
  async function image(name, color = false) {
    const tex = await load(texture.loadAsync(new URL(name + '.webp', folder).href))
    tex.anisotropy = 4
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    if (color) tex.colorSpace = T.SRGBColorSpace
    return tex
  }
  const store = fetch(new URL('depot.bin', folder)).then(async (r) => {
    if (!r.ok) throw Error('Could not load depot')
    const raw = await r.arrayBuffer()
    await MeshoptDecoder.ready
    return unpack(raw)
  })
  const [scene, hdr, decals, patina] = await Promise.all([
    load(store),
    load(new HDRLoader().loadAsync(new URL('window.hdr', folder).href)),
    image('print', true),
    image('patina'),
    ...atlas.map(async (k) => {
      const [c, n] = await Promise.all([image(k + '-c', true), image(k + '-n')])
      maps[k] = c
      pairs[k] = n
    }),
  ])
  maps.print = decals
  maps.patina = patina
  hdr.mapping = T.EquirectangularReflectionMapping
  return { ...scene, maps, pairs, hdr }
}
