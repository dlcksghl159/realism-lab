/** Read just the tree binaries and a locally compiled study. No page dependencies. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium } from 'playwright'
const arg = (x) => process.argv.includes('--' + x)
const local = arg('local')
const quick = arg('quick')
const device = arg('device')
const base = new URL(local ? '../../.local/line/site/gear/' : '../../docs/line/gear/', import.meta.url)
const options = device
  ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
  : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
const built = await build({
  entryPoints: [fileURLToPath(new URL('canopy.js', import.meta.url))],
  bundle: true,
  target: 'es2022',
  loader: { '.glsl': 'text' },
  write: false,
})
const browser = await chromium.launch(options)
try {
  const page = await browser.newPage()
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/*', async (route) => {
    const u = new URL(route.request().url())
    if (u.origin !== 'http://tree.test') return route.abort()
    const name = u.pathname
    if (name === '/')
      return route.fulfill({
        body: '<!doctype html><title>Canopy</title><link rel="icon" href="data:,"><script src="read.js"></script>',
        contentType: 'text/html',
      })
    if (name === '/read.js')
      return route.fulfill({
        body: Buffer.from(built.outputFiles[0].contents),
        contentType: 'text/javascript',
      })
    if (!/^\/gear\/(apple|pippin)(-s)?\.bin$/.test(name)) return route.abort()
    return route.fulfill({
      body: await readFile(new URL(name.slice(6), base)),
      contentType: 'application/octet-stream',
    })
  })
  await page.goto('http://tree.test/')
  const result = []
  for (const model of quick ? ['apple'] : ['apple', 'pippin', 'apple-s']) {
    const run = await page.evaluate((args) => window.capture(args), { model, quick })
    assert.deepEqual(errors, [])
    result.push(run)
    console.log(model, run.gpu)
    for (const { width, quantity, metrics } of run.rows)
      console.log(width, quantity, ...Object.values(metrics).map((v) => v[2]))
  }
  if (arg('write') && !quick) {
    const file = device ? 'canopy-device.json' : 'canopy-software.json'
    await writeFile(new URL(file, import.meta.url), JSON.stringify(result, null, 2) + '\n')
  }
} finally {
  await browser.close()
}
