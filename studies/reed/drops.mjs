import { run } from './runner.mjs'
import { writeFileSync } from 'node:fs'
const rows = await run(() => window.dropTest(), null, {
  entry: 'drop.mjs',
  gpu: process.argv.includes('--d3d11'),
})
const path = process.argv.find((s) => s.endsWith('.csv'))
const csv =
  [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))].map((row) => row.join(',')).join('\n') +
  '\n'
if (path) writeFileSync(path, csv)
console.log(csv)
if (rows.some((r) => r.newMax >= 0.04)) throw Error('Mismatch beyond quantization')
