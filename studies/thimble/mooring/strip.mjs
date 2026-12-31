/** Rebuild two straight-alpha PNG strips from the original 768 px plates. Node 22+. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { crc32, deflateSync, inflateSync } from 'node:zlib'

const input = process.argv[2]
const write = process.argv[3] === '--write'
if (!input || process.argv.length !== (write ? 4 : 3)) {
  throw Error('Pass a folder with the original plates. Add --write to save the strips.')
}
const file = name => new URL(name, import.meta.url)
const log = (await readFile(file('../cloth/renders.tsv'), 'utf8')).trim().split(/\r?\n/)
const records = new Map(log.slice(1).map(row => {
  const fields = row.split('\t')
  return [fields[0], fields.slice(-2)]
}))
const png = Buffer.from('89504e470d0a1a0a', 'hex')
const cell = 48
const cols = 24
const side = 768

// Only for the verified non-interlaced RGBA8 originals.
function decode(bytes) {
  assert(bytes.subarray(0, 8).equals(png))
  assert.equal(bytes.readUInt32BE(16), side)
  assert.equal(bytes.readUInt32BE(20), side)
  assert.equal(bytes.subarray(24, 29).toString('hex'), '0806000000')
  const blocks = []
  for (let i = 8; i < bytes.length;) {
    const n = bytes.readUInt32BE(i)
    if (bytes.toString('ascii', i + 4, i + 8) === 'IDAT') {
      blocks.push(bytes.subarray(i + 8, i + 8 + n))
    }
    i += n + 12
  }
  const stride = 4 * side + 1
  const buf = inflateSync(Buffer.concat(blocks), { maxOutputLength: side * stride })
  assert.equal(buf.length, side * stride)
  for (let row = 0; row < buf.length; row += stride) {
    const mode = buf[row]
    assert(mode <= 4)
    if (!mode) continue
    for (let i = row + 1; i < row + stride; i++) {
      const l = i > row + 4 ? buf[i - 4] : 0
      const t = row ? buf[i - stride] : 0
      if (mode === 1) buf[i] += l
      else if (mode === 2) buf[i] += t
      else if (mode === 3) buf[i] += (l + t) >> 1
      else {
        const d = row && i > row + 4 ? buf[i - stride - 4] : 0
        const a = Math.abs(t - d), b = Math.abs(l - d), c = Math.abs(l + t - 2 * d)
        buf[i] += a <= b && a <= c ? l : b <= c ? t : d
      }
    }
  }
  return buf
}

const light = Array.from({ length: 256 }, (_, i) => {
  const x = i / 255
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
})
function srgb(x) {
  const encoded = x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055
  return Math.round(255 * encoded)
}

function reduce(data, strip, column) {
  const size = side / cell
  for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
    let r = 0, g = 0, b = 0, alpha = 0
    for (let row = y * size; row < (y + 1) * size; row++) {
      let i = row * (4 * side + 1) + 1 + 4 * x * size
      for (let j = 0; j < size; j++, i += 4) {
        const a = data[i + 3]
        alpha += a
        r += a * light[data[i]]
        g += a * light[data[i + 1]]
        b += a * light[data[i + 2]]
      }
    }
    const at = y * (4 * cell * cols + 1) + 1 + 4 * (column * cell + x)
    strip[at + 3] = Math.round(alpha / (size * size))
    if (strip[at + 3]) {
      strip[at] = srgb(r / alpha)
      strip[at + 1] = srgb(g / alpha)
      strip[at + 2] = srgb(b / alpha)
    }
  }
}

function chunk(name, data) {
  const out = Buffer.alloc(12 + data.length)
  out.writeUInt32BE(data.length)
  out.write(name, 4)
  data.copy(out, 8)
  out.writeUInt32BE(crc32(out.subarray(4, -4)), data.length + 8)
  return out
}

const strips = []
for (const action of ['Rest', 'Run']) {
  const rows = Buffer.alloc(cell * (4 * cell * cols + 1))
  for (let i = 0; i < cols; i++) {
    const name = action.toLowerCase() + String(i).padStart(2, '0') + '-0-w13.png'
    const bytes = await readFile(join(input, name))
    const [count, hash] = records.get(name)
    assert.equal(bytes.length, +count)
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, name)
    reduce(decode(bytes), rows, i)
  }
  strips.push([action + '.png', rows])
}
for (const [name, rows] of strips) {
  if (write) {
    const head = Buffer.alloc(13)
    head.writeUInt32BE(cols * cell)
    head.writeUInt32BE(cell, 4)
    head.set([8, 6], 8)
    const bytes = Buffer.concat([png, chunk('IHDR', head), chunk('sRGB', Buffer.of(0)),
      chunk('IDAT', deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
    await writeFile(file(name), bytes)
  } else {
    // Our single IDAT starts after the signature, IHDR, sRGB and the block header.
    const bytes = await readFile(file(name))
    assert(rows.equals(inflateSync(bytes.subarray(54, -16))))
  }
  console.log(name, createHash('sha256').update(rows).digest('hex'))
}
