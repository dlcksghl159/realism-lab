/** Use local build artifacts, Chromium and an origin fulfilled entirely from disk. */
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { open } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'

const mode = process.argv[2] ?? 'sample'
const run = process.argv[3] ?? mode
const layer = process.argv[4] ?? 'both'
assert(['bare', 'color', 'shadow', 'both'].includes(layer))
assert(['sample', 'first', 'later', 'full', 'all', 'wall'].includes(mode))
assert(/^[a-z0-9-]{1,39}$/.test(run))
const root = new URL('../../.local/court/', import.meta.url)
const bundle = await build({
  entryPoints: ['studies/court/edge-camera.mjs'],
  bundle: true,
  target: 'es2022',
  loader: { '.glsl': 'text' },
  format: 'esm',
  write: false,
})
const b = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
const file = await open(new URL('edges-' + run + '.jsonl', root), 'w')
const errors = []
try {
  const p = await b.newPage()
  p.on('requestfailed', (q) => console.error(q.url(), q.failure()))
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text().slice(0, 1256))
    }
  })
  await p.route('**/*', (route) => {
    const key = new URL(route.request().url()).pathname.slice(1)
    if (key === 'view.html')
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><canvas></canvas><script type=module src="instrument.js"></script>',
      })
    if (key === 'instrument.js')
      return route.fulfill({ contentType: 'application/javascript', body: bundle.outputFiles[0].text })
    if (/^gear\/[a-z0-9-]+\.(webp|bin)$/.test(key))
      return route.fulfill({ path: fileURLToPath(new URL('site/' + key, root)) })
    return route.abort()
  })
  await p.goto('http://127.0.0.1/view.html?layer=' + layer)
  await p.waitForFunction(() => window.instrument, null, { timeout: 75000 })
  const device = await p.evaluate(() => instrument.device)
  const version = b.version()
  console.log(version, device)
  const ticks = (a, n) => Array.from({ length: n }, (_, i) => i * 4 + a)
  const first = ticks(112, 18)
  const later = [...ticks(377, 30), ...ticks(694, 18)]
  const cases =
    mode === 'all' ? [...first, ...later] : mode === 'first' ? first : mode === 'later' ? later : [154]
  let count = 0
  const start = Date.now()
  for (const [w, h] of [
    [1280, 720],
    [640, 360],
    [360, 780],
  ]) {
    for (const shoulder of [-1, 1]) {
      for (const t of cases) {
        const row = await p.evaluate((settings) => window.instrument.measure(settings), {
          w,
          h,
          t,
          shoulder,
          full: mode === 'full',
          obstruction: mode === 'wall',
        })
        assert.equal(errors.length, 0)
        await file.writeFile(JSON.stringify({ ...row, device, version }) + '\n')
        count++
      }
      console.log(w, h, shoulder, count, 'frames', ((Date.now() - start) / 1000).toFixed(1), 's')
    }
  }
} finally {
  await file.close()
  await b.close()
}
