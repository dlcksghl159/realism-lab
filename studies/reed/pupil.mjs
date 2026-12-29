import { run } from './runner.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
const args = process.argv.slice(2)
const folder = args.find((s) => s.startsWith('--pictures='))?.slice(11)
const { rows, pairs } = await run((images) => window.apertureTest(images), !!folder, {
  entry: 'glass.mjs',
  gpu: args.includes('--d3d11'),
})
const path = args.find((s) => s.endsWith('.csv'))
const csv =
  [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))].map((row) => row.join(',')).join('\n') +
  '\n'
if (path) writeFileSync(path, csv)
if (folder) {
  mkdirSync(folder, { recursive: true })
  for (const [name, data] of pairs)
    writeFileSync(join(folder, name + '.png'), Buffer.from(data.split(',')[1], 'base64'))
}
for (const mode of new Set(rows.map((r) => r.mode))) {
  const list = rows.filter((r) => r.mode === mode)
  console.log(
    mode,
    list.length,
    'mae',
    Math.min(...list.map((r) => r.mae)),
    Math.max(...list.map((r) => r.mae)),
    'max local',
    Math.max(...list.map((r) => r.tile)),
  )
}
