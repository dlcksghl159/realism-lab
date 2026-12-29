import { run } from './runner.mjs'
import { writeFileSync } from 'node:fs'
const rows = await run(() => window.waterTest(), null, {
  gpu: process.argv.includes('--d3d11'),
  entry: 'water.mjs',
})
const labels = [
  'shot',
  'time',
  'clip',
  'probe',
  'width',
  'height',
  ...['mirror', 'output'].flatMap((k) =>
    ['changed', 'eight', 'peak', 'mae'].map((name) => k + '_' + name),
  ),
]
const csv = [labels, ...rows].map((a) => a.join(',')).join('\n') + '\n'
const path = process.argv.find((s) => s.endsWith('.csv'))
if (path) writeFileSync(path, csv)
console.log(csv)
