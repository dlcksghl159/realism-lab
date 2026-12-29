// Capture default before/after frames through the same entry point as the live page.
import { chromium } from 'playwright'
import { writeFile, mkdir } from 'node:fs/promises'
import { strict as assert } from 'node:assert'
const folder = new URL('../docs/reed/frames/', import.meta.url)
const site = new URL('reed/bench.html', process.env.LAB_URL || 'http://127.0.0.1:4178/')
if (!['localhost', '127.0.0.1', '[::1]'].includes(site.hostname)) throw Error('Use the local build')
const browser = await chromium.launch({
  channel: 'chromium',
  args: process.argv.includes('--d3d11')
    ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const p = await browser.newPage({ viewport: { width: 1910, height: 1170 }, deviceScaleFactor: 1 })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.goto(site.href)
  await p.addStyleTag({
    content:
      '#pair {width:1440px!important;height:900px!important;min-height:0!important;flex:none!important;}',
  })
  await p.waitForFunction(
    () => document.body.dataset.mode === 'live' && document.getElementById('after').width === 1440,
  )
  await mkdir(folder, { recursive: true })
  for (const key of await p
    .locator('[data-study]')
    .evaluateAll((nodes) => nodes.map((e) => e.dataset.study))) {
    await p.locator('[data-study="' + key + '"]').click()
    await p.waitForFunction(
      (k) => document.body.dataset.view === k && document.body.dataset.ready === 'true',
      key,
    )
    await p.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
    )
    const data = await p.evaluate(() =>
      ['before', 'after'].map((id) => {
        const c = document.getElementById(id)
        if (c.width !== 1440 || c.height !== 900) throw Error('Unexpected canvas')
        return c.toDataURL('image/webp', 0.97)
      }),
    )
    assert.notEqual(data[0], data[1])
    for (const [i, side] of ['left', 'right'].entries()) {
      assert(data[i].startsWith('data:image/webp;base64,'))
      const bytes = Buffer.from(data[i].split(',')[1], 'base64')
      const name = key + '-' + side + '.webp'
      await writeFile(new URL(name, folder), bytes)
      console.log(name, bytes.length)
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
