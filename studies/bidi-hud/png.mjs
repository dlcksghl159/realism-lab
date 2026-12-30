// Decode the lossless RGB and RGBA screen captures produced for this fixture.
// Retain RGB only after confirming the entire image is opaque.
import assert from 'node:assert/strict'
import { inflateSync, deflateSync } from 'node:zlib'

function predict(a, b, c) {
  const guess = a + b - c
  const left = Math.abs(guess - a)
  const up = Math.abs(guess - b)
  const corner = Math.abs(guess - c)
  if (left <= up && left <= corner) return a
  return up <= corner ? b : c
}

export function raster(image, w, h) {
  assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  let channels
  const parts = []
  for (let i = 8; i < image.length; ) {
    const n = image.readUInt32BE(i)
    const type = image.toString('ascii', i + 4, i + 8)
    const block = image.subarray(i + 8, i + 8 + n)
    if (type === 'IHDR') {
      assert.equal(block.readUInt32BE(0), w)
      assert.equal(block.readUInt32BE(4), h)
      assert.equal(block[8], 8)
      assert.ok([2, 6].includes(block[9]))
      channels = block[9] === 2 ? 3 : 4
      assert.deepEqual([...block.subarray(10)], [0, 0, 0])
    }
    if (type === 'IDAT') parts.push(block)
    if (type === 'IEND') break
    i += 12 + n
  }
  const raw = inflateSync(Buffer.concat(parts))
  const stride = w * channels
  assert.equal(raw.length, (stride + 1) * h)
  const rgb = Buffer.alloc(w * h * 3)
  let k = 0, out = 0
  let previous = Buffer.alloc(stride)
  for (let y = 0; y < h; y++) {
    const filter = raw[k++]
    assert.ok(filter <= 4)
    const here = raw.subarray(k, k + stride)
    k += stride
    for (let i = 0; i < stride; i++) {
      const a = i < channels ? 0 : here[i - channels]
      const b = previous[i]
      const c = i < channels ? 0 : previous[i - channels]
      if (filter === 1) here[i] += a
      if (filter === 2) here[i] += b
      if (filter === 3) here[i] += (a + b) >> 1
      if (filter === 4) here[i] += predict(a, b, c)
      if (channels === 4 && i % 4 === 3) {
        if (here[i] !== 255) throw Error('Non-opaque capture')
      } else rgb[out++] = here[i]
    }
    previous = here
  }
  return rgb
}

export function cut(image, width, x, y, w = 320, h = 48) {
  const tile = Buffer.alloc(w * h * 3)
  for (let i = 0; i < h; i++) {
    const start = 3 * ((i + y) * width + x)
    image.copy(tile, 3 * w * i, start, start + 3 * w)
  }
  return tile
}

// Write the illustrated sheets as unfiltered RGB rows. Python can then
// check each card directly against the archived pixels with zlib alone.
export function plainPng(rgb, width, height) {
  const chunk = (type, data) => {
    const result = Buffer.alloc(12 + data.length)
    result.writeUInt32BE(data.length)
    result.write(type, 4)
    data.copy(result, 8)
    let value = -1
    for (const byte of result.subarray(4, -4)) {
      value ^= byte
      for (let i = 0; i < 8; i++) value = (value >>> 1) ^ ((value & 1) ? 0xedb88320 : 0)
    }
    result.writeUInt32BE((~value) >>> 0, result.length - 4)
    return result
  }
  const header = Buffer.alloc(13)
  header.writeUInt32BE(width)
  header.writeUInt32BE(height, 4)
  header[8] = 8
  header[9] = 2
  const stride = width * 3
  const scan = Buffer.alloc(height * (stride + 1))
  for (let i = 0; i < height; i++)
    rgb.copy(scan, i * (stride + 1) + 1, i * stride, (i + 1) * stride)
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', header), chunk('IDAT', deflateSync(scan, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}
