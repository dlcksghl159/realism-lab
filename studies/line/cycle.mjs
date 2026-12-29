import { experiment, device, quick } from './experiment.mjs'
import { stops } from '../../web/line/tour.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir = new URL('../../.local/line/loops/', import.meta.url)
await mkdir(dir, { recursive: true })
const shots = process.argv.includes('--stills')
const width = quick ? 480 : 960,
  height = quick ? 270 : 540
const results = []
const combinations = [
  [false, false, false],
  [false, false, 'add'],
  [false, false, true],
  [false, true, false],
  [false, true, 'add'],
  [false, true, true],
  [true, true, false],
  [true, true, 'add'],
  [true, true, true],
]
await experiment(
  'cycle-stage.js',
  async (p) => {
    let tier
    for (const [small, all, cycle] of combinations) {
      if (tier !== small) {
        await p.evaluate((s) => window.run.setup(s), small)
        tier = small
      }
      const rows = []
      for (let i = 0; i < stops.length; i++) {
        const { slide, ...row } = await p.evaluate(
          (settings) => window.run.measure(...settings),
          [i, cycle, all, shots && all && !small && cycle !== 'add'],
        )
        rows.push(row)
        for (const [j, frame] of slide.entries()) {
          const file = row.key + '-' + (cycle ? 'lock' : 'free') + '-' + j + '.png'
          await writeFile(new URL(file, dir), Buffer.from(frame.split(',')[1], 'base64'))
        }
      }
      const sum = (key) => rows.reduce((s, r) => s + r[key], 0)
      const marked = sum('marked'),
        mean = sum('sum') / sum('count')
      console.log({
        small,
        all,
        cycle,
        marked,
        mean,
        views: rows.map((r) => r.marked),
        max: Math.max(...rows.map((r) => r.max)),
        repeat: Math.max(...rows.map((r) => r.repeat.marked)),
        step: rows.reduce((s, r) => s + r.cross.marked, 0),
        regular: rows.reduce((s, r) => s + r.normal.marked, 0),
      })
      results.push({ small, all, cycle, marked, mean, rows })
    }
  },
  { width, height },
)
const name = (device ? 'angle2' : 'swift2') + (quick ? '-quick' : '') + '.json'
await writeFile(new URL(name, dir), JSON.stringify({ width, height, results }, null, 2) + '\n')
assert.ok(results[0].marked > 0)
assert.ok(results[1].marked <= 0.05 * results[0].marked)
assert.ok(results[2].marked <= 0.1 * results[1].marked)
for (const check of results) {
  for (const r of check.rows) {
    assert.ok(r.repeat.marked < 0.00005 * width * height)
    if (check.cycle && check.all) {
      assert.ok(r.marked < 0.0005 * r.count, JSON.stringify(r))
      if (['apples', 'bridge'].includes(r.key)) assert.ok(r.material.marked > 0)
    }
  }
}
