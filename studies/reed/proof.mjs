import { run } from './runner.mjs'
import { writeFileSync } from 'node:fs'

const files = await run(() => window.finishedViews(), null, {
  entry: 'gate.mjs',
  gpu: process.argv.includes('--d3d11'),
})
for (const [i, key] of ['horizontal', 'vertical', 'corrected'].entries()) {
  const data = files[i].split(',')
  if (data[0] !== 'data:image/webp;base64') throw Error('WebP unavailable')
  writeFileSync(new URL('./' + key + '.webp', import.meta.url), Buffer.from(data[1], 'base64'))
}
