import { run } from './runner.mjs'
import { writeFileSync } from 'node:fs'
const extra = process.argv.includes('--extra'),
  detail = process.argv.includes('--half') ? 0.5 : 1
const large = process.argv.includes('--double')
const which = large ? [-1, 0, 0.56] : [-1, 0, 0.4, 0.56, 0.72, 0.88]
const rows = await run(
  (o) => window.measureShape(o),
  { extra, detail, which },
  { entry: 'coverage.mjs', scale: large ? 2 : 1, gpu: process.argv.includes('--d3d11') },
)
const path = process.argv.find((s) => s.endsWith('.csv'))
if (path)
  writeFileSync(
    path,
    [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))].map((row) => row.join(',')).join('\n') +
      '\n',
  )
console.log('length area sheet supported exterior interior empty n max lost gained')
for (const value of which) {
  const selected = rows.filter((k) => k.value === value && k.spread > 0)
  const sum = (prop) => selected.reduce((a, b) => a + b[prop], 0)
  console.log(
    value,
    ...Object.keys(selected[0]).slice(5, 12).map(sum),
    Math.max(...selected.map((d) => d.largest)),
    sum('lost'),
    sum('gained'),
  )
}
