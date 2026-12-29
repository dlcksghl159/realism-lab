import assert from 'node:assert/strict'
import { experiment } from './experiment.mjs'
import { probes, source } from './light.mjs'

const lookup = await source()
const grid = probes(61)
grid.push(
  [0, 0, 1],
  [0, 1, 0],
  [0, -1, 0],
  [0.00001, 0, 1],
  [-0.00001, 0, 1],
  [0, 0, -1],
  [1, 0, 0],
  [-1, 0, 0],
)
const queries = Array.from({ length: 21 }, (_, i) => grid.map((p) => [...p, i * 0.05])).flat()
const expected = queries.map((q) => lookup(q.slice(0, 3), q[3]))
await experiment('lookup.js', async (page, errors) => {
  const pixels = await page.evaluate((q) => window.probe(q), queries)
  assert.deepEqual(errors, [])
  let max = 0,
    sum = 0,
    energy = 0,
    worst = 0
  for (const [i, p] of pixels.entries()) {
    for (const [j, v] of p.entries()) {
      const error = Math.abs(v - expected[i][j])
      if (error > max) {
        max = error
        worst = i
      }
      sum += error
      energy += expected[i][j]
    }
  }
  console.log(pixels.length, {
    max,
    ratio: sum / energy,
    worst,
    query: queries[worst],
    out: pixels[worst],
    expected: expected[worst],
  })
  assert.ok(sum / energy < 0.011)
})
