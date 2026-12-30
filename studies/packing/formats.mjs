// Input validation for this study's two small file profiles. No general image loader.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { crc32, inflateSync } from 'node:zlib'
import sharp from 'sharp'

sharp.concurrency(1)
sharp.cache(false)

export const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const signature = Buffer.from('89504e470d0a1a0a', 'hex')

function pngChunk(type, payload) {
  const data = Buffer.alloc(payload.length + 12)
  data.writeUInt32BE(payload.length)
  data.write(type, 4, 'ascii')
  payload.copy(data, 8)
  data.writeUInt32BE(crc32(data.subarray(4, -4)), data.length - 4)
  return data
}

export function packPNG(header, compressed) {
  return Buffer.concat([
    signature, pngChunk('IHDR', header), pngChunk('IDAT', compressed), pngChunk('IEND', Buffer.alloc(0)),
  ])
}

export function png(data, pilot = false) {
  assert(data.subarray(0, 8).equals(signature), 'PNG signature')
  const chunks = []
  for (let start = 8; start < data.length;) {
    const end = start + 8 + data.readUInt32BE(start)
    assert(end + 4 <= data.length, 'truncated chunk')
    assert.equal(crc32(data.subarray(start + 4, end)), data.readUInt32BE(end), 'chunk CRC')
    const type = data.toString('latin1', start + 4, start + 8)
    chunks.push([type, data.subarray(start + 8, end)])
    start = end + 4
  }
  const [head, header] = chunks.shift()
  const [tail, end] = chunks.pop()
  assert.equal(head, 'IHDR')
  assert.equal(tail, 'IEND')
  assert.equal(end.length, 0)
  assert.equal(header.length, 13)
  assert.deepEqual([...header.subarray(8)], [8, 2, 0, 0, 0], 'expected RGB8 without interlace')
  const width = header.readUInt32BE()
  const height = header.readUInt32BE(4)
  assert(width && height && width * height <= 4_000_000, 'outside corpus dimensions')
  const phys = pilot && chunks[0]?.[0] === 'pHYs' ? chunks.shift()[1].toString('hex') : '-'
  assert(chunks.length && chunks.every(([type]) => type === 'IDAT'), 'unexpected PNG chunks')
  if (!pilot) assert.equal(chunks.length, 1, 'expected one IDAT')
  const compressed = Buffer.concat(chunks.map(([, bytes]) => bytes))
  const stride = 1 + 3 * width
  const raw = inflateSync(compressed, { info: true, maxOutputLength: height * stride })
  assert.equal(raw.engine.bytesWritten, compressed.length, 'trailing data')
  assert.equal(raw.buffer.length, height * stride)
  const histogram = [0, 0, 0, 0, 0]
  for (let row = 0; row < height; row++) {
    const kind = raw.buffer[row * stride]
    assert(kind < 5, 'unknown PNG predictor')
    histogram[kind]++
  }
  return { width, height, header, compressed, filtered: raw.buffer, histogram, phys, idats: chunks.length }
}

export function webp(data) {
  assert.equal(data.toString('latin1', 0, 4), 'RIFF')
  assert.equal(data.readUInt32LE(4) + 8, data.length)
  assert.equal(data.toString('latin1', 8, 16), 'WEBPVP8L')
  const size = data.readUInt32LE(16)
  assert(size >= 5 && size + 20 + (size & 1) === data.length, 'expected one VP8L chunk')
  if (size & 1) assert.equal(data.at(-1), 0, 'RIFF padding')
  assert.equal(data[20], 0x2f)
  const bits = data.readUInt32LE(21)
  assert.equal(bits >>> 28, 0, 'unexpected alpha hint or version')
  const width = (bits & 16383) + 1
  const height = ((bits >>> 14) & 16383) + 1
  assert(width * height <= 4_000_000, 'outside corpus dimensions')
  return { width, height }
}

// Compare complete byte arrays. The VP8L alpha bit alone cannot prove opacity.
export async function decode(bytes, kind, shape, direct = true) {
  const { data, info } = await sharp(bytes).raw().toBuffer({ resolveWithObject: true })
  const { width, height } = shape
  assert.deepEqual([info.width, info.height, info.channels, info.depth], [width, height, 3, 'uchar'])
  assert.equal(data.length, 3 * width * height)
  if (direct) {
    const rgba = execFileSync('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-nostdin', '-xerror',
      '-f', 'image2pipe', '-c:v', kind, '-threads', '1', '-i', 'pipe:0',
      '-filter_threads', '1', '-frames:v', '1', '-pix_fmt', 'rgba',
      '-c:v', 'rawvideo', '-threads', '1', '-f', 'rawvideo', 'pipe:1',
    ], { input: bytes, maxBuffer: 4 * width * height + 1024, windowsHide: true })
    assert.equal(rgba.length, width * height * 4)
    for (let i = 0, j = 0; j < rgba.length; i += 3, j += 4) {
      if (rgba[j + 3] !== 255 || data[i] !== rgba[j] || data[i + 1] !== rgba[j + 1] ||
          data[i + 2] !== rgba[j + 2]) {
        throw new Error('Different RGB or unexpected alpha at pixel ' + j / 4)
      }
    }
  }
  return data
}
