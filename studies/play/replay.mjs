/** Paired hardware renders for the fixed lighting and glint studies. All requests are routed locally. */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'

const here = new URL('./', import.meta.url)
const cache = new URL('../../.local/bar-play/', here)
const folder = new URL('images/', cache)
const hash = (b) => createHash('sha256').update(b).digest('hex')

export async function run(callback, assets = new URL('../../docs/play/bar/', here)) {
  const code = (
    await build({
      entryPoints: [fileURLToPath(new URL('harness.js', here))],
      bundle: true,
      write: false,
      format: 'esm',
      target: 'es2022',
      minify: true,
      legalComments: 'none',
    })
  ).outputFiles[0].contents
  const manifest = { js: hash(code), files: {} }
  const args = ['--enable-gpu']
  if (process.platform === 'win32') args.push('--use-angle=d3d11')
  const browser = await chromium.launch({ channel: 'chromium', args })
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 })
    const errors = []
    let fail
    const stopped = new Promise((_, reject) => {
      fail = reject
    })
    page.on('pageerror', (e) => {
      errors.push(e.message)
      fail(e)
    })
    page.on('console', (m) => {
      if (
        m.type() === 'error' ||
        (m.type() === 'warning' && !m.text().includes('stall due to ReadPixels'))
      )
        errors.push(m.text())
    })
    await page.route('**/*', async (route) => {
      const url = new URL(route.request().url())
      if (url.origin !== 'http://studio.test') return route.abort()
      if (url.pathname === '/')
        return route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><meta charset=utf-8><link rel=icon href="data:,"><canvas></canvas><script type=module src="/test.js"></script>',
        })
      if (url.pathname === '/test.js')
        return route.fulfill({ contentType: 'text/javascript', body: Buffer.from(code) })
      if (!/^\/bar\/[a-z0-9-]+\.(png|rgb|glb|webp|hdr|bin|rgba)$/.test(url.pathname))
        return route.abort()
      const name = url.pathname.slice(5)
      const bytes = await readFile(new URL(name, assets))
      manifest.files[name] = hash(bytes)
      return route.fulfill({
        contentType: name.endsWith('.png')
          ? 'image/png'
          : name.endsWith('.webp')
            ? 'image/webp'
            : 'application/octet-stream',
        body: bytes,
      })
    })
    await Promise.race([
      stopped,
      (async () => {
        await page.goto('http://studio.test/', { timeout: 120000 })
        await page.waitForFunction(() => !!window.testBench, undefined, { timeout: 120000 })
      })(),
    ]).catch((e) => {
      throw Error(errors.join('\n') || e.message)
    })
    assert.deepEqual(errors, [])
    Object.assign(
      manifest,
      await page.evaluate(() => ({ gpu: window.testBench.gpu, initial: window.testBench.initial })),
      { browser: browser.version() },
    )
    manifest.files = Object.fromEntries(Object.entries(manifest.files).sort())
    await callback(page, manifest)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
}

const glint = {
  engine: { smoothing: 0 },
  limited: { smoothing: 1 },
  isotropic: { smoothing: 2 },
  directional: { smoothing: 3 },
}
const lights = {
  full: {},
  room: { useFill: 0, localMirrors: 0, ambientOcclusion: 0 },
  environment: { useFill: 0 },
  global: { localMirrors: 0 },
  point: { softShadows: 0 },
  pinhole: { lens: 0 },
  plain: { detail: 0 },
  open: { ambientOcclusion: 0 },
  batch: { coordinates: 0 },
  flat: { crystal: 0 },
}

async function main(part) {
  assert(['dev', 'test', 'glint'].includes(part))
  const input = await readFile(new URL(part + '.json', folder))
  const poses = JSON.parse(input)
  assert.equal(poses.length, { dev: 5, test: 10, glint: 84 }[part])
  const methods = part === 'glint' ? glint : lights
  const samples = part === 'glint' ? [0] : [0, 16]
  const dest = new URL(part + '/webgl/', folder)
  await mkdir(dest, { recursive: true })
  await run(
    async (page, manifest) => {
      const rows = []
      for (const n of samples) {
        for (const [name, override] of Object.entries(methods)) {
          const out = new URL(name + '-' + n + '/', dest)
          await mkdir(out, { recursive: true })
          for (const view of poses) {
            assert(/^[a-z0-9-]+$/.test(view.id))
            const uri = await page.evaluate(
              (args) => window.testBench.capture(...args),
              [view, override, n],
            )
            assert(uri.startsWith('data:image/png;base64,'))
            const buffer = Buffer.from(uri.split(',')[1], 'base64')
            await writeFile(new URL(view.id + '.png', out), buffer)
            rows.push({ method: name, n, id: view.id, sha256: hash(buffer) })
          }
          console.log(part, name, n, rows.length)
        }
      }
      const output = { ...manifest, views: hash(input), methods, samples, rows }
      await writeFile(new URL('manifest.json', dest), JSON.stringify(output, null, 2) + '\n')
      console.log(manifest.browser, manifest.gpu)
    },
    process.argv.includes('--bake') ? new URL('bake/', cache) : undefined,
  )
}
if (fileURLToPath(import.meta.url) === process.argv[1]) await main(process.argv[2])
