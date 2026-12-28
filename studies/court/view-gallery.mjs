/** Rebuild the camera arc and both solo-mask passes. Node 22. */
import { sampleContact, view, maskFor } from './view.mjs'
import { maskGap } from '../../skills/realism-lab/scripts/mask-gap.mjs'
import { studio } from './studio.mjs'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { crc32, deflateSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
const base = new URL('../../docs/duel/', import.meta.url)
const frames = new URL('frames/', base)
const spectrum = [0x0c171d, 0x82ded9, 0xcb6249, 0xffe7a3] // empty, blade, head, common
const mode = process.argv[2] || '--check'
assert(['--write', '--check', '--measures'].includes(mode))
const check = mode === '--check'
const cameras = Array.from({ length: 25 }, (_, i) => 75 - i * 5)
const variants = [
  ['end', 'early'],
  ['inset', 'fit'],
]
function marker(n) {
  let x = ''
  do {
    x = String.fromCharCode(97 + (n % 26)) + x
    n = Math.floor(n / 26) - 1
  } while (n >= 0)
  return x
}
function word(n) {
  const buf = Buffer.alloc(4)
  buf.writeUInt32BE(n)
  return buf
}
function chunk(title, b) {
  const data = Buffer.concat([Buffer.from(title), b])
  return Buffer.concat([word(b.length), data, word(crc32(data))])
}
function png(w, h, a, b) {
  const line = w / 4 + 1
  const buf = Buffer.alloc(line * h)
  for (let i = 0; i < a.length; i++) {
    const offset = Math.floor(i / w) * line + 1 + (i % w >> 2)
    buf[offset] |= (a[i] + 2 * b[i]) << (6 - (i % 4) * 2)
  }
  const header = Buffer.concat([word(w), word(h), Buffer.from([2, 3, 0, 0, 0])])
  const table = Buffer.concat(spectrum.map((x) => word(x).subarray(1)))
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', header),
    chunk('PLTE', table),
    chunk('IDAT', deflateSync(buf, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}
if (!check) await mkdir(frames, { recursive: true })
if (mode === '--write')
  await studio(
    async (p, still) => {
      for (const [target, id] of variants) {
        for (const [i, az] of cameras.entries()) {
          const { eye, focus, fov } = view(az, 0)
          await still(
            id + '-' + marker(i),
            {
              w: 1280,
              h: 720,
              t: target === 'end' ? 209 : 211,
              bend: true,
              effects: false,
              target,
              eye,
              focus,
              fov,
              aperture: 1.74,
            },
            0.906,
            frames,
          )
        }
      }
    },
    undefined,
    undefined,
    'wrap',
  )
const sweep = JSON.parse(await readFile(new URL('view.json', import.meta.url)))
const summary = { cameras }
const photos = {}
const raw = {}
let bytes = 0
for (const [target, id] of variants) {
  const pair = sampleContact(target)
  const record = sweep[target]
  assert.equal(record.near.gap, pair.near.gap)
  const keys = []
  for (const [i, az] of cameras.entries()) {
    const { matrix } = view(az, 0)
    const label = id + '-' + marker(i)
    const src = await readFile(new URL(label + '.webp', frames))
    bytes += src.length
    photos[label] = createHash('sha256').update(src).digest('hex')
    const r = record.rows.find((row) => row[0] === az && row[1] === 0)
    const data = {}
    for (const [k, w] of [320, 960, 1920].entries()) {
      const h = (w * 9) / 16
      const a = maskFor(pair.blade, matrix, w, h),
        b = maskFor(pair.mask, matrix, w, h)
      const m = maskGap(w, h, a, b)
      assert.notEqual(m.gap, null)
      const line = [m.countA, m.countB, m.overlap, +m.gap.toFixed(4)]
      if (k === 2) {
        raw[label] = line
        continue
      }
      assert.deepEqual(line, r[k + 2])
      const file = new URL(label + '-' + w + '.png', frames)
      if (check) {
        // DEFLATE bytes can change across zlib releases. Compare the unpacked scanlines.
        const { inflateSync } = await import('node:zlib')
        const restored = (f) => inflateSync(f.subarray(65, f.length - 16))
        const prior = await readFile(file),
          next = png(w, h, a, b)
        assert.deepEqual(prior.subarray(0, 57), next.subarray(0, 57))
        assert.deepEqual(restored(prior), restored(next))
      } else await writeFile(file, png(w, h, a, b))
      data[w] = { pixels: m.overlap, gap: line[3], points: [...m.a, ...m.b] }
    }
    keys.push({ az, label, ...data })
  }
  summary[id] = { time: pair.wall, phase: pair.phase, mm: pair.near.gap, keys }
}

for (const [path, data] of [
  [new URL('views.json', base), summary],
  [new URL('view-arc.json', import.meta.url), { photos, raw }],
]) {
  if (check) assert.deepEqual(JSON.parse(await readFile(path)), data)
  else await writeFile(path, JSON.stringify(data) + '\n')
}
console.log('Views and layers', Object.keys(photos).length * 3, 'Photo bytes', bytes)
