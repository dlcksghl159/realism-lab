/** Exercise the actual page, including the one-file offline fallback. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
const site = new URL('glass/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const disk = new URL('../skills/realism-lab/scripts/glass.html', import.meta.url)
const opt = {
  channel: 'chromium',
  args: process.env.LAB_GPU
    ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
}
const browser = await openBrowser(opt)
const errors = []
const keyPress = async (p, key) => await p.keyboard.press(key)
const go = (p, name) => p.locator(name).click()
const stats = async (p) => p.evaluate(() => JSON.parse(render_game_to_text()))
const hop = async (p, ms) => p.evaluate((ms) => advanceTime(ms), ms)
async function use(p, where) {
  await p.goto(where)
  await p.locator('body[data-ready]').waitFor()
  await p.evaluate(() => document.fonts.ready)
}
async function change(p, selector, value) {
  await p.selectOption(selector, value)
}
async function page(options = {}) {
  const p = await browser.newPage({
    reducedMotion: 'reduce',
    viewport: { width: 982, height: 750 },
    ...options,
  })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  p.setDefaultTimeout(20000)
  return p
}
async function pixel(p, id) {
  return p.evaluate((id) => {
    const el = document.getElementById(id)
    const c = document.createElement('canvas')
    c.width = 112
    c.height = 63
    c.getContext('2d').drawImage(el, 0, 0, c.width, c.height)
    const a = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    let min = 255,
      max = 0,
      lit = 0
    for (let i = 0; i < a.length; i += 4) {
      min = Math.min(a[i], min)
      max = Math.max(a[i], max)
      if (a[i] + a[i + 1] + a[i + 2] > 230) lit++
    }
    return { contrast: max - min, lit }
  }, id)
}

try {
  const p = await page()
  await p.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (v) => {
          window.copiedURL = v
        },
      },
    })
  })
  await use(p, site.href + '#ko')
  let s = await stats(p)
  assert.equal(s.lang, 'ko')
  assert.equal(s.phase, 'ready')
  if (engine === 'chromium') assert(!s.fallback)
  const graphics = !s.fallback
  const visible = await pixel(p, graphics ? 'gpu' : 'map')
  assert(visible.lit > 1300 && visible.contrast > 140, JSON.stringify(visible))
  await go(p, '[data-view=plan]')
  await keyPress(p, 'ArrowLeft')
  assert.equal((await stats(p)).phase, 'ready')
  await keyPress(p, 'ArrowRight')
  assert.equal((await stats(p)).phase, 'preview')
  assert.equal((await stats(p)).outcome, null)
  await go(p, '#action')
  assert.equal((await stats(p)).phase, 'ready')
  await p.focus('#action')
  await p.keyboard.down('Enter')
  await p.keyboard.down('Enter')
  await p.keyboard.up('Enter')
  assert.equal((await stats(p)).press, null)
  assert((await stats(p)).playing)
  await hop(p, 220)
  await p.keyboard.down('Space')
  const committed = (await stats(p)).press
  assert(committed !== null && committed < -1.4)
  await hop(p, 5900)
  await p.keyboard.up('Space')
  s = await stats(p)
  assert.equal(s.index, 0)
  assert.equal(s.press, committed)
  assert.equal(s.outcome, 'done')
  assert.equal(s.phase, 'replay')
  await go(p, '#closest')
  s = await stats(p)
  assert.equal(s.t, s.closest.time)
  await go(p, '#copyLink')
  const link = await p.evaluate(() => window.copiedURL)
  assert.equal(new URL(link).origin, 'https://dlcksghl159.github.io')
  await p.reload()
  await p.locator('body[data-ready]').waitFor()
  assert.equal((await stats(p)).outcome, 'done')
  assert.equal((await stats(p)).press, committed)
  assert.equal((await stats(p)).t, s.t)
  await go(p, '#action')
  s = await stats(p)
  assert.equal(s.index, 1)
  assert(!s.turn)
  await go(p, '#action')
  // Pointer stays down on a control that changes from Turn to Next at arrival.
  const b = await p.locator('#action').boundingBox()
  await p.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.5)
  await p.mouse.down()
  await hop(p, 6000)
  await p.mouse.up()
  s = await stats(p)
  assert.equal(s.index, 1)
  assert.equal(s.outcome, 'done')
  await go(p, '#again')
  await go(p, '#action')
  await go(p, '#action')
  await hop(p, 7000)
  assert.equal((await stats(p)).outcome, 'extraTurn')
  await go(p, '#again')
  await go(p, '#strict')
  await go(p, '#reveal')
  assert(await p.locator('#revealText').isVisible())
  await go(p, '#play')
  await go(p, '#play')
  const before = await stats(p)
  assert(!before.playing)
  await hop(p, 4900)
  assert.equal((await stats(p)).t, before.t)
  // Waiting on another task must not silently start a player action on restore.
  await p.reload()
  await p.locator('body[data-ready]').waitFor()
  assert.equal((await stats(p)).phase, 'preview')
  assert.equal((await stats(p)).outcome, null)
  await go(p, '[data-mode=timing]')
  const first = await stats(p)
  assert(first.closest.contact && first.closest.gapMm < -0.4 && first.samplesHz60.length === 0)
  assert.equal(first.t, first.closest.time)
  await change(p, '#speed', '0.1')
  await go(p, '[data-tick="38"]')
  const second = await stats(p)
  assert(!second.closest.contact && second.closest.gapMm > 0.9)
  assert.equal(second.speed, 0.1)
  await go(p, '#back')
  assert(Math.abs((await stats(p)).t - second.t + 1 / 60) < 1e-10)
  await go(p, '#jump')
  assert.equal((await stats(p)).t, second.t)
  await go(p, '#watch')
  assert((await stats(p)).playing)
  assert((await stats(p)).t < second.t)
  await go(p, '#jump')
  assert(!(await stats(p)).playing)
  // Reach a late command from the actual slider. Its time is positive,
  // yet the close-up must magnify the left post.
  await p.locator('#ticks').press('Home')
  const late = await stats(p)
  assert(late.closest.time > 0 && late.closest.side === -1 && late.closest.gapMm < -0.58)
  // Check the actual drawing too. The crate fills the area just to the
  // left of the marker, leaving the other side empty.
  assert(
    await p.locator('#detail').evaluate((el) => {
      const g = el.getContext('2d')
      const row = g.getImageData(0, 65, el.width, 1).data
      return row[4 * 435 + 1] > row[4 * 495 + 1] + 20
    }),
  )
  await go(p, '[data-mode=sight]')
  await change(p, '#speed', '0.1')
  const left = await stats(p)
  assert(left.sign.message.includes('9/9'))
  const leftImage = await p.locator('#glass').screenshot()
  await go(p, '[data-b="1"]')
  const right = await stats(p)
  assert.equal(right.speed, 0.1)
  assert(right.sign.message.includes('0/8'))
  assert.equal(right.t, left.t)
  assert.notDeepEqual(await p.locator('#glass').screenshot(), leftImage)
  await go(p, '[data-test=wall]')
  await go(p, '#custom summary')
  await change(p, '#near', '0.45')
  const manual = await stats(p)
  assert(manual.sign.blocked)
  assert.equal(manual.variant, 1)
  assert.equal(manual.speed, 0.1)
  const manualLabel = await p.locator('#glass').getAttribute('aria-label')
  assert(manualLabel.includes('1,406'))
  const crop = () => p.locator('#glass').evaluate((el) => el.toDataURL())
  const still = await crop()
  const chosen = await p.locator('#glass').screenshot()
  await go(p, '[data-b="1"]')
  assert.equal((await stats(p)).sign.message, manual.sign.message)
  assert(still === (await crop()), 'manual and preset canvas must agree')
  assert(chosen.equals(await p.locator('#glass').screenshot()), 'manual and preset display must agree')
  await go(p, '[data-b="0"]')
  assert(still !== (await crop()), 'the near wall changes the canvas')
  assert(!chosen.equals(await p.locator('#glass').screenshot()), 'the near wall changes the display')
  await go(p, '[data-test=crop]')
  await go(p, '#narrow')
  const reduced = await stats(p)
  assert.equal(reduced.sign.cropped, true)
  assert.equal(reduced.variant, 1)
  assert.equal(reduced.sign.message.includes('0.669'), true)
  if (graphics) assert.equal(reduced.picture.width * 3, reduced.picture.height * 4)
  await go(p, '#restorePose')
  assert.equal((await stats(p)).speed, 0.1)
  await change(p, '#language', 'de')
  assert.equal((await stats(p)).t, reduced.t)
  assert.equal((await stats(p)).lang, 'de')
  if (graphics) {
    await change(p, '#quality', 'low')
    const low = await stats(p)
    assert.equal(low.picture.lite, true)
    assert(!low.fallback)
    if (engine === 'chromium') {
      await p.evaluate(() =>
        document
          .getElementById('gpu')
          .getContext('webgl2')
          .getExtension('WEBGL_lose_context')
          .loseContext(),
      )
      await p.locator('#fallback').waitFor()
      assert.equal((await stats(p)).picture.view, 'plan')
      await go(p, '#recover')
      assert(!(await stats(p)).fallback)
    }
  }
  await p.close()

  const offline = await page({ viewport: { width: 360, height: 746 }, hasTouch: true })
  const requests = []
  offline.on('request', (r) => {
    if (/^https?:/.test(r.url())) requests.push(r.url())
  })
  await offline.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (k, ...args) {
      return k === 'webgl2' ? null : get.call(this, k, ...args)
    }
    Object.defineProperty(navigator, 'clipboard', { value: null })
  })
  await use(offline, disk.href + '#ja&mode=sight&test=wall')
  assert((await stats(offline)).fallback)
  const held = await offline.locator('#glass').screenshot()
  await offline.locator('[data-b="1"]').tap()
  assert.notDeepEqual(await offline.locator('#glass').screenshot(), held)
  await offline.locator('[data-mode=run]').tap()
  await offline.locator('#action').tap()
  await hop(offline, 190)
  await offline.locator('#action').tap()
  await hop(offline, 6300)
  assert.equal((await stats(offline)).outcome, 'done')
  await offline.locator('#copyLink').tap()
  assert(await offline.locator('#manual').isVisible())
  assert(
    (await offline.inputValue('#url')).startsWith(
      'https://dlcksghl159.github.io/realism-lab/glass/#ja',
    ),
  )
  assert.deepEqual(requests, [])
  assert.deepEqual(errors, [])
  console.log(
    engine,
    'delivery, button holds, replay, clock, order, optics, offline touch, no requests. WebGL',
    graphics,
  )
} finally {
  await browser.close()
}
