import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { contacts, crossing, model, turn } from './audit.mjs'
import { figure } from './figure.mjs'
import { report } from './measure.mjs'
import { specimen } from './specimen.mjs'

function compare(file, generated) {
  const stored = readFileSync(new URL(file, import.meta.url), 'utf8').replaceAll('\r\n', '\n')
  const a = stored.split('\n'), b = generated.split('\n')
  for (let j = 0; j < Math.max(a.length, b.length); j++) {
    assert.equal(b[j], a[j], `${file} line ${j + 1} changed`)
  }
}

for (const detail of [0, 1]) {
  const a = specimen(1, detail)
  assert.deepEqual(a, detail ? specimen() : specimen(1, detail), 'repeat draw changed')
  assert.notDeepEqual(a.wood.position, specimen(2, detail).wood.position, 'seed ignored')
}
const rows = report()
compare('cuts.tsv', rows)
assert.equal(rows.trimEnd().split('\n').length, 145)
compare('contact.svg', figure())

// Follow-up after seeing the single reversal in the matched meshes.
// Test all pairs directly, including those culled from the original table.
const patterns = {}
for (let seed = 41; seed <= 56; seed++) {
  const high = model(seed, 1), low = model(seed, 0)
  if (seed === 46) {
    for (const item of [high, low]) {
      const example = contacts(item, 35).find(p => p.i === 149 && p.j === 11)
      assert.deepEqual(example, { i: 149, j: 11, tip: false, chord: true, cut: item === low })
    }
  }
  for (const angle of [-35, 35]) {
    for (let i = 0; i < high.leaves.length; i++) {
      const h = turn(high.leaves[i], angle), l = turn(low.leaves[i], angle)
      for (let j = 0; j < high.fruit.length; j++) {
        const a = high.fruit[j], b = low.fruit[j]
        const code = [crossing(h, a), crossing(h, b), crossing(l, a), crossing(l, b)].map(Number).join('')
        patterns[code] = (patterns[code] || 0) + 1
      }
    }
  }
}
assert.deepEqual(patterns, {
  '0000': 87543, '0010': 3, '0011': 1, '1000': 6, '1010': 11,
  '1100': 2, '1110': 7, '1111': 183,
}, 'detail swap changed')
console.log('24 seeds, 144 pose rows, two sections and 87,756 detail swaps passed.')

// Optional Node 22 check for this one RGB file with one IDAT.
// Compare decompressed scanlines so DEFLATE choices may differ.
if (process.argv.includes('--preview')) {
  const { preview } = await import('./preview.mjs')
  const { crc32, inflateSync } = await import('node:zlib')
  const file = readFileSync(new URL('canopy.png', import.meta.url))
  const expected = preview()
  assert(file.subarray(0, 33).equals(expected.subarray(0, 33)), 'PNG header')
  assert(file.subarray(-12).equals(expected.subarray(-12)), 'PNG end')
  assert.equal(file.readUInt32BE(33), file.length - 57, 'PNG payload length')
  assert.equal(file.readUInt32BE(file.length - 16), crc32(file.subarray(37, -16)), 'PNG checksum')
  const unpack = bytes => inflateSync(bytes.subarray(41, -16), { maxOutputLength: 1573376 })
  assert(unpack(file).equals(unpack(expected)), 'preview scanlines changed')
  console.log('The seed 49 preview scanlines match.')
}
