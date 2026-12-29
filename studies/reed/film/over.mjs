import { run } from '../runner.mjs'
import { writeFileSync } from 'node:fs'
const rows = await run(
  (d) => window.overlap(d),
  { method: process.argv.includes('--fine') ? 'all' : 'legacy' },
  { gpu: process.argv.includes('--d3d11'), entry: 'film/over-stage.mjs' },
)
for (const eye of new Set(['all', ...rows.map((r) => r.view)])) {
  const a = rows.filter((r) => r.view === eye || eye === 'all')
  console.log(
    eye,
    Object.keys(a[0])
      .slice(2)
      .map((k) => k + '=' + a.reduce((v, r) => v + r[k], 0))
      .join(' '),
  )
}
const path = process.argv.find((x) => x.endsWith('.csv'))
if (path)
  writeFileSync(
    path,
    [Object.keys(rows[0]), ...rows.map(Object.values)].map((r) => r.join(',')).join('\n') + '\n',
  )
