import { run } from '../runner.mjs'
import { join } from 'node:path'
import { writeFileSync, mkdirSync } from 'node:fs'
const images = process.argv.find((s) => s.startsWith('--pictures='))?.slice(11)
const out = process.argv.find((s) => s.endsWith('.csv'))
const { rows, pairs } = await run(
  (o) => window.testFilm(o),
  { images: !!images },
  { gpu: process.argv.includes('--d3d11'), entry: 'film/blades.mjs' },
)
if (out)
  writeFileSync(
    out,
    [Object.keys(rows[0]), ...rows.map(Object.values)].map((r) => r.join(',')).join('\n') + '\n',
  )
if (images) {
  mkdirSync(images, { recursive: true })
  for (const [name, data] of pairs)
    writeFileSync(join(images, name + '.png'), Buffer.from(data.split(',')[1], 'base64'))
}
for (const k of new Set(rows.map((r) => r.name))) {
  const subset = rows.filter((r) => r.name === k)
  console.log(k, subset.map((r) => [r.mae.toFixed(3), r.tile.toFixed(2)].join(' / ')).join('   '))
}
