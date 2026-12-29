// Playwright harness. All requests are fulfilled from the working tree.
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { mkdir, readFile, stat } from 'node:fs/promises'
import { resolve } from 'node:path'
import { engine, openBrowser } from '../../../tests/engines.mjs'

if (!process.argv[2]) throw Error('Specify the directory containing times.txt and a copy of the GLB')
const folder = resolve(process.argv[2])
const variant = process.argv[3] || 'solo'
if (!/^[a-z0-9_]+$/.test(variant)) throw Error('Use the basename of your file, without .glb')
const modes = process.argv.slice(4)
if (!modes.length) modes.push('cpu', 'gpu', 'fixed')
const { outputFiles } = await build({
  entryPoints: [resolve(import.meta.dirname, 'probe.mjs')],
  write: false,
  bundle: true,
  loader: { '.glsl': 'text' },
  format: 'iife',
  globalName: 'testRig',
})
const file = resolve(folder, variant + '.glb')
await stat(file)
const browser = await openBrowser(
  process.env.LAB_GPU && engine === 'chromium'
    ? {
        channel: 'chromium',
        args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'],
      }
    : {},
)
console.log(engine, browser.version())
try {
  for (const mode of modes) {
    assert(['cpu', 'gpu', 'fixed', 'plates'].includes(mode))
    const page = await browser.newPage({ viewport: { width: 1680, height: 1050 } })
    page.setDefaultTimeout(90000)
    const errors = []
    page.on('console', (m) => {
      if (m.type() === 'error') {
        console.error(m.text().slice(0, 1250))
        errors.push(m.text())
      }
    })
    page.on('pageerror', (e) => errors.push(e.message))
    await page.route(/^https?:/, async (r) => {
      const path = new URL(r.request().url()).pathname
      if (path === '/kingfisher.glb') return r.fulfill({ path: file })
      if (path === '/bank.webp') return r.fulfill({ path: 'docs/reed/stills/bank.webp' })
      if (path !== '/') return r.abort()
      return r.fulfill({
        contentType: 'text/html',
        body: `<!doctype html><meta charset="utf-8">
        <link rel="icon" href="data:,"><style>
        html, body { margin:0; background:#254237 url(bank.webp) center/cover }
        canvas { width:100%;height:100svh;display:block }
        </style><canvas></canvas>`,
      })
    })
    await page.goto('http://lab.invalid/')
    await page.addScriptTag({ content: outputFiles[0].text })
    await page.evaluate(async () => {
      window.actor = await testRig.load()
    })
    if (mode === 'plates') {
      const directory = resolve(folder, 'plates-' + engine)
      await mkdir(directory, { recursive: true })
      await page.evaluate(() => {
        window.show = testRig.plates(actor)
      })
      async function plate(id, options, name) {
        await page.evaluate(([i, o]) => show(i, o), [id, options])
        await page.screenshot({ path: resolve(directory, name + '.png') })
      }
      for (let id = 0; id < 5; id++) await plate(id, {}, 'view-' + id)
      // Create a new context at the resolution of the detail shot.
      await page.setViewportSize({ width: 1376, height: 920 })
      await page.evaluate(async () => {
        document.querySelector('canvas').replaceWith(document.createElement('canvas'))
        window.show = testRig.plates(await testRig.load())
      })
      for (const locked of [true, false])
        await plate(
          0,
          {
            frame: 1113,
            pitch: 4,
            yaw: -4,
            zoom: 1.54,
            locked,
          },
          locked ? 'wing-before' : 'wing-after',
        )
      console.log(directory)
    } else {
      const times = (await readFile(resolve(folder, 'times.txt'), 'utf8'))
        .trim()
        .split(/\s+/)
        .map(Number)
      assert(times.length && times.every((t) => Number.isFinite(t) && t >= 0 && t <= 11.2))
      const [dl, result] = await Promise.all([
        page.waitForEvent('download'),
        page.evaluate(([clock, reader]) => testRig.measure(actor, clock, reader), [times, mode]),
      ])
      const path = resolve(folder, [engine + mode, variant].join('-') + '.bin')
      await dl.saveAs(path)
      assert.equal((await stat(path)).size, result.bytes)
      console.log(mode, result)
    }
    assert.deepEqual(errors, [])
    await page.close()
  }
} finally {
  await browser.close()
}
