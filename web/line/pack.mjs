/** Build-time transport for the miniature's geometry only. */
import { deflateSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { magic, unpack } from './mesh.js'

const fields = new Set(['contact', 'room', 'grove', 'grove-s', 'seeds', 'seeds-s'])
export const isMesh = (name) => name.endsWith('.bin') && !fields.has(name.slice(0, -4))

export async function packMesh(bytes) {
  const source = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length)
  const raw = await unpack(source)
  // Verify existing releases without rewriting them with a different zlib build.
  if (raw !== source) return bytes
  const header = Buffer.alloc(8)
  header.writeUInt32BE(magic)
  header.writeUInt32LE(bytes.length, 4)
  const packed = Buffer.concat([header, deflateSync(bytes, { level: 9 })])
  const check = await unpack(packed.buffer.slice(packed.byteOffset, packed.byteOffset + packed.length))
  assert.deepEqual(Buffer.from(check), bytes)
  return packed
}
