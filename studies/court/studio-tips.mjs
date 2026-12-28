/** Read the actual viewer at every slider position. One row per clip, blade and key mode. */
import { openBrowser, engine } from '../../tests/engines.mjs'
import { writeFile, readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const base = (process.env.LAB_URL || 'http://127.0.0.1:4178/') + 'studio/'
const out = new URL('../../web/studio/peaks.json', import.meta.url)
const browser = await openBrowser({
  channel: 'chromium',
  args: ['--enable-unsafe-swiftshader', '--enable-gpu', '--ignore-gpu-blocklist'],
})
try {
  const p = await browser.newPage()
  await p.goto(base)
  const results = await p.evaluate(async () => {
    const { create } = await import('./reader.js')
    const load = (path) => fetch(path).then((r) => r.arrayBuffer())
    const tips = await load('tips.bin')
    const data = {}
    for (const id of ['exchange', 'heron', 'ember']) {
      const canvas = document.createElement('canvas')
      const x = await create(
        id,
        await load('models/' + id + '.glb'),
        tips,
        canvas,
        new AbortController().signal,
      )
      for (const [i, clip] of x.clips.entries()) {
        const duration = clip.end * 8
        for (const side of id === 'exchange' ? [0, 1] : [0]) {
          data[id + '-' + i + '-' + side] = [0, 1, 2].map((mode) => {
            const bars = Array(180).fill(0)
            let value = -1,
              at = 0
            for (let j = 0; j <= duration; j++) {
              const v = x.sample(i, mode, side, j)
              if (!Number.isFinite(v)) throw Error('Invalid tip')
              if (v > value) {
                value = v
                at = j
              }
              const k = Math.floor((j / (duration + 1)) * bars.length)
              bars[k] = Math.max(bars[k], v)
            }
            return {
              duration,
              at,
              peak: Number(value.toFixed(6)),
              bars: bars.map((v) => Math.round((v / value) * 255)),
            }
          })
        }
      }
      x.dispose()
    }
    return data
  })
  if (process.argv.includes('--write')) {
    assert.equal(engine, 'chromium')
    await writeFile(out, JSON.stringify(results) + '\n')
  }
  const expected = JSON.parse(await readFile(out))
  assert.deepEqual(Object.keys(results), Object.keys(expected))
  let count = 0
  for (const [key, rows] of Object.entries(results)) {
    for (const [i, r] of rows.entries()) {
      const a = expected[key][i]
      assert.equal(r.duration, a.duration)
      assert(Math.abs(a.peak - r.peak) < 0.002, key)
      assert.equal(r.bars.length, a.bars.length)
      assert(r.bars.every((v, j) => Math.abs(v - a.bars[j]) <= 2))
      if (i === 2) assert(r.peak < 0.59)
      count += r.duration + 1
    }
  }
  assert.equal(Object.keys(results).length, 20)
  for (let i = 0; i < 9; i++)
    assert.deepEqual(results['heron-' + i + '-0'], results['ember-' + i + '-0'])
  assert(results['exchange-0-0'][0].peak > 355.3 && results['exchange-0-0'][0].at === 154 * 8)
  console.log(
    engine,
    count,
    'tip distances in the viewer. Duel, two palettes, nine actions, three sampling modes.',
  )
} finally {
  await browser.close()
}
