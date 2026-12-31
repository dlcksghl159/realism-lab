import { decode as geometry } from '../court/mesh.js'

// RLG1 + little-endian length + a zlib stream of the original Meshopt file.
// Local studies, the bench plinth and older cached files still use the raw layout.
export const magic = 0x524c4731
const limit = 2 * 1024 * 1024

async function bounded(stream, max) {
  const reader = stream.getReader()
  const chunks = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.byteLength
    if (size > max) {
      await reader.cancel()
      throw Error('Oversized Line mesh')
    }
    chunks.push(value)
  }
  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return bytes.buffer
}

export async function unpack(buffer) {
  if (buffer.byteLength < 8 || buffer.byteLength > limit) throw Error('Invalid Line mesh size')
  const header = new DataView(buffer)
  if (header.getUint32(0) === magic) {
    const size = header.getUint32(4, true)
    if (size < 8 || size > limit) throw Error('Invalid Line mesh length')
    const stream = new Blob([new Uint8Array(buffer, 8)]).stream()
    buffer = await bounded(stream.pipeThrough(new DecompressionStream('deflate')), size)
    if (buffer.byteLength !== size) throw Error('Incomplete Line mesh')
  }
  // Bound the allocations in the shared geometry reader before passing it the original bytes.
  const length = new DataView(buffer).getUint32(0, true)
  if (!length || length > 4096 || 4 + length >= buffer.byteLength) throw Error('Invalid mesh header')
  const spec = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, length)))
  const valid = (v, max) => Number.isInteger(v) && v > 0 && v <= max
  if (
    !valid(spec.size, buffer.byteLength - 4 - length - 1) ||
    !valid(spec.vertexCount, 262144) ||
    !valid(spec.indexCount, 1048576) ||
    spec.indexCount % 3 ||
    !Number.isFinite(spec.pitch) ||
    spec.pitch <= 0 ||
    !Array.isArray(spec.joints) ||
    spec.joints.length > 16 ||
    !Array.isArray(spec.rests) ||
    spec.rests.length !== spec.joints.length
  )
    throw Error('Invalid Line mesh fields')
  return buffer
}

export async function decode(buffer) {
  return geometry(await unpack(buffer))
}

export async function readMesh(response) {
  return decode(await bounded(response.body, limit))
}
