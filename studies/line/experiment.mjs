/** Compile a study in memory and accept only its local assets. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium } from 'playwright'
const arg = (x) => process.argv.includes('--' + x)
const local = arg('local')
export const quick = arg('quick')
export const device = arg('device')
const base = new URL(local ? '../../.local/line/site/gear/' : '../../docs/line/gear/', import.meta.url)
const options = device
  ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
  : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
export async function experiment(source, fn, viewport = { width: 960, height: 576 }) {
  const built = await build({
    entryPoints: [fileURLToPath(new URL(source, import.meta.url))],
    bundle: true,
    target: 'es2022',
    loader: { '.glsl': 'text' },
    write: false,
  })
  const browser = await chromium.launch(options)
  try {
    const page = await browser.newPage({ viewport })
    const errors = []
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route('**/*', async (route) => {
      const u = new URL(route.request().url())
      if (u.origin !== 'http://model.test') return route.abort()
      const name = u.pathname
      if (name === '/')
        return route.fulfill({
          body: '<!doctype html><title>Model</title><style>body{margin:0}</style><canvas></canvas><link rel="icon" href="data:,"><script src="read.js"></script>',
          contentType: 'text/html',
        })
      if (name === '/read.js')
        return route.fulfill({
          body: Buffer.from(built.outputFiles[0].contents),
          contentType: 'text/javascript',
        })
      if (!/^\/gear\/[a-z0-9-]+\.bin$/.test(name)) return route.abort()
      return route.fulfill({
        body: await readFile(new URL(name.slice(6), base)),
        contentType: 'application/octet-stream',
      })
    })
    await page.goto('http://model.test/' + (arg('single') ? '?single' : arg('room') ? '?room' : ''))
    await fn(page, errors)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
