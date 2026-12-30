/** Original pixel plates rendered from the same buffers as the game. Node 22. */
import { crc32, deflateSync, inflateSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { W, H } from '../../web/rowan/paint.mjs'
import { policies, plants } from '../../web/rowan/hedge.mjs'
import { frame } from '../../web/rowan/grid.mjs'
const put = (v) => {
  const b = Buffer.alloc(4)
  b.writeUInt32BE(v)
  return b
}
const chunk = (name, body) => {
  const src = Buffer.concat([Buffer.from(name), body])
  return Buffer.concat([put(body.length), src, put(crc32(src))])
}
function poster(name, w, h, pixel) {
  const buf = Buffer.alloc(h * (3 * w + 1))
  let k = 0
  for (let y = 0; y < h; y++) {
    k++
    for (let x = 0; x < w; x++) {
      const c = pixel(x, y)
      if (!Number.isInteger(c)) throw Error('Outside artwork')
      buf[k++] = c >>> 16
      buf[k++] = c >>> 8
      buf[k++] = c
    }
  }
  const head = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([put(w), put(h), Buffer.from([8, 2, 0, 0, 0])])),
  ])
  const tail = chunk('IEND', Buffer.alloc(0))
  const f = new URL('./' + name + '.png', import.meta.url)
  if (process.argv.includes('--record'))
    writeFileSync(f, Buffer.concat([head, chunk('IDAT', deflateSync(buf, { level: 9 })), tail]), {
      flag: 'wx',
    })
  const actual = readFileSync(f)
  assert(head.equals(actual.subarray(0, head.length)))
  assert(tail.equals(actual.subarray(-tail.length)))
  const data = actual.subarray(head.length, -tail.length)
  const packed = data.subarray(8, -4)
  assert(data.equals(chunk('IDAT', packed)))
  assert(buf.equals(inflateSync(packed)))
  console.log(name, w, h, 'pixels match')
}
const floor = Math.floor
const row = frame({ ripe: 37, marks: 0, wind: 1 })
poster('orchard', W * 3, H * 3, (x, y) => row[W * floor(y / 3) + floor(x / 3)])
// Compare the same bush unripe, ripe, and ripe under the nearest leaf.
const setup = [
  [0, 0],
  [1, 0],
  [1, 3],
]
const crops = setup.map(([ripe, wind]) =>
  policies.map((policy) => frame({ policy, wind, ripe, bw: true })),
)
const plant = plants[0]
poster('compare', 4 * 244 - 4, 3 * 168 - 4, (x, y) => {
  const i = x % 244,
    j = y % 168
  if (i >= 240 || j >= 164) return 0xfff7de
  return crops[floor(y / 168)][floor(x / 244)][
    (floor(j / 4) + plant.y - 24) * W + (floor(i / 4) + plant.x - 30)
  ]
})
// Keep all interaction targets the same while changing the final grid.
const examples = ['original', 'stamp', 'reserve'].map((layout) =>
  frame({ step: 4, wind: 3, ripe: 27, marks: 19, layout }),
)
poster('distance', 960, 3 * 194 - 4, (x, y) => {
  const i = floor(x / 10),
    j = y % 194
  if (j >= 190) return 0xfff7de
  return examples[floor(y / 194)][i + 96 * (floor(j / 10) + 27)]
})
