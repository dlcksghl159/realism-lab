/** Intermediate stills have no text. The master adds a title and comparison keys. */
import { writeFile, mkdir, stat } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { experiment } from './experiment.mjs'
import { edits, duration, fps } from './film-cut.mjs'
const args = process.argv.slice(2),
  arg = (name) => args.includes('--' + name)
const key = (k) => args.find((a) => a.startsWith('--' + k + '='))?.split('=')[1]
const render = arg('render'),
  variants = arg('treatments')
const selection = args.filter((x) => !x.startsWith('--'))
const dir = render ? 'frames' : variants ? 'checks' : 'proof'
const target = new URL('../../.local/line/film/' + dir + '/', import.meta.url)
const width = render ? 1920 : Number(key('width') || 832),
  height = (width * 9) / 16
assert.ok(Number.isInteger(height))
const samples = render ? null : Number(key('samples') || 8)
console.log(duration, (duration / fps).toFixed(2), 's', width, height, dir)
const shots = edits.filter(
  (e) =>
    e.name !== 'game' && (!variants || e.caption) && (!selection.length || selection.includes(e.name)),
)
assert.ok(shots.length)
const stamp = performance.now()
await experiment(
  'film-stage.js',
  async (page) => {
    await page.waitForFunction(() => window.failure || window.photo, null, { timeout: 45000 })
    const failure = await page.evaluate(() => window.failure)
    assert.ok(!failure, failure)
    for (const { frames, name } of shots) {
      await mkdir(new URL(name + '/', target), { recursive: true })
      const keyframes = variants ? [0.365, 0.74] : [0, 0.259, 0.499, 0.748, 1]
      const todo = render
        ? Array.from({ length: frames }, (_, i) => [i, undefined, String(i).padStart(4, '0')])
        : keyframes.flatMap((u, i) =>
            (variants ? [false, true] : [undefined]).map((on) => [
              Math.round(u * (frames - 1)),
              on,
              String(i) + (variants ? (on ? 'b' : 'a') : ''),
            ]),
          )
      let count = 0
      for (const [f, on, id] of todo) {
        const file = new URL(name + '/' + id + '.png', target)
        if (render && arg('resume') && (await stat(file).catch(() => null))?.size > 10000) continue
        const url = await page.evaluate((data) => window.photo(data), { name, f, on, samples })
        assert.ok(url.startsWith('data:image/png;base64,'))
        await writeFile(file, Buffer.from(url.split(',')[1], 'base64'))
        count++
        if (render && count % 30 === 0)
          console.log(name, f, '/', frames, Math.round((performance.now() - stamp) / 1000), 's')
      }
      console.log(name, count, 'frames', Math.round((performance.now() - stamp) / 1000), 's')
    }
  },
  { width, height },
)
