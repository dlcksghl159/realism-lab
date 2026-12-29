/** Material experiments on rigid parts. RGB in the generated data maps is linear.
 *  G is roughness, B is metalness. R is ambient visibility when present. */
import { crc32, deflateSync } from 'node:zlib'
import assert from 'node:assert/strict'

const word = (n) => {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function chunk(tag, bytes) {
  const raw = Buffer.concat([Buffer.from(tag, 'ascii'), bytes])
  return Buffer.concat([word(bytes.length), raw, word(crc32(raw))])
}
function png(w, h, at) {
  const rows = Buffer.alloc(h * (3 * w + 1))
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const pixel = at(x, y),
        k = (3 * w + 1) * y + 1 + x * 3
      for (let i = 0; i < 3; i++) rows[k + i] = pixel[i]
    }
  const info = Buffer.concat([word(w), word(h), Buffer.from([8, 2, 0, 0, 0])])
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', info),
    chunk('IDAT', deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}
const byte = (t) => Math.round(255 * t)
export const pair = (a, i) => byte(a.surface.getX(i)) * 256 + byte(a.surface.getZ(i))
const rough = (k) => k >>> 8
const metal = (k) => k & 255
const lamp = (a, i) => byte(a.paint.getW(i)) === 9
export const color = (a, i) => [a.paint.getX(i), a.paint.getY(i), a.paint.getZ(i)].map((n) => n ** 2.2)
// The static visibility channel is sampled at the vertex. Moving contacts are a separate game effect.
export const light = (a, i) => Math.max(0.085, a.surface.getY(i)) ** 1.42

export function materials(asset, list, representation) {
  assert(['factors', 'rows', 'separate', 'split'].includes(representation))
  const direct = representation === 'factors',
    packed = representation === 'rows' || representation === 'split'
  const keys = new Set()
  for (const { geometry: g } of list) {
    for (let i = 0; i < g.index.count; i++) keys.add(pair(g.attributes, g.index.getX(i)))
  }
  const pairs = [...keys].sort((a, b) => a - b)
  const slots = new Map(pairs.map((k, i) => [k, i]))
  const rows = 2 ** Math.ceil(Math.log2(Math.max(4, pairs.length)))
  const sampler = asset.push('samplers', {
    magFilter: 9729,
    minFilter: 9729,
    wrapS: 33071,
    wrapT: 33071,
  })
  const texture = (name, w, h, read) => {
    const bufferView = asset.view(png(w, h, read))
    const source = asset.push('images', { name, mimeType: 'image/png', bufferView })
    return asset.push('textures', { name, sampler, source })
  }
  // Separate keeps both roughness and metalness constant over each triangle.
  const mr = direct
    ? null
    : texture(packed ? 'Visibility and metals' : 'Metals', packed ? 256 : 4, rows, (x, y) => {
        const k = pairs[Math.min(y, pairs.length - 1)]
        return [packed ? x : 255, rough(k), metal(k)]
      })
  const ao = packed ? mr : texture('Visibility', 256, 4, (x) => [x, 255, 0])
  const cache = new Map()
  function material(a, i) {
    const k = pair(a, i),
      emits = lamp(a, i)
    const id = direct || representation === 'split' ? k + (emits ? 65536 : 0) : Number(emits)
    if (cache.has(id)) return cache.get(id)
    const pbrMetallicRoughness = direct
      ? { roughnessFactor: rough(k) / 255, metallicFactor: metal(k) / 255 }
      : { metallicRoughnessTexture: { index: mr } }
    const name = emits
      ? 'Headlamp'
      : direct || representation === 'split'
        ? 'Metal_' + metal(k) + '_rough_' + rough(k)
        : 'Workshop'
    const mat = {
      name,
      pbrMetallicRoughness,
      occlusionTexture: { index: ao, texCoord: direct || packed ? 0 : 1 },
      ...(emits ? { emissiveFactor: color(a, i) } : {}),
    }
    const idx = asset.push('materials', mat)
    cache.set(id, idx)
    return idx
  }
  function coords(a, i) {
    const u = (0.5 + 255 * light(a, i)) / 256
    const v = (0.5 + slots.get(pair(a, i))) / rows
    return direct ? [u, 0.5] : packed ? [u, v] : [0.5, v, u, 0.5]
  }
  return { material, coords, pairs, rows }
}
