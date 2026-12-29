// Keep the perch stationary as the actor lifts its feet.
import { endianness } from 'node:os'
import { writeFileSync } from 'node:fs'
import { willow } from '../../../web/reed/willow.mjs'

if (endianness() !== 'LE') throw Error('Little-endian capture required')
const mesh = willow(1)
const { position, normal, color, ink, uv } = mesh.attributes
const block = (attr) => Buffer.from(attr.array.buffer, attr.array.byteOffset, attr.array.byteLength)
const output = Buffer.concat([
  Buffer.from(new Uint32Array([position.count, mesh.index.count]).buffer),
  Buffer.from(Uint32Array.from(mesh.index.array).buffer),
  ...[position, normal, color, ink, uv].map(block),
])
writeFileSync(process.argv[2], output)
console.log(position.count, mesh.index.count / 3, output.length)
