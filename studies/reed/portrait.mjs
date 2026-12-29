import { run } from './runner.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const folder = process.argv.find((s) => s.startsWith('--pictures='))?.slice(11)
const out = process.argv.find((s) => s.endsWith('.csv'))
const rows = []
for (const portrait of [false, true]) {
  for (const detail of [1, 0.55]) {
    const result = await run(
      (o) => window.faceTest(o),
      {
        portrait,
        detail,
        eyeGrid: process.argv.includes('--filter') ? 3 : 1,
        through: process.argv.includes('--through'),
        images: !!folder && detail === 1,
      },
      {
        gpu: process.argv.includes('--d3d11'),
        entry: 'features.mjs',
      },
    )
    if (folder) {
      mkdirSync(folder, { recursive: true })
      for (const [key, photo] of result.images)
        writeFileSync(join(folder, key + '.png'), Buffer.from(photo.split(',')[1], 'base64'))
    }
    const data = result.rows
    rows.push(...data)
    console.log({
      portrait,
      detail,
      ...result.stats,
      count: data.length,
      closed: Math.max(...data.filter((r) => r.blink === 1).map((r) => r.a + r.b)),
      gaps: data.filter((r) => r.blink === 0 && !r.a && !r.b).length,
    })
  }
}
if (out)
  writeFileSync(
    out,
    [Object.keys(rows[0]), ...rows.map(Object.values)].map((a) => a.join(',')).join('\n') + '\n',
  )
