/** Archive only pixels used to compare fruit and player marks. Includes all distinct sRGB inks. */
import assert from 'node:assert/strict'
import { gzipSync, gunzipSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import { W, H, paint, gray } from '../../web/rowan/paint.mjs'
import { plants, chosen, render, policies, matched, unripe } from '../../web/rowan/hedge.mjs'

assert.deepEqual(matched.map(gray), unripe.map(gray))
const ids = new Map([[0, 0]])
function key(c) {
  if (!ids.has(c)) ids.set(c, ids.size)
  return ids.get(c)
}
const cases = []
for (const reverse of [false, true]) {
  for (const wind of [0, 1, 2, 3]) {
    for (const normal of [false, true]) {
      for (const layer of ['none', 'behind', 'front']) {
        const setup = {
          wind,
          reverse,
          normal,
          marks: layer === 'none' ? 0 : 63,
          late: layer === 'front',
        }
        const ref = render({ ...setup, ripe: 0 })
        const right = policies.map((policy) => render({ ...setup, policy, ripe: 63 }))
        for (const [i, { x, y }] of plants.entries()) {
          const mark = paint()
          if (setup.marks) chosen(mark, i)
          const partial = policies.map((policy) => render({ ...setup, policy, ripe: 1 << i }))
          // Only one's own state may alter pixels in its cell. The other five can all change together.
          const details = []
          for (let k = 0; k < W * H; k++) {
            const own =
              k % W >= x - 25 &&
              k % W < x + 25 &&
              Math.floor(k / W) >= y - 30 &&
              Math.floor(k / W) < y + 22
            for (let j = 0; j < 4; j++)
              if (partial[j][k] !== (own ? right[j][k] : ref[k])) throw Error('Crossed a cell')
            if (!mark.pixels[k] && (!own || right.every((a) => a[k] === ref[k]))) continue
            assert(own)
            details.push([k, key(mark.pixels[k]), key(ref[k]), ...right.map((a) => key(a[k]))])
          }
          cases.push({ i, reverse, wind, normal, layer, details })
        }
        for (let k = 0; k < W * H; k++) {
          // Shared scenery lies outside every region, including the sign below each plant.
          if (right.some((a) => a[k] !== ref[k])) {
            if (
              !plants.some(
                ({ x, y }) =>
                  k % W >= x - 25 &&
                  k % W < x + 25 &&
                  Math.floor(k / W) >= y - 30 &&
                  Math.floor(k / W) < y + 22,
              )
            )
              throw Error('Nonlocal change')
          }
        }
      }
    }
  }
}
const records = { width: W, height: H, plants, inks: Array.from(ids.keys()), policies, cases }
const raw = Buffer.from(JSON.stringify(records))
const output = new URL('./pairs.json.gz', import.meta.url)
if (process.argv.includes('--record')) {
  writeFileSync(output, gzipSync(raw, { level: 9 }), { flag: 'wx' })
}
assert(raw.equals(gunzipSync(readFileSync(output))))
console.log(
  cases.length,
  'settings',
  ids.size - 1,
  'colors sampled. All single-plant and full-row renders agree.',
)
