/** Read just the tree binaries and a locally compiled study. */
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { experiment, quick, device } from './experiment.mjs'
await experiment('canopy.js', async (page, errors) => {
  const result = []
  for (const model of quick ? ['apple'] : ['apple', 'pippin', 'apple-s']) {
    const run = await page.evaluate((args) => window.capture(args), { model, quick })
    assert.deepEqual(errors, [])
    result.push(run)
    console.log(model, run.gpu)
    for (const { width, quantity, metrics } of run.rows)
      console.log(width, quantity, ...Object.values(metrics).map((v) => v[2]))
  }
  if (process.argv.includes('--write') && !quick) {
    const file = device ? 'canopy-device.json' : 'canopy-software.json'
    await writeFile(new URL(file, import.meta.url), JSON.stringify(result, null, 2) + '\n')
  }
})
