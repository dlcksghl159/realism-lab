/** Compare raw RGBA bytes within a browser. Do not compare hashes across drivers. */
import { studio } from './studio.mjs'
import { engine } from '../../tests/engines.mjs'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const time = process.argv.includes('--time')
await studio(
  async (p) => {
    const url = new URL(p.url())
    const runs = []
    const keys = ['original', 'tight', 'aligned']
    for (let i = 0; i < (time ? 3 : 1); i++) {
      for (let j = 0; j < 3; j++) {
        const key = keys[(i + j) % 3]
        if (i || j) {
          url.searchParams.set('streams', key)
          await p.goto(url.href)
          await p.waitForFunction(() => window.studio?.pixels, null, { timeout: 60000 })
        }
        const result = await p.evaluate(() => studio.pixels())
        assert.equal(result.mode, key)
        const hashes = result.views.map((v) => v.hash)
        assert.equal(new Set(hashes).size, 6)
        if (runs.length) assert.deepEqual(result.views, runs[0].views)
        const costs = time ? await p.evaluate(() => studio.costs()) : null
        const sorted = costs?.slice().sort((a, b) => a - b)
        console.log(
          engine,
          key,
          result.vertex,
          result.index,
          result.duplicateBytes,
          'six matching views',
          sorted ? [(sorted[44] + sorted[45]) * 0.5, sorted[85]] : [],
        )
        runs.push({ ...result, costs })
      }
    }
    if (process.argv.includes('--write'))
      await writeFile(
        new URL('streams-' + engine + '.json', import.meta.url),
        JSON.stringify(runs) + '\n',
      )
  },
  'studies/court/streams-client.mjs',
  { width: 1280, height: 720 },
  'wrap',
)
