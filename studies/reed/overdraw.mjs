import { run } from './runner.mjs'
import { writeFileSync } from 'node:fs'
const rows = await run(() => window.timeGrid(), null, {
  entry: 'gate.mjs',
  gpu: process.argv.includes('--d3d11'),
})
const file = process.argv.find((s) => s.endsWith('.csv'))
if (file)
  writeFileSync(
    file,
    [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))].map((a) => a.join(',')).join('\n') +
      '\n',
  )
for (const width of [1366, 1920])
  for (const arm of ['free', 'center', 'border']) {
    const samples = rows.filter((r) => r.index >= 0 && r.width === width && r.arm === arm)
    const stats = (key) => {
      const times = samples.map((r) => r[key]).sort((x, y) => x - y)
      return [0.5, 0.95].map((t) => times[Math.ceil(times.length * t) - 1])
    }
    console.log(width, arm, samples.length, stats('ms'), stats('submit'))
  }
