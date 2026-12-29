/** Rational reference, all velocities in eighths, all ticks at integer Hz. */
import { pixelGrid, grids } from '../../skills/realism-lab/scripts/pixelgrid.mjs'
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
const speeds = [65, 127, 188, 433, 778]
const rates = [24, 30, 60, 90, 120, 144]
const anchors = [856, 857, 859, 860, 863]
const scales = [1, 2, 3, 4, 5, 6]
const counts = () => ({
  samples: 0,
  steps: 0,
  jumps: 0,
  stalls: 0,
  worst: 0,
  absolute: 0,
  gap: 0,
  peakGap: 0,
  lost: 0,
  onRoof: 0,
})
const table = () => Object.fromEntries(grids.map((k) => [k, counts()]))
const results = { base: table(), above: table() }
let runs = 0
// Rounding checked by integer division from a common denominator. Never subtract
// two rounded floats in the oracle. No offsets are approximated by a frame time.
for (const s of scales) {
  const rows = s === 1 ? results.base : results.above
  for (const hz of rates) {
    const den = 8 * hz
    const near = (t) => Math.floor((t + den / 2) / den)
    for (const v of speeds)
      for (const sign of [-1, 1])
        for (const screen of anchors) {
          runs++
          const target = screen * hz
          const last = []
          for (let n = 0; n < 8 * hz; n++) {
            const actor = -733 * hz + sign * v * n
            const camera = actor - target
            const rim = Math.ceil(actor / den)
            const pos = actor / den
            for (const key of grids) {
              const layer = pixelGrid(camera / den, s, key)
              const oracle = (w) => {
                switch (key) {
                  case 'world':
                    return s * (near(w) - near(camera))
                  case 'view':
                    return s * near(w - camera)
                  case 'remainder':
                    return s * near(w) - near(s * camera)
                  case 'output':
                    return near(s * (w - camera))
                }
              }
              const a = layer.project(pos),
                b = layer.project(rim),
                origin = layer.project(0)
              assert.equal(a, oracle(actor) || 0)
              assert.equal(b, oracle(rim * den) || 0)
              assert.equal(b + s, layer.project(rim + 1))
              const r = rows[key]
              const d = Math.abs(a * den - target * s) / den
              const diff = Math.abs((b - a) * den - (rim * den - actor) * s) / den
              r.samples++
              r.worst = Math.max(r.worst, d)
              r.absolute += d
              r.gap += diff
              r.peakGap = Math.max(r.peakGap, diff)
              // The continuous contact must lie strictly before the right (excluded) edge.
              // Its drawn marker occupies one display pixel at [a,a+1), sampled at a+0.5.
              if (actor < rim * den) {
                r.onRoof++
                r.lost += a + 0.5 >= b
              }
              if (last[key]) {
                r.steps++
                r.jumps += last[key][0] !== a
                r.stalls += last[key][1] === origin
              }
              last[key] = [a, origin]
            }
          }
        }
  }
}
for (const group of Object.values(results)) {
  assert.equal(group.output.jumps, 0)
  assert.ok(group.output.worst <= 0.5)
  assert.ok(group.output.peakGap <= 1)
  for (const r of Object.values(group)) {
    r.absolute = +(r.absolute / r.samples).toFixed(6)
    r.gap = +(r.gap / r.samples).toFixed(6)
    r.peakGap = +r.peakGap.toFixed(6)
  }
}
assert.ok(results.above.output.absolute < results.above.view.absolute)
const path = new URL('grid.json', import.meta.url)
const summary = { runs, results }
if (process.argv.includes('--write')) await writeFile(path, JSON.stringify(summary, null, 2) + '\n')
else assert.deepEqual(JSON.parse(await readFile(path)), summary)
console.log(runs, 'runs')
console.table(results.base)
console.table(results.above)
