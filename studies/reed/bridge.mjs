import { run } from './runner.mjs'
import { writeFileSync } from 'node:fs'
const taper = process.argv.includes('--taper'),
  extra = process.argv.includes('--extra'),
  detail = process.argv.includes('--half') ? 0.5 : 1
const rows = await run(
  (o) => window.measureBridge(o),
  { taper, extra, detail },
  { entry: 'coverage.mjs', gpu: process.argv.includes('--d3d11') },
)
const path = process.argv.find((s) => s.endsWith('.csv'))
if (path)
  writeFileSync(
    path,
    [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))].map((row) => row.join(',')).join('\n') +
      '\n',
  )
for (const value of taper ? [0, 10, 20, 30, 40, 50] : [-1, 0, 1, 2, 4, 6, 10]) {
  const selected = rows.filter((k) => k.value === value && k.spread > 0)
  const sum = (prop) => selected.reduce((a, b) => a + b[prop], 0)
  console.log(
    value,
    selected.length,
    ...Object.keys(selected[0]).slice(5).map(sum),
    'worst loss',
    Math.max(...selected.map((d) => d.lost)),
  )
}
