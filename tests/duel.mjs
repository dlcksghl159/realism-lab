/** Blind call, independent image layers, slow responses and recovery. */
import { openBrowser, engine } from './engines.mjs'
import assert from 'node:assert/strict'
const root = new URL('duel/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const browser = await openBrowser({ args: ['--mute-audio'] })
const errors = []
const images = []
const expected = async (p) => {
  await p.waitForSelector('#viewport[aria-busy=false]:not(.failed)')
  await p.evaluate(() => document.querySelector('#photo').decode())
}
const get = async (opts = {}) => {
  const p = await browser.newPage({ viewport: { width: 1366, height: 800 }, ...opts })
  p.setDefaultTimeout(15000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => {
    if (r.url().includes('/duel/frames/')) images.push(r.url())
  })
  return p
}
try {
  const p = await get()
  const q = (s) => p.locator(s)
  const click = (s) => q(s).click()
  const check = async (name, reading) => {
    await expected(p)
    assert.equal(await q('#photo').getAttribute('src'), 'frames/' + name)
    if (reading) assert.equal(await q('#reading').innerText(), reading)
  }
  await p.goto(root.href)
  await check('early-a.webp')
  assert.equal(await q('#guess').isVisible(), true)
  assert.equal(await q('#result').isVisible(), false)
  assert(new Set(images).size <= 2) // primary and the lower article's own illustration
  await click('[data-answer=hit]')
  await check('early-a.webp', '940 shared pixels')
  assert.match(await q('#distance').textContent(), /114/)
  await click('[data-preset="18"]')
  await check('early-s.webp', '68.6 px apart')
  await click('#layers')
  await check('early-s-960.png')
  assert(await q('#measure').isVisible())
  await click('#thin')
  await check('early-f-960.png', '2 shared pixels')
  async function gold() {
    return await q('#patch').evaluate((c) => {
      const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
      let count = 0
      for (let i = 0; i < px.length; i += 4)
        if (px[i] === 255 && px[i + 1] === 231 && px[i + 2] === 163) count++
      return count
    })
  }
  assert(await q('#detail').isVisible())
  assert.equal(await gold(), 2)
  await click('[data-density="320"]')
  await check('early-f-320.png', '1.0 px apart')
  assert.equal(await gold(), 0)
  await click('#other')
  await check('fit-f-320.png', '70 shared pixels')
  assert.equal(await q('#distance').textContent(), 'Contact')
  await p.reload()
  await check('fit-f-320.png', '70 shared pixels')
  await click('#resetCall')
  await check('early-a.webp')
  assert(!(await q('#result').isVisible()))
  await q('#camera').press('ArrowRight')
  await check('early-b.webp')
  await q('#camera').press('End')
  await check('early-y.webp')
  await click('#previous')
  await check('early-x.webp')
  await click('#next')
  await click('[data-rule=fit]')
  await click('[data-answer=miss]')
  await check('fit-y.webp')
  assert.equal(await q('#distance').textContent(), 'Contact')
  const { x, y, width, height } = await q('#viewport').boundingBox()
  await p.mouse.move(x + width * 0.91, y + height * 0.5)
  await p.mouse.down()
  await p.mouse.move(x + width * 0.07, y + height * 0.5, { steps: 7 })
  await p.mouse.up()
  await check('fit-a.webp')
  console.log(engine, 'predictions, contact, keyboard, drag, reload, exact overlap patch')
  for (const [width, height] of [
    [1440, 900],
    [1200, 810],
    [983, 729],
    [949, 820],
    [780, 460],
    [641, 740],
    [414, 916],
    [390, 821],
    [360, 730],
    [320, 700],
  ]) {
    await p.setViewportSize({ width, height })
    await p.evaluate(() => document.fonts.ready)
    const metrics = await p.evaluate(() => {
      const r = (s) => document.querySelector(s).getBoundingClientRect()
      return [
        document.documentElement.scrollWidth - innerWidth,
        r('nav').right - innerWidth,
        r('#angleLabel').right - r('#layers').left,
        r('.probe span').right - r('.probe div').left,
      ]
    })
    assert(Math.max(...metrics) <= 1, [width, metrics].join())
  }
  await click('#layers')
  await check('fit-a-960.png')
  await click('#resetCall')
  await check('early-a.webp')
  await p.close()
  const t = await get({ viewport: { width: 375, height: 805 }, hasTouch: true })
  let release, delayed
  const gate = new Promise((r) => (release = r))
  const waiting = new Promise((r) => (delayed = r))
  await t.route('**/frames/fit-a.webp', async (r) => {
    delayed()
    await gate
    await r.continue()
  })
  await t.goto(root.href)
  await expected(t)
  await t.tap('[data-rule=fit]')
  await waiting
  assert.equal(await t.locator('#photo').isVisible(), false)
  await t.tap('[data-preset="18"]')
  await expected(t)
  release()
  await t.waitForLoadState('networkidle')
  assert.equal(await t.locator('#photo').getAttribute('src'), 'frames/fit-s.webp')
  await t.route('**/frames/fit-s-960.png', (r) => r.abort(), { times: 1 })
  await t.tap('#layers')
  await t.waitForSelector('#retry')
  assert.equal(await t.locator('#photo').isVisible(), false)
  await t.tap('#retry button')
  await expected(t)
  assert.equal(await t.locator('#photo').getAttribute('src'), 'frames/fit-s-960.png')
  await t.tap('[data-answer=pass]')
  await t.tap('#resetCall')
  await t.tap('[data-answer=miss]')
  assert.match(await t.locator('#verdict').textContent(), /You saw/)
  await t.close()
  const off = await get()
  await off.route('**/views.json', (r) => r.abort())
  await off.goto(root.href)
  await off.waitForSelector('#fallback')
  assert(await off.locator('#film video').count())
  assert(await off.locator('#photo').isVisible())
  assert(!(await off.locator('#layers').isVisible()))
  assert.deepEqual(errors, [])
  console.log(engine, 'ten layouts, stale request, tap, retry, missing data')
} finally {
  await browser.close()
}
