/** Local still and film capture. Route only the compiled entry point and packed gear. */
import { openBrowser } from '../../tests/engines.mjs'
import { build } from 'esbuild'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const local = new URL('../../.local/court/site/', import.meta.url)
const pub = new URL('../../docs/court/', import.meta.url)
const gear =
  process.argv.includes('--local') || !existsSync(new URL('gear/guards.bin', pub)) ? local : pub
export async function studio(
  main,
  entry = 'studies/court/lens.mjs',
  viewport = { width: 1280, height: 720 },
  costume = 'original',
  prepare,
) {
  const bundle = await build({
    entryPoints: [entry],
    bundle: true,
    format: 'esm',
    target: 'es2022',
    loader: { '.glsl': 'text' },
    write: false,
  })
  const b = await openBrowser({
    channel: 'chromium',
    args: process.argv.includes('--software')
      ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
      : ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  })
  const errors = []
  try {
    const p = await b.newPage({ viewport })
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.error(e.message)
    })
    p.on('console', (m) => {
      if (m.type() === 'error') {
        errors.push(m.text())
        console.error(m.text().slice(0, 1833))
      }
    })
    await p.route('**/*', (route) => {
      const path = new URL(route.request().url()).pathname.slice(1)
      if (path === 'show')
        return route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><style>body{margin:0}</style><canvas></canvas><script type=module src="slides.mjs"></script>',
        })
      if (path === 'slides.mjs')
        return route.fulfill({ contentType: 'application/javascript', body: bundle.outputFiles[0].text })
      if (/^gear\/[a-z0-9-]+\.(webp|bin)$/.test(path))
        return route.fulfill({ path: fileURLToPath(new URL(path, gear)) })
      return route.abort()
    })
    if (prepare) await prepare(p)
    await p.goto('http://127.0.0.1/show?costume=' + encodeURIComponent(costume))
    await p.waitForFunction(() => window.studio, null, { timeout: 75000 })
    async function still(name, shot, quality = 0.947, dir = new URL('frames/', pub)) {
      assert(/^[a-z][a-z-]*$/.test(name))
      const data = await p.evaluate(
        ({ shot, quality }) => {
          const surface = studio.show(shot)
          return surface.toDataURL('image/webp', quality)
        },
        { shot, quality },
      )
      assert(data.startsWith('data:image/webp;base64,'))
      const buffer = Buffer.from(data.split(',')[1], 'base64')
      await mkdir(dir, { recursive: true })
      await writeFile(new URL(name + '.webp', dir), buffer)
      console.log(name, buffer.length)
    }
    await main(p, still)
    assert.equal(errors.length, 0)
  } finally {
    await b.close()
  }
}
