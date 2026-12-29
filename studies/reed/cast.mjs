import { run } from './runner.mjs'
import { writeFileSync } from 'node:fs'
const rows = await run((cut) => window.compareCasters(cut), process.argv.includes('--cut'), {
  entry: 'caster.mjs',
  gpu: process.argv.includes('--d3d11'),
})
const path = process.argv.find((s) => s.endsWith('.csv'))
if (path)
  writeFileSync(
    path,
    [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))].map((row) => row.join(',')).join('\n') +
      '\n',
  )
const depths = rows.filter((r) => r.yaw === 0)
for (const field of [
  'changed',
  'maxMM',
  'lost',
  'gained',
  'nearer',
  'pixels',
  'large',
  'biggest',
  'diff',
]) {
  const list = Object.keys(rows[0]).indexOf(field) <= 7 ? depths : rows
  const worst = list.reduce((a, b) => (a[field] >= b[field] ? a : b))
  console.log(
    field,
    list.reduce((a, b) => a + b[field], 0),
    'maximum',
    worst[field],
    'at',
    worst.time,
    worst.yaw,
    worst.pitch,
  )
}
