import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'

const browser = await chromium.launch({ args: ['--disable-gpu'] })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, deviceScaleFactor: 1 })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto(new URL('identity.html', import.meta.url).href)
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all([...document.images].map((i) => i.decode()))
  })
  assert.deepEqual(errors, [])
  const shot = await page.screenshot({
    path: fileURLToPath(new URL('../docs/media/harbor/realism-lab.jpg', import.meta.url)),
    quality: 94,
  })
  assert(shot.length > 70000 && shot.length < 1000000)
  console.log(shot.length, 'bytes')
} finally {
  await browser.close()
}
