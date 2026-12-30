/** Record the two live previews. Refuse a changed camera or material pass. */
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(12000)
  for (const lang of ['en', 'ko']) {
    await page.goto(new URL('cover/?pair=' + lang + '#' + lang + '/200/eye', base).href)
    await page.waitForFunction(
      (tag) =>
        document.documentElement.lang === tag &&
        document.querySelector('#pair').getAttribute('aria-busy') === 'false',
      lang,
    )
    await page.evaluate(() => document.fonts.ready)
    assert(await page.locator('#failure').isHidden())
    const panels = page.locator('.panels')
    const capture = await panels.screenshot({ animations: 'disabled' })
    const controls = await page
      .locator('article')
      .evaluateAll((es) => es.map((e) => [e.dataset.state, e.querySelector('strong').textContent]))
    assert.deepEqual(
      controls.map((r) => r[0]),
      ['hidden', 'clear'],
    )
    await page.locator('#outlines').uncheck()
    const frames = page.frames().filter((f) => f.parentFrame())
    assert.equal(frames.length, 2)
    const shots = []
    const offsets = await page.locator('.shot').evaluateAll((els) =>
      els.map((el) => {
        const { left, top, width } = el.getBoundingClientRect()
        return { left, top, width }
      }),
    )
    assert(offsets.every((o) => o.width === 320 && o.top === offsets[0].top))
    for (const [i, f] of frames.entries()) {
      // Sample both at the same screen origin. The gradient can dither differently on adjacent columns.
      if (i)
        await page.evaluate((dx) => {
          document.querySelector('#panel-a').style.visibility = 'hidden'
          document.querySelector('#panel-b').style.left = dx + 'px'
        }, offsets[0].left - offsets[1].left)
      await f.locator('.switch').evaluate((el) => {
        el.style.visibility = 'hidden'
      })
      assert((await f.locator('#studio').getAttribute('src')).endsWith('/media/reed/lens.webp'))
      const clip = await f.locator('.room').boundingBox()
      assert(clip && clip.width === 320 && clip.height === 308 && clip.x === offsets[0].left)
      shots.push(await page.screenshot({ clip, animations: 'disabled' }))
    }
    assert(shots[0].equals(shots[1]), 'Different image areas behind the controls in ' + lang)
    console.log(lang, browser.version(), controls, 'matching image area,', capture.length, 'bytes')
    if (process.argv.includes('--write')) {
      const { writeFile } = await import('node:fs/promises')
      await writeFile(fileURLToPath(new URL('pair-' + lang + '.png', import.meta.url)), capture)
    }
  }
} finally {
  await browser.close()
}
