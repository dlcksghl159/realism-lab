/** Measure the distance plate under the site's own typefaces and styles. */
import { chromium } from 'playwright'
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { mkdir, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
const here = new URL('./', import.meta.url)
const site = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const cache = new URL('../../.local/route/', here)
await mkdir(cache, { recursive: true })
const trial = process.argv.includes('--test')
if (trial)
  execFileSync('python', ['-S', fileURLToPath(new URL('marker_scores.py', here)), '--check'], {
    stdio: 'inherit',
  })
const w = (
  await build({
    entryPoints: [fileURLToPath(new URL('wayfinding.js', here))],
    bundle: true,
    write: false,
    format: 'esm',
    target: 'es2022',
    minify: true,
    legalComments: 'none',
  })
).outputFiles[0].contents
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
})
const data = { browser: browser.version(), shots: [] }
const sizes = trial
  ? [
      [320, 568],
      [393, 852],
      [700, 350],
      [906, 412],
      [1248, 702],
      [1706, 960],
    ]
  : [
      [360, 650],
      [832, 372],
      [1360, 765],
    ]
const paths = ['jump', 'bridge', 'recover']
const looks = trial ? ['normal', 'sweep', 'back'] : ['normal', 'pilot']
try {
  const errors = []
  const page = await browser.newPage({ deviceScaleFactor: 1, locale: 'en-US' })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error') errors.push(e.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.route('**/route/route.js', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: Buffer.from(w) }),
  )
  await page.goto(new URL('route/', site).href, { timeout: 90000 })
  await page
    .waitForFunction(() => window.measure !== undefined, null, { timeout: 45000 })
    .catch((e) => {
      throw Error(errors.join(' ') || e.message)
    })
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    for (const look of looks)
      for (const path of paths) {
        const x = await page.evaluate((s) => window.measure(s), {
          device: width < 1000 ? 'touch' : 'keyboard',
          look,
          path,
        })
        assert.deepEqual(errors, [])
        assert.equal(x.w, width)
        assert.equal(x.h, height)
        data.shots.push(x)
      }
    console.log(width, data.shots.length)
  }
} finally {
  await browser.close()
}
const file = trial ? 'markers.json.gz' : 'markers-pilot.json.gz'
await writeFile(new URL(file, cache), gzipSync(Buffer.from(JSON.stringify(data)), { level: 9 }))
