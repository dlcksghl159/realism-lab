/** Run in three fresh Node processes on a quiet machine after prepare.py. */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { endianness } from 'node:os'
import { supportGap } from '../../skills/realism-lab/scripts/support.mjs'

const root = fileURLToPath(new URL('../../.local/ground/cpu/', import.meta.url))
const input = JSON.parse(await readFile(root + 'inputs.json', 'utf8'))
const data = await readFile(root + 'points.bin')
const methods = ['points', 'unique', 'hull']
const orders = ['012', '021', '102', '120', '201', '210']
const session = Number(process.argv[2])
if (![0, 1, 2].includes(session) || endianness() !== 'LE')
  throw Error('Use sessions 0, 1 and 2 on a little-endian host')
const arrays = methods.map((k) =>
  input.items.map((item) => {
    const [offset, n] = item[k]
    if (!Number.isInteger(n) || n <= 0 || n % 3 !== 0 || offset + n * 8 > data.length)
      throw Error('Invalid batch input')
    return new Float64Array(data.buffer, data.byteOffset + offset, n)
  }),
)
if (input.items.length !== 378 || input.directions.length !== 24) throw Error('Missing cells')
const reference = new Float64Array(input.directions.length)
function batch(points, n) {
  let sum = 0
  for (let i = 0; i < points.length; i++) sum += supportGap(points[i], n)
  return sum
}
// Full warm-up and an individual tolerance check before any timer.
for (const [direction, n] of input.directions.entries()) {
  let total = 0
  for (const [i, item] of input.items.entries()) {
    const expected = item.heights[direction]
    total += expected
    for (const a of arrays) {
      const h = supportGap(a[i], n)
      if (!Number.isFinite(h) || Math.abs(h - expected) > 1e-8 * item.diagonal)
        throw Error('Projection mismatch ' + item.asset)
    }
  }
  for (const points of arrays) {
    if (Math.abs(batch(points, n) - total) > 1e-5) throw Error('Warm-up mismatch')
  }
  reference[direction] = total
}
const prepare = process.argv.includes('--verify-only')
if (!prepare) {
  const blocks = []
  for (let i = 0; i < input.directions.length; i++) for (const order of orders) blocks.push([i, order])
  let seed = 25179 + session
  for (let i = blocks.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const j = Math.floor((seed / 4294967296) * (i + 1))
    ;[blocks[i], blocks[j]] = [blocks[j], blocks[i]]
  }
  const lines = ['session,block,direction,order,position,method,ns,checksum,node']
  const timer = process.hrtime.bigint
  let sink = 0
  for (const [k, [id, order]] of blocks.entries()) {
    const n = input.directions[id]
    for (let pos = 0; pos < 3; pos++) {
      const index = Number(order[pos])
      const points = arrays[index]
      const start = timer()
      const value = batch(points, n)
      const ns = timer() - start
      sink += value
      if (!Number.isFinite(value) || Math.abs(reference[id] - value) > 1e-5)
        throw Error('Timed batch mismatch')
      lines.push([session, k, id, order, pos, methods[index], ns, value, process.version].join(','))
    }
  }
  await writeFile(root + 'session' + session + '.csv', lines.join('\n') + '\n', { flag: 'wx' })
  console.log(session, lines.length - 1, 'batches', process.version, sink)
} else console.log('Support geometry checked on', input.items.length, 'assets. No timings recorded.')
