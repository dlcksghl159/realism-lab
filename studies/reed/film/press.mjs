import { run } from '../runner.mjs'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const frames = [91, 246, 521, 659, 771, 874, 1039, 1211, 1277, 1417]
const rows = await run(
  async (numbers) => {
    const all = []
    for (const i of numbers) {
      all.push(...window.compareFrame(i))
      await new Promise((done) => setTimeout(done, 0))
    }
    return all
  },
  frames,
  { gpu: process.argv.includes('--d3d11'), entry: 'film/press-stage.mjs' },
)
assert.equal(rows.length, 90)
const path = process.argv.find((s) => s.endsWith('.csv'))
if (path)
  writeFileSync(
    path,
    [Object.keys(rows[0]), ...rows.map(Object.values)].map((a) => a.join(',')).join('\n') + '\n',
  )
for (const ref of [1, 2]) {
  const variant = (name) => rows.filter((r) => r.name === name && r.reference === ref)
  for (const name of ['rotation', 'still', 'mix', 'sorted', 'film']) {
    const r = variant(name)
    if (!r.length) continue
    const mean = (key) => r.reduce((v, a) => v + a[key], 0) / r.length
    const rank = (key) => r.filter((v, i) => v[key] < variant('sorted')[i][key]).length
    console.log(
      ref,
      name,
      ...['mae', 'tile', 'eight'].map((k) => mean(k).toFixed(3)),
      rank('mae'),
      rank('tile'),
      rank('eight'),
    )
  }
}
