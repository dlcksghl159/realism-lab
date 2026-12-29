/** Capture the playable renderer offline, using this checkout's local artwork. */
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium } from 'playwright'

export const art = new URL('../../docs/tea/art/', import.meta.url)

export async function film(width, height, record) {
  const { outputFiles } = await build({
    entryPoints: [fileURLToPath(new URL('../../web/tea/porcelain.js', import.meta.url))],
    format: 'esm',
    bundle: true,
    target: 'es2022',
    write: false,
    loader: { '.glsl': 'text' },
  })
  const browser = await chromium.launch({
    channel: 'chromium',
    args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'].slice(
      process.platform === 'win32' ? 0 : 1,
    ),
  })
  try {
    const page = await browser.newPage({ viewport: { width, height }, serviceWorkers: 'block' })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(-700))
    })
    const base = 'http://127.0.0.1:4178/tea/'
    await page.route('**/*', (route) => {
      const url = route.request().url()
      if (url === base + 'lens')
        return route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><html lang="en"><title>Camera study</title><style>body{margin:0;background:black}canvas{display:block;width:100%;height:100vh}</style><canvas></canvas></html>',
        })
      if (url === base + 'render.js')
        return route.fulfill({ contentType: 'text/javascript', body: outputFiles[0].text })
      const asset = url.slice(base.length)
      if (url.startsWith(base) && /^art\/[\w-]+\.(?:webp|png|bin)$/.test(asset)) {
        return route.fulfill({ path: fileURLToPath(new URL(asset.slice(4), art)) })
      }
      errors.push(url)
      return route.abort()
    })
    await page.goto(base + 'lens')
    await page.evaluate(async () => {
      const { porcelain } = await import('./render.js')
      window.room = await porcelain(document.querySelector('canvas'), { keep: true })
      room.resize(innerWidth, innerHeight, 1)
    })
    await record(async (options, type = 'webp', quality = 0.92) => {
      const data = await page.evaluate(
        ([o, t, q]) => {
          room.draw(o)
          return room.renderer.domElement.toDataURL('image/' + t, q)
        },
        [options, type, quality],
      )
      assert.deepEqual(errors, [])
      assert.ok(data.startsWith('data:image/' + type + ';base64,'))
      return Buffer.from(data.split(',')[1], 'base64')
    })
    await page.evaluate(() => room.dispose())
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}
