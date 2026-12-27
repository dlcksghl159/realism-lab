/** Capture the geometry, guide and light comparisons, checked against the measured poses. */
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'

const dir = new URL('../../.local/route/', import.meta.url)
const out = new URL('plates/', dir)
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
await mkdir(out, { recursive: true })
const rays = JSON.parse(await readFile(new URL('rays.json', dir)))[55]
const recorded = JSON.parse(
  gunzipSync(await readFile(new URL('markers-release.json.gz', import.meta.url))),
)
const labels = recorded.shots.find((s) => s.w === 1248 && s.look === 'normal' && s.path === 'jump')
const shots = []
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => i + a)
const tests = [
  ['pan', 1288, 800, 55, range(69, 96)],
  ['mark', 1248, 702, 30, range(117, 148)],
  [
    'light',
    1600,
    900,
    30,
    [1, 12, 26, 52, 75, 93, 98, 108, 119, 128, 136, 142, 152, 167, 178, 191, 219],
  ],
  ['title', 1920, 1080, 30, [0]],
]
const entry = await build({
  entryPoints: [fileURLToPath(new URL('inspector.js', import.meta.url))],
  format: 'esm',
  bundle: true,
  write: false,
})
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
})
try {
  const errors = []
  for (const [name, width, height, rate, frames] of tests) {
    const page = await browser.newPage({
      viewport: { width, height },
      deviceScaleFactor: 1,
      locale: 'en-US',
    })
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    await page.route('**/route/route.js', (route) =>
      route.fulfill({ contentType: 'text/javascript', body: Buffer.from(entry.outputFiles[0].contents) }),
    )
    await page.goto(new URL('route/', base).href, { timeout: 90000 })
    await page
      .waitForFunction(() => window.replay !== undefined, null, { timeout: 60000 })
      .catch((e) => {
        throw Error(errors.join(' ') || e.message)
      })
    await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}' })
    const model = await page.evaluate(() => window.model)
    assert(model && !/software|swiftshader|llvmpipe/i.test(model))
    const test = { name, width, height, rate, model, frames: [] }
    for (const id of frames) {
      const record = { id }
      for (const after of [false, true]) {
        const tag = after ? 'after' : 'before'
        const capture = await page.evaluate(
          (args) => window.replay(...args),
          [name, id, rate, after, true],
        )
        const reference = {}
        if (name === 'pan') {
          const r = (after ? rays.covered : rays.authored)[id]
          assert(Math.abs(capture.distance - r.length) < 2e-6)
          assert(capture.eye.every((v, i) => Math.abs(r.eye[i] - v) < 2e-6))
          Object.assign(reference, { mask: r.mask, line: r.line })
        }
        if (name === 'mark') {
          const row = labels.rows.find((r) => r[0] === id)
          const ref = row?.[after ? 5 : 4] ?? null
          if (ref === null) assert.equal(capture.mark, null)
          else
            for (let k = 0; k < 2; k++)
              assert(
                capture.mark[k].every((v, i) => Math.abs(v - ref[k][i]) < 0.01),
                name + ' ' + id + ' ' + tag,
              )
          reference.player = row?.[2] ?? null
        }
        const file = name + '-' + id + '-' + tag + '.png'
        await page.screenshot({ path: fileURLToPath(new URL(file, out)) })
        record[tag] = { ...capture, ...reference, file }
        assert.deepEqual(errors, [])
      }
      assert.deepEqual(record.before.location, record.after.location)
      if (name !== 'pan') assert.deepEqual(record.before.eye, record.after.eye)
      test.frames.push(record)
    }
    shots.push(test)
    console.log(name, frames.length, 'pairs')
    await page.close()
  }
  await writeFile(
    new URL('pairs.json', out),
    JSON.stringify({ browser: browser.version(), shots }, null, 1) + '\n',
  )
} finally {
  await browser.close()
}
