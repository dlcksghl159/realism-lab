// Measure pairs of opposed reliefs, before CSS sizing. No server is needed.
import { chromium, firefox, webkit } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const target = process.argv[2] || 'chrome'
const engine = { chrome: chromium, chromium, firefox, webkit }[target]
assert(engine)
let source = await readFile(new URL('../../../web/raised/art/dial.mjs', import.meta.url), 'utf8')
const initial = process.argv.includes('--initial')
if (initial) {
  assert.equal(source.split('const spanBias = 1e-9').length, 2)
  source = source.replace('const spanBias = 1e-9', 'const spanBias = 0')
}
const browser = await engine.launch(target === 'chrome' ? { channel: 'chrome' } : {})
try {
  const page = await browser.newPage()
  await page.route('**/*', (route) => route.abort())
  await page.addScriptTag({ type: 'module', content: source + '\nwindow.drawTilePair=render' })
  await page.waitForFunction(() => window.drawTilePair)
  const rows = []
  for (const size of [160, 320, 800]) {
    const sample = await page.evaluate((size) => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = size
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      const offsets = []
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          // Integer test for a pixel center less than 2/5 of the width from the center.
          const r = (2 * x + 1 - size) ** 2 + (2 * y + 1 - size) ** 2
          if (25 * r < 16 * size * size) offsets.push(4 * (size * y + x))
        }
      function picture(angle, raised, settings = {}) {
        window.drawTilePair(ctx, {
          size,
          angle,
          raised,
          material: 'neutral',
          light: 'map',
          ...settings,
        })
        return ctx.getImageData(0, 0, size, size).data
      }
      const records = []
      for (let a = 0; a < 360; a += 15) {
        function compare(key, left, right) {
          let any = 0,
            five = 0,
            large = 0,
            peak = 0,
            total = 0
          for (const i of offsets) {
            const d = Math.max(
              Math.abs(left[i] - right[i]),
              Math.abs(left[i + 1] - right[i + 1]),
              Math.abs(left[i + 2] - right[i + 2]),
            )
            any += d > 0
            five += d >= 5
            large += d >= 32
            peak = Math.max(peak, d)
            total += d
          }
          records.push([size, a, key, offsets.length, any, five, large, peak, total])
        }
        const b = (a + 180) % 360
        const flat = picture(a, true)
        const stair = picture(a, true, { cue: true })
        const tipped = picture(a, true, { tilt: 34 })
        compare('half', flat, picture(b, false))
        compare('sixth', flat, picture((a + 60) % 360, false))
        compare('moved', stair, picture(b, false, { cue: true }))
        compare('aligned', stair, picture(b, false, { cue: true, cueOpposite: true }))
        compare('tilt', tipped, picture(b, false, { tilt: 34 }))
        compare(
          'both',
          picture(a, true, { tilt: 34, cue: true }),
          picture(b, false, { tilt: 34, cue: true, cueOpposite: true }),
        )
        compare('screen', picture(a, true, { light: 'screen' }), picture(b, false, { light: 'screen' }))
        compare('repeat', flat, picture(a, true))
      }
      return records
    }, size)
    rows.push(...sample)
  }
  const header = 'browser version size start pair samples changed ge5 ge32 peak sum_max'.split(' ')
  const ver = browser.version()
  const data = [header, ...rows.map((r) => [target, ver, ...r])]
    .map((row) => row.join('\t') + '\n')
    .join('')
  for (let size of [160, 320, 800]) {
    const info = {}
    for (let pair of new Set(rows.map((r) => r[2]))) {
      const vals = rows.filter((r) => r[0] === size && r[2] === pair).map((r) => r[4])
      assert.equal(vals.length, 24)
      if (pair === 'repeat' || (!initial && pair === 'half')) assert.equal(Math.max(...vals), 0)
      info[pair] = [Math.min(...vals), Math.max(...vals)]
    }
    console.log(target, ver, size, info)
  }
  if (process.argv.includes('--write')) {
    const name = new URL('./' + target + (initial ? '' : '-fixed') + '.tsv', import.meta.url)
    await writeFile(name, data)
  }
} finally {
  await browser.close()
}
