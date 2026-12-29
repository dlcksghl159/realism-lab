import { experiment, device } from './experiment.mjs'
import { stops } from '../../web/line/tour.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const width = 766,
  height = 432
const dir = new URL('../../.local/line/loops/', import.meta.url)
const results = []
await mkdir(dir, { recursive: true })
await experiment(
  'cycle-stage.js',
  async (p) => {
    await p.evaluate(() => window.run.setup(false))
    for (const laps of [1, 256]) {
      for (const cycle of ['add', true]) {
        const rows = []
        for (let i = 0; i < stops.length; i++) {
          const row = await p.evaluate(
            (opts) => window.run.measure(...opts),
            [i, cycle, true, false, laps, true],
          )
          rows.push(row)
        }
        const sum = (k) => rows.reduce((s, r) => s + r[k], 0)
        const max = (k) => Math.max(...rows.map((r) => r[k]))
        const summary = {
          laps,
          cycle,
          marked: sum('marked'),
          worst: max('max'),
          peak: max('peak'),
          mean: sum('sum') / sum('count'),
        }
        results.push({ ...summary, rows })
        console.log(
          summary,
          rows.map((r) => r.marked),
        )
      }
    }
  },
  { width, height },
)
await writeFile(
  new URL('precision-' + (device ? 'angle' : 'swift') + '.json', dir),
  JSON.stringify({ width, height, results }, null, 2) + '\n',
)
for (let i = 1; i < results.length; i += 2) {
  const r = results[i]
  assert.ok(r.marked <= 0.1 * results[i - 1].marked)
  assert.ok(r.worst < 0.00005 * width * height)
  for (const row of r.rows)
    if (['apples', 'bridge'].includes(row.key)) assert.ok(row.material.marked > 0)
}
