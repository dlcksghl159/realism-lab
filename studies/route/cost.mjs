/** Reproduce cost-plan.md with the actual draw path and controller. */
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { createHash } from 'node:crypto'

const brief = process.argv.includes('--check')
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const here = new URL('./', import.meta.url)
const cache = new URL('../../.local/route/', here)
const root = new URL('../../', here)
const sizes = [
  [1280, 720],
  [1920, 1080],
  [844, 390],
]
const targets = brief ? [136] : [1, 52, 119, 136, 178, 191]
const entry = await build({
  entryPoints: [fileURLToPath(new URL('cost.js', here))],
  absWorkingDir: fileURLToPath(root),
  target: 'es2022',
  format: 'esm',
  write: false,
  minify: true,
  bundle: true,
  metafile: true,
})
const profile = { source: {}, targets, browsers: [], runs: [] }
const manifest = JSON.parse(await readFile(new URL('docs/route/manifest.json', root)))
const sources = Object.keys(entry.metafile.inputs).filter((n) => !n.startsWith('node_modules/'))
sources.push(
  'studies/route/cost-plan.md',
  'studies/route/cost.mjs',
  'docs/route/manifest.json',
  'package-lock.json',
)
for (const path of sources.sort()) {
  const contents = (await readFile(new URL(path, root), 'utf8')).replace(/\r\n/g, '\n')
  profile.source[path] = createHash('sha256').update(contents).digest('hex')
}
for (let i = 0; i < (brief ? 1 : 3); i++) {
  const b = await chromium.launch({
    channel: 'chromium',
    args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
  })
  try {
    const errors = []
    const p = await b.newPage({
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
      locale: 'en-US',
    })
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await p.route('**/route/route.js', (route) =>
      route.fulfill({
        body: Buffer.from(entry.outputFiles[0].contents),
        contentType: 'text/javascript',
      }),
    )
    await p.goto(new URL('route/', base).href, { timeout: 120000 })
    await p
      .waitForFunction(() => window.profile !== undefined, null, { timeout: 60000 })
      .catch((e) => {
        throw Error(errors.join(' ') || e.message)
      })
    assert.deepEqual(manifest, await p.evaluate(async () => await (await fetch('manifest.json')).json()))
    profile.browsers.push(b.version())
    for (let j = 0; j < (brief ? 1 : 3); j++) {
      const [width, height] = sizes[(i + j) % 3]
      await p.setViewportSize({ width, height })
      const data = await p.evaluate((args) => window.profile(args), { targets, brief })
      assert.deepEqual(errors, [])
      assert.equal(data.draws.length, targets.length * 4 * (brief ? 1 : 24))
      console.log(i, width, data.gpu, data.draws.length, data.cpu.length)
      profile.runs.push({ session: i, width, height, ...data })
    }
  } finally {
    await b.close()
  }
}
if (!brief) {
  await mkdir(cache, { recursive: true })
  await writeFile(
    new URL('cost.json.gz', cache),
    gzipSync(Buffer.from(JSON.stringify(profile)), { level: 9 }),
  )
}
