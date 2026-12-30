/** Play the same three studies from the deployed URL or a local docs server. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
const browser = await openBrowser({
  channel: 'chromium',
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'],
})
const home = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const faults = []
try {
  const p = await browser.newPage({ viewport: { width: 1152, height: 790 }, reducedMotion: 'reduce' })
  p.on('pageerror', (e) => faults.push(e.message))
  p.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) faults.push([r.status(), r.url()])
  })
  const id = (s) => p.locator('#' + s)
  const click = (s) => id(s).click()
  const ready = async (name) => {
    await p.setViewportSize({ width: 1152, height: 790 })
    await p.goto(new URL(name + '/', home).href)
    return name
  }
  const fit = async (name) => {
    for (const width of [320, 375, 540, 770, 1024, 1468]) {
      await p.setViewportSize({ width, height: 780 })
      for (const percent of [100, 200]) {
        const dx = await p.evaluate(async (v) => {
          const e = document.documentElement
          e.style.fontSize = v + '%'
          await document.fonts.ready
          await new Promise((done) => requestAnimationFrame(done))
          return e.scrollWidth - e.clientWidth
        }, percent)
        assert(dx <= 1, JSON.stringify({ name, width, percent, dx }))
      }
    }
    await p.evaluate(() => document.documentElement.style.removeProperty('font-size'))
    console.log(name, '12 layouts')
  }
  await ready('postman')
  const text = (s) => id(s).textContent()
  await id('board').waitFor()
  assert.equal(await text('steps'), '0')
  await p.keyboard.press('ArrowLeft')
  await p.waitForFunction(() => document.querySelector('#steps').textContent === '1')
  await click('undo')
  assert.equal(await text('steps'), '0')
  await fit('postman')
  await click('study')
  await id('time').waitFor()
  await click('next')
  assert(Number(await id('time').inputValue()) >= 1)
  await fit('postman study')
  await ready('crowns')
  const pos = async () => Number(await id('rail').inputValue())
  const q = await pos()
  await click('next')
  assert.equal(await pos(), q + 1)
  await click('prev')
  assert.equal(await pos(), q)
  await click('turn')
  assert((await pos()) > q)
  await click('turn')
  assert.equal(await pos(), q)
  await id('track').check()
  await id('mask').check()
  await id('speed').selectOption('3')
  await id('stand').selectOption('802')
  await fit('crowns')
  await ready('fireflies')
  const live = await id('controls').isVisible()
  if (live) {
    const mode = (v) => p.locator('input[value="' + v + '"]').check()
    const score = async (n) =>
      p.waitForFunction(
        (k) => Number(document.querySelector('#errors').textContent.replace(/[^0-9]/g, '')) === k,
        n,
      )
    assert((await text('errors')) !== '0')
    await mode('late')
    await score(0)
    await id('lower').check()
    await p.waitForFunction(() => document.querySelector('#errors').textContent !== '0')
    await click('compare')
    await score(0)
    await id('angle').press('End')
    await id('post').press('End')
    await score(0)
    await click('restore')
  } else {
    await id('still').waitFor()
    assert(
      await id('still')
        .locator('img')
        .evaluate((e) => e.complete && e.naturalWidth > 0),
    )
  }
  await fit('fireflies')
  assert.deepEqual(faults, [])
  console.log(engine, 'Thimble Post, Copper Pass and Firefly crossing. WebGL 2 on the pond', live)
} finally {
  await browser.close()
}
