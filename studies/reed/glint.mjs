import { run } from './runner.mjs'
import { writeFileSync } from 'node:fs'
const args = process.argv.slice(2)
const filename = args.find((s) => s.endsWith('.csv'))
const rows = await run(
  (o) => window.glints(o),
  { phases: args.includes('--quick') ? 2 : 8, scale: args.includes('--double') ? 16 : 8 },
  { entry: 'glints.mjs', gpu: args.includes('--d3d11') },
)
if (filename)
  writeFileSync(
    filename,
    [Object.keys(rows[0]), ...rows.map(Object.values)].map((k) => k.join(',')).join('\n') + '\n',
  )
const means = (v, k) => +(v.reduce((s, r) => s + r[k], 0) / v.length).toFixed(5)
console.log(rows.length, 'edge max', Math.max(...rows.map((r) => r.crop)))
for (const m of new Set(rows.map((r) => r.mode))) {
  const a = rows.filter((r) => r.mode === m)
  console.log(
    m,
    a.length,
    means(a, 'light'),
    means(a, 'l1'),
    means(a, 'worst'),
    Math.max(...a.map((r) => r.worst)),
  )
}
