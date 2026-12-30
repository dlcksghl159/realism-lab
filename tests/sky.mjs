/** Browser checks for the same flight on Pages and offline. No real clipboard writes. */
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'

const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const online = new URL('sky/', base).href
const offline = new URL('../skills/realism-lab/scripts/sky.html', import.meta.url).href
const langs = Object.keys(
  JSON.parse(readFileSync(new URL('../web/reed/editions.json', import.meta.url))),
)
const b = await openBrowser({
  channel: 'chromium',
  args: process.env.LAB_GPU
    ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const errors = []
const read = (p) => p.evaluate(() => JSON.parse(render_game_to_text()))
const el = (p, id) => p.locator('#' + id)
async function make(url, diagram = false, touch = false) {
  const p = await b.newPage({
    viewport: { width: 1440, height: 900 },
    hasTouch: touch,
    deviceScaleFactor: 2,
    acceptDownloads: true,
  })
  p.setDefaultTimeout(21000)
  p.on('pageerror', (error) => errors.push(error.message))
  if (url.startsWith('file:'))
    p.on('request', (r) => {
      if (/^https?:/.test(r.url())) errors.push('external file request')
    })
  await p.addInitScript((diagram) => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (url) => (window.mockURL = url) },
    })
    if (diagram) {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        if (type === 'webgl2') return null
        return get.call(this, type, ...rest)
      }
    }
  }, diagram)
  await p.goto(url + '#ko')
  await p.waitForSelector('body[data-view]')
  await p.evaluate(() => document.fonts.ready)
  const start = await read(p)
  assert(start.ready)
  assert.equal(start.lang, 'ko')
  assert.equal(start.outcome, 'miss')
  if (diagram || process.env.LAB_GPU) assert.equal(start.view, diagram ? 'diagram' : 'town')
  return p
}
async function save(p) {
  const [download] = await Promise.all([p.waitForEvent('download'), el(p, 'save').click()])
  assert.match(download.suggestedFilename(), /^kites-1-1100-blend-short\.png$/)
  const pixels = readFileSync(await download.path())
  assert.equal(pixels.toString('ascii', 1, 4), 'PNG')
  assert.equal(pixels.readUInt32BE(16), 1920)
  assert.equal(pixels.readUInt32BE(20), 1080)
  assert(pixels.length > 100000)
  // Check the downloaded pixels against the drawing surface alone at the same resolution.
  const result = await p.evaluate(
    async (src) => {
      const image = new Image()
      image.src = src
      await image.decode()
      const c = document.createElement('canvas')
      c.width = 1920
      c.height = 1080
      const ctx = c.getContext('2d')
      ctx.drawImage(image, 0, 0)
      const data = ctx.getImageData(0, 0, 1920, 1080).data
      const frame = document.querySelector('#finder canvas:not([hidden])')
      ctx.drawImage(frame, 0, 0)
      const ref = ctx.getImageData(0, 0, 1920, 1080).data
      let err = 0
      const palette = new Set()
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 255) err++
        for (let k = 0; k < 3; k++) if (Math.abs(data[i + k] - ref[i + k]) > 1) err++
        if (i % 1520 === 0)
          palette.add((data[i] >> 3) * 1024 + (data[i + 1] >> 3) * 32 + (data[i + 2] >> 3))
      }
      return { err, colors: palette.size, width: frame.width }
    },
    'data:image/png;base64,' + pixels.toString('base64'),
  )
  assert.equal(result.width, 1920)
  assert.equal(result.err, 0, JSON.stringify(result))
  assert(result.colors > 48, JSON.stringify(result))
  await download.delete()
}
async function run(url) {
  const p = await make(url)
  const start = await read(p)
  const click = (id) => el(p, id).click()
  const key = (k) => p.keyboard.press(k)
  const mode = (name) => p.click('[data-edit="' + name + '"]')
  await mode('reserve')
  let s = await read(p)
  assert.deepEqual([s.outcome, s.exposure.lost], ['center', 10])
  await click('presetB')
  s = await read(p)
  assert.deepEqual([s.outcome, s.exposure.target], ['hiddenCenter', 0])
  await click('roof')
  let clear = await read(p)
  assert.equal(clear.outcome, 'center')
  assert.deepEqual(clear.exposure, s.exposure)
  await click('atMark')
  assert.equal((await read(p)).position, 0)
  await el(p, 'time').press('ArrowLeft')
  assert.equal((await read(p)).position, -1)
  await click('atPhoto')
  await p.selectOption('#delay', '12')
  assert.equal((await read(p)).position, 12)
  await p.selectOption('#delay', '30')
  assert.equal((await read(p)).absent.length, 31)
  await p.click('[data-f="2"]')
  assert.equal((await read(p)).settings.flight, 2)
  for (let i = 0; i < 4; i++) await p.click('[data-bit="' + i + '"]')
  assert.equal((await read(p)).settings.word, '0110')
  await click('guides')
  assert(await el(p, 'guideBox').isHidden())
  await click('presetA')
  await key('ArrowRight')
  s = await read(p)
  assert.deepEqual([s.settings.edit, s.settings.yaw, s.settings.pitch], ['manual', 9.5, 14.6])
  assert(await p.locator('[data-bit="0"]').isDisabled())
  assert(await p.locator('[data-bit="3"]').isDisabled())
  await key('Shift+ArrowUp')
  assert.equal((await read(p)).settings.pitch, 15.1)
  for (let i = 0; i < 10; i++) await key('ArrowRight')
  const still = await read(p)
  assert.equal(still.outcome, 'center')
  assert.equal(still.yaw, 29.5)
  const ride = await p.evaluate(() => {
    const get = () => JSON.parse(render_game_to_text())
    document.getElementById('shoot').click()
    const ticks = [get().position]
    for (let i = 0; i < 100; i++) advanceTime(10)
    ticks.push(get().position)
    advanceTime(1000)
    ticks.push(get().position)
    advanceTime(1400)
    const end = get()
    ticks.push(end.position)
    return { ticks, end }
  })
  assert.deepEqual(ride.ticks, [-30, -15, 0, 21])
  assert.deepEqual(ride.end, still)
  await key('0')
  assert.equal((await read(p)).yaw, 0)
  await mode('blend')
  assert.deepEqual((await read(p)).exposure, start.exposure)
  const box = await el(p, 'finder').boundingBox()
  const x = box.x + box.width * 0.63,
    y = box.y + box.height * 0.45
  await p.mouse.move(x, y)
  await p.mouse.down()
  await p.mouse.move(x - box.width * 0.35, y + box.height * 0.03, { steps: 4 })
  assert((await read(p)).aiming)
  await p.mouse.up()
  const aimed = await read(p)
  assert(!aimed.aiming)
  assert.equal(aimed.outcome, 'center')
  assert(Math.abs(aimed.yaw - 28.5) < 0.2)
  await key('p')
  await p.waitForFunction(() => JSON.parse(render_game_to_text()).position >= -26)
  await key('p')
  assert(!(await read(p)).running)
  await el(p, 'time').press('End')
  assert.equal((await read(p)).position, 126)
  await click('copy')
  const copied = await p.evaluate(() => window.mockURL)
  assert(copied.startsWith('https://dlcksghl159.github.io/realism-lab/sky/#ko/0/1100/manual/0/21/'))
  const shared = await read(p)
  await p.goto(url + new URL(copied).hash)
  await p.reload()
  await p.waitForSelector('body[data-view]')
  assert.deepEqual(await read(p), shared)
  await click('reset')
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await click('atMark')
  await click('shoot')
  assert.equal((await read(p)).position, 21)
  assert(!(await read(p)).running)
  assert((await el(p, 'notice').textContent()).includes('✓'))
  for (const lang of langs) {
    await p.selectOption('#lang', lang)
    const { lang: got, exposure } = await read(p)
    assert.equal(got, lang)
    assert.deepEqual(exposure, start.exposure)
    assert.equal(await p.locator('html').getAttribute('lang'), lang)
  }
  await p.setViewportSize({ width: 1920, height: 1080 })
  await p.waitForFunction(() => document.querySelector('#finder canvas').width === 1920)
  await save(p)
  await p.setViewportSize({ width: 320, height: 568 })
  await click('how')
  await el(p, 'manual').evaluate((el) => (el.scrollTop = el.scrollHeight))
  await key('Escape')
  await click('how')
  assert.equal(await el(p, 'manual').evaluate((el) => el.scrollTop), 0)
  await click('dismiss')
  assert(await el(p, 'manual').isHidden())
  await p.close()
  console.log(
    engine,
    url.startsWith('file:') ? 'offline' : 'web',
    start.view,
    'replay, drag, keyboard, links, export, help and',
    langs.length,
    'languages',
  )
}
async function lost() {
  const p = await make(online)
  if (
    (await read(p)).view === 'town' &&
    (await p.evaluate(() => {
      const ctx = document.getElementById('bay').getContext('webgl2')
      window.extension = ctx?.getExtension('WEBGL_lose_context')
      if (!window.extension) return false
      extension.loseContext()
      return true
    }))
  ) {
    await p.waitForSelector('body[data-view="diagram"]')
    await el(p, 'presetB').click()
    const diagram = await read(p)
    assert.equal(diagram.outcome, 'hiddenCenter')
    await p.evaluate(() => extension.restoreContext())
    await p.waitForSelector('body[data-view="town"]')
    const restored = await read(p)
    assert.deepEqual(restored.exposure, diagram.exposure)
    console.log(engine, 'restored context')
  }
  await p.close()
}
async function fallback() {
  const p = await make(offline, true, true)
  await p.setViewportSize({ width: 375, height: 667 })
  assert(await el(p, 'fallback').isVisible())
  await el(p, 'presetB').tap()
  await el(p, 'roof').tap()
  assert.equal((await read(p)).outcome, 'center')
  await p.locator('[data-f="2"]').tap()
  assert.equal((await read(p)).settings.flight, 2)
  const box = await el(p, 'finder').boundingBox()
  assert(box.y > -1 && box.y + box.height < 668)
  await p.close()
  console.log(engine, 'diagram, touchscreen tap and small controls')
}
try {
  await run(online)
  await run(offline)
  await fallback()
  await lost()
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
