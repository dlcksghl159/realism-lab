import { BufferGeometry, BufferAttribute, Mesh, Group } from 'three'
import { MeshoptDecoder as decoder } from 'three/addons/libs/meshopt_decoder.module.js'

export const locationOf = (name) => new URL('./workshop/' + name, import.meta.url).href
export async function model(name) {
  const response = await fetch(locationOf(name + '.bin'))
  if (!response.ok) throw Error('Missing ' + name)
  const buffer = await response.arrayBuffer()
  await decoder.ready
  return unpack(buffer)
}
export function unpack(buffer) {
  const length = new DataView(buffer).getUint32(0, true)
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length)))
  if (meta.version !== 1 || meta.stride !== 24) throw Error('Unknown model')
  let start = 4 + length
  function decode(count, width, n, type) {
    const dest = new Uint8Array(count * width)
    decoder.decodeGltfBuffer(dest, count, width, new Uint8Array(buffer, start, n), type)
    start += n
    return dest
  }
  const parts = {},
    pivots = {}
  for (const g of meta.groups) {
    const { count, tri, streams, pos, uv: step, key } = g
    const bytes = decode(count, 24, streams[0], 'ATTRIBUTES')
    const shorts = new Int16Array(bytes.buffer)
    const idx = decode(tri * 3, 4, streams[1], 'TRIANGLES')
    const p = new Float32Array(count * 3),
      n = new Float32Array(count * 3),
      uv = new Float32Array(count * 2)
    const paint = new Uint8Array(count * 4),
      shade = new Uint8Array(count * 4),
      skin = new Uint8Array(count * 2)
    for (let i = 0; i < count; i++) {
      const a = i * 24,
        b = i * 12
      const x = shorts[b + 5] / 32767,
        y = shorts[b + 6] / 32767,
        z = 1 - Math.abs(x) - Math.abs(y)
      const u = z < 0 ? (1 - Math.abs(y)) * (x >= 0 ? 1 : -1) : x,
        v = z < 0 ? (1 - Math.abs(x)) * (y >= 0 ? 1 : -1) : y
      const inv = 1 / Math.sqrt(u * u + v * v + z * z)
      n[3 * i] = u * inv
      n[3 * i + 1] = v * inv
      n[3 * i + 2] = z * inv
      for (let j = 0; j < 3; j++) p[3 * i + j] = shorts[b + j] / pos[j]
      for (let j = 0; j < 2; j++) {
        uv[2 * i + j] = shorts[b + 3 + j] / step[j]
        skin[2 * i + j] = bytes[a + 14 + j]
      }
      for (let j = 0; j < 4; j++) {
        paint[4 * i + j] = bytes[a + 16 + j]
        shade[4 * i + j] = bytes[a + 20 + j]
      }
    }
    const data = new BufferGeometry()
    data.setAttribute('position', new BufferAttribute(p, 3))
    data.setAttribute('normal', new BufferAttribute(n, 3))
    data.setAttribute('uv', new BufferAttribute(uv, 2))
    data.setAttribute('pigment', new BufferAttribute(paint, 4, true))
    data.setAttribute('skin', new BufferAttribute(skin, 2, false))
    data.setAttribute('rays', new BufferAttribute(shade, 4, true))
    const source = new Uint32Array(idx.buffer)
    data.setIndex(new BufferAttribute(count < 65535 ? new Uint16Array(source) : source, 1))
    data.computeBoundingSphere()
    parts[key] = data
    pivots[key] = g.origin
  }
  if (start !== buffer.byteLength) throw Error('Truncated model')
  return { parts, pivots, sockets: meta.sockets }
}

export function assemble(data, material) {
  const pieces = {},
    root = new Group()
  for (const [name, geo] of Object.entries(data.parts)) {
    const piece = new Mesh(geo, typeof material === 'function' ? material(name) : material)
    piece.position.fromArray(data.pivots[name])
    piece.name = name
    root.add(piece)
    pieces[name] = piece
  }
  return { root, pieces, pivots: data.pivots, sockets: data.sockets }
}
