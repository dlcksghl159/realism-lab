/** The Watch shot in the film uses the published DOM, camera, inputs and HUD. */
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const save = new URL('../../.local/court/reel/game/', import.meta.url)
const base = process.env.LAB_URL || 'http://127.0.0.1:4191/'
const url = new URL('court/', base)
assert(['127.0.0.1', 'localhost'].includes(url.hostname))
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
})
const errors = []
try {
  await mkdir(save, { recursive: true })
  const page = await browser.newPage({ viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25 })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() =>
    localStorage.setItem(
      'lacquer-court-1',
      JSON.stringify({
        values: { level: 'Detail', motion: 'Full', flash: 'On', sound: false, pace: 'Steady' },
      }),
    ),
  )
  await page.goto(url.href)
  await page.waitForFunction(() => typeof window.advanceTime === 'function')
  await page.evaluate(() => window.advanceTime(0))
  await page.locator('[data-mode="watch"]').click()
  await page.evaluate(() => window.advanceTime(0))
  await page.evaluate(() => document.fonts.ready)
  const ticks = []
  for (let i = 0; i < 580; i++) {
    const tick = await page.evaluate(async (i) => {
      if (i) await window.advanceTime(1000 / 60)
      return JSON.parse(window.render_game_to_text()).tick
    }, i)
    ticks.push(tick)
    if (i % 60 === 0) console.log(i, tick)
    assert(Math.abs(tick - i * 1.4) <= 1.01)
    await page.screenshot({
      path: fileURLToPath(new URL(String(i).padStart(4, '0') + '.jpg', save)),
      quality: 99,
      type: 'jpeg',
    })
  }
  assert.equal(errors.length, 0, errors.join('\n'))
  await writeFile(new URL('ticks.json', save), JSON.stringify(ticks))
} finally {
  await browser.close()
}
