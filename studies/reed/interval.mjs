import { run } from './runner.mjs'
import { writeFileSync } from 'node:fs'
const rows = await run(() => window.pupilCosts(), null, {
  entry: 'intervals.mjs',
  gpu: process.argv.includes('--d3d11'),
})
const out = process.argv.find((s) => s.endsWith('.csv'))
if (out)
  writeFileSync(
    out,
    [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))].map((row) => row.join(',')).join('\n') +
      '\n',
  )
for (const method of new Set(rows.map((r) => r.method))) {
  const data = rows
    .filter((r) => r.index >= 0 && r.method === method)
    .map((r) => r.ms)
    .sort((a, b) => a - b)
  console.log(method, data.length, ...[0.5, 0.95].map((p) => data[Math.ceil(data.length * p) - 1]))
}
