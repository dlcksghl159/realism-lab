/** Run after serving docs/ locally. Set LAB_URL for a read-only public check.
 * Deterministic replay, then a real requestAnimationFrame run with DOM events.
 */
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const site = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const out = new URL('../.local/qa/game/', import.meta.url)
await mkdir(out, { recursive: true })
const soft = process.argv.includes('--software')
const smoke = process.argv.includes('--smoke')
const b = await chromium.launch({
  channel: 'chromium',
  args: soft
    ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    : ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
})
const errors = []
function watch(p) {
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-310))
  })
  p.setDefaultTimeout(120000)
}
async function run() {
  const page = await b.newPage({
    viewport: { width: 1344, height: 784 },
    locale: 'ko-KR',
    hasTouch: true,
  })
  watch(page)
  const url = new URL('play/?check=1', site)
  await page.goto(url.href)
  const step = (ms) =>
    page.evaluate(async (t) => {
      await window.advanceTime(t)
      return JSON.parse(window.render_game_to_text())
    }, ms)
  const key = (k) => page.keyboard.press(k)
  const tap = (id) => page.locator(id).tap()
  async function shot(name) {
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    const check = await page.evaluate(() => {
      const a = document.querySelector('canvas'),
        t = document.createElement('canvas')
      t.width = 48
      t.height = 24
      const ctx = t.getContext('2d')
      ctx.drawImage(a, 0, 0, 48, 24)
      const p = ctx.getImageData(0, 0, 48, 24).data
      const colors = new Set(p).size
      const buttons = [...document.querySelectorAll('header button,#pump,#hide')]
        .map((e) => e.getBoundingClientRect())
        .filter((box) => box.width > 0)
      const overlaps = buttons.flatMap((a, i) =>
        buttons
          .slice(i + 1)
          .filter(
            (b) =>
              Math.min(a.right, b.right) > Math.max(a.left, b.left) + 1 &&
              Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) + 1,
          )
          .map((b) => [i, buttons.indexOf(b)]),
      )
      return {
        colors,
        err: window.checkBar.app.renderer.getContext().getError(),
        overlaps,
        off: buttons.filter(
          (b) => b.left < -0.5 || b.right > innerWidth + 0.5 || b.bottom > innerHeight + 0.5,
        ).length,
      }
    })
    assert(check.colors > 75, 'Empty draw after ' + name)
    assert.equal(check.err, 0)
    assert.equal(check.off, 0, name + ' buttons outside viewport')
    assert.deepEqual(check.overlaps, [], name + ' controls overlap ' + JSON.stringify(check.overlaps))
    await page.screenshot({ path: fileURLToPath(new URL(name + '.jpg', out)), quality: 93 })
  }
  let s = await step(0)
  assert.equal(s.phase, 'ready')
  assert.equal(s.software, soft)
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  await shot('ready')
  const point = await page.evaluate(() => window.checkBar.switchPoint())
  await page.mouse.click(...point)
  s = await step(480)
  assert.equal(s.phase, 'pressure')
  await key('2')
  await step(0)
  await shot('dial')
  await key('3')
  s = await step(5520)
  assert(s.jet)
  await shot('pour')
  s = await step(2040)
  await key('Space')
  s = await step(0)
  assert(s.airMl > 0.14 && s.airMl < 0.15)
  assert.equal(s.phase, 'settling')
  s = await step(1000)
  assert(s.pass && Math.abs(s.ml - 11.99315) < 0.00001)
  await shot('served')
  console.log('Switch, pressure, stream, flight and first stop', s.ml)
  if (smoke || soft) return page.close()
  await tap('#pump')
  assert.equal((await step(0)).target, 16)
  await page.setViewportSize({ width: 390, height: 844 })
  await tap('#poses button:nth-child(4)')
  await tap('#pump')
  s = await step(5123)
  await shot('portrait')
  await tap('#help')
  const hold = await step(1000)
  assert(hold.paused && hold.ml === s.ml)
  await key('Escape')
  await key('h')
  await step(200)
  await tap('#restore')
  await key('b')
  const next = await step(160)
  assert.equal(next.light, 0)
  await page.setViewportSize({ width: 760, height: 368 })
  await key('1')
  await step(100)
  await shot('landscape')
  await key('b')
  await step(10510 - 5583)
  await tap('#pump')
  s = await step(1000)
  assert(s.pass && s.target === 16)
  await page.evaluate(() => {
    window.pumpClicks = 0
    document.querySelector('#pump').addEventListener('click', () => window.pumpClicks++)
  })
  await tap('#pump')
  const third = await step(0)
  assert.equal(third.phase, 'ready', JSON.stringify(third))
  assert.equal(third.target, 20)
  await key('Space')
  assert.equal((await step(0)).phase, 'pressure')
  assert.equal(await page.evaluate(() => window.pumpClicks), 1, 'Extra native click after touch + Space')
  s = await step(15000)
  assert(s.automatic && !s.pass && s.round === 3, JSON.stringify(s))
  await key('Space')
  await key('Space')
  assert.equal((await step(0)).phase, 'pressure', 'A deliberate retry and new press must both work')
  await step(12980)
  await key('Space')
  s = await step(1024)
  assert(s.pass && s.round === 3)
  await key('Space')
  assert.equal((await step(0)).round, 1)
  for (const [width, height] of [
    [320, 720],
    [360, 778],
    [390, 800],
    [450, 820],
    [546, 325],
    [600, 870],
    [665, 750],
    [666, 720],
    [700, 320],
    [812, 375],
    [905, 650],
    [944, 740],
    [1024, 768],
    [1150, 690],
    [1430, 810],
  ]) {
    await page.setViewportSize({ width, height })
    await step(0)
    await shot('controls-' + width)
  }
  await page.mouse.move(668, 364)
  await page.mouse.down()
  await page.mouse.move(748, 310, { steps: 4 })
  await page.mouse.up()
  await page.mouse.wheel(0, -150)
  await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).zoom > 1)
  s = await step(0)
  assert(s.angle < 0 && s.tilt < 0)
  await key('r')
  s = await step(0)
  assert.deepEqual([s.angle, s.tilt, s.zoom], [0, 0, 1])
  await key('f')
  await page.waitForFunction(() => !!document.fullscreenElement)
  await key('f')
  await page.waitForFunction(() => !document.fullscreenElement)
  await page.locator('#pump').focus()
  await key('Enter')
  assert.equal((await step(0)).phase, 'pressure')
  assert.equal(await page.evaluate(() => window.pumpClicks), 2)
  await key('Space')
  assert.equal((await step(0)).phase, 'settling')
  assert.equal(await page.evaluate(() => window.pumpClicks), 2)
  console.log('A tap, Space, quick retry and native Enter each dispatched once.')
  console.log(
    'Touch, pause, compare, landscape, all orders, failed retry, 15 layouts, drag, zoom, reset and fullscreen passed',
  )
  await page.close()
}
async function realtime() {
  const p = await b.newPage({ viewport: { width: 1100, height: 660 }, locale: 'en-US' })
  watch(p)
  await p.goto(new URL('play/?view=pour', site).href)
  await p.locator('#load').waitFor({ state: 'hidden' })
  const text = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
  assert.equal((await text()).camera, 'pour')
  await p.keyboard.down('Space')
  await p.keyboard.down('Space')
  await p.keyboard.up('Space')
  await p.waitForFunction(() => JSON.parse(window.render_game_to_text()).jet)
  await p.locator('#help').click()
  const a = await text()
  await p.waitForTimeout(250)
  assert.equal((await text()).seconds, a.seconds)
  await p.locator('#close').click()
  await p.waitForFunction((t) => JSON.parse(window.render_game_to_text()).seconds > t + 0.25, a.seconds)
  await p.locator('#pump').click()
  await p.waitForFunction(() => JSON.parse(window.render_game_to_text()).phase === 'done')
  const end = await text()
  assert(end.ml > 0 && !end.jet)
  console.log('Live loop, held press, help pause, stop and settlement passed')
  await p.close()
}
try {
  await run()
  if (!smoke && !soft) await realtime()
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
