/** Check interactive claims against the captured RGB counts and independent aiming runs. */
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
const root = new URL('orchard/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const eyes = JSON.parse(await readFile(new URL('../docs/orchard/changes.json', import.meta.url)))
const targets = JSON.parse(await readFile(new URL('../studies/line/targets.json', import.meta.url)))
const errors = [],
  requests = []
const b = await openBrowser({ args: ['--mute-audio'] })
const page = async (options = {}) => {
  const p = await b.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: 'reduce',
    ...options,
  })
  p.setDefaultTimeout(16000)
  p.on('pageerror', (err) => errors.push(err.stack || err.message))
  p.on('request', (r) => {
    if (r.url().includes('/frames/')) requests.push(r.url())
  })
  return p
}
const readFrames = async (p, name) => {
  await p.waitForSelector('[data-ready="' + name + '"]')
  assert.equal(await p.locator('.cards [aria-current=true]').getAttribute('data-view'), name)
}
const sizeCheck = async (p) =>
  assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
const split = async (p) => Number(await p.locator('#wipe').inputValue())
try {
  const p = await page()
  const q = (s) => p.locator(s)
  const hit = (key) => p.keyboard.press(key)
  const click = (s) => q(s).click()
  await p.goto(root.href)
  await readFrames(p, 'title')
  await p.evaluate(() => document.fonts.ready)
  assert.equal(requests.length, 2)
  assert.equal(await q('#layers img').count(), 2)
  const end = await q('#wipe').boundingBox()
  await p.mouse.move(end.x + end.width * 0.8, end.y + end.height / 2)
  await p.mouse.down()
  await p.mouse.move(end.x + end.width * 0.27, end.y + end.height * 0.57, { steps: 5 })
  await p.mouse.up()
  assert.ok(Math.abs((await split(p)) - 27) <= 1)
  await q('#wipe').focus()
  await hit('Home')
  assert.equal(await split(p), 0)
  await hit('ArrowRight')
  assert.equal(await split(p), 1)
  await hit('End')
  assert.equal(await split(p), 100)
  await click('.tools [data-split="50"]')
  await hit('Tab')
  await hit('Enter')
  assert.equal(await split(p), 0)
  await click('.tools [data-split="50"]')
  await click('#changes')
  for (const [name, sample] of Object.entries(eyes.frames)) {
    if (name !== 'title') await click('[data-view="' + name + '"]')
    await readFrames(p, name)
    const n = await q('#layers canvas').evaluate((c) => {
      // Gold overlay pixels all have a red channel above 240. Background is desaturated.
      const bytes = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
      let count = 0
      for (let i = 0; i < bytes.length; i += 4) count += bytes[i] > 240
      return count
    })
    assert.equal(n, sample.changed, name)
    assert.ok((await q('#legend').innerText()).includes(sample.changed.toLocaleString('en-US')))
    assert.equal(await q('#wipe').isVisible(), false)
  }
  await click('#enlarge')
  assert.equal(await q('dialog canvas').count(), 1)
  assert.equal(await q('#reveal').isVisible(), false)
  await hit('Escape')
  await p.waitForFunction(
    () => document.activeElement.id === 'enlarge' && !document.querySelector('dialog').open,
  )
  await p.goBack()
  await readFrames(p, 'room')
  assert.equal(await q('#changes').getAttribute('aria-pressed'), 'true')
  await p.goForward()
  await readFrames(p, 'mill')
  await p.reload()
  await readFrames(p, 'mill')
  await click('.tools [data-split="50"]')
  await click('#enlarge')
  await q('#mag').focus()
  await hit('End')
  await q('#reveal').focus()
  await hit('ArrowLeft')
  assert.equal(await split(p), 49)
  await q('.scroll').evaluate((el) => (el.scrollLeft = 70))
  await p.waitForFunction(() => {
    const el = document.querySelector('.scroll'),
      line = document.querySelector('.scroll .blade')
    const left =
      line.getBoundingClientRect().left + line.clientWidth / 2 - el.getBoundingClientRect().left
    return Math.abs(left - el.clientWidth * 0.49) < 1.1
  })
  await click('#dismiss')
  // Seek into a real shot if the runner has AVC and AAC. Some minimal browser builds omit them.
  const can = await q('video').evaluate((v) =>
    Boolean(v.canPlayType('video/mp4; codecs="avc1.64001F, mp4a.40.2"')),
  )
  if (can) {
    await q('video').evaluate((v) => (v.muted = true))
    await click('[data-at="20.72"]')
    await p.waitForFunction(
      () =>
        document.querySelector('video').currentTime > 20.74 &&
        document.querySelector('video').readyState >= 2,
    )
    const info = await q('video').evaluate((v) => {
      v.pause()
      return [v.currentTime, v.duration, v.videoWidth, v.videoHeight]
    })
    assert.ok(info[0] < 25 && Math.abs(info[1] - 1580 / 30) < 0.08, JSON.stringify(info))
    // WebKit on Windows can report the scaled playback surface (838 × 471).
    if (engine === 'webkit') assert.ok(info[2] >= 640 && Math.abs(info[2] / info[3] - 16 / 9) < 0.01)
    else assert.deepEqual(info.slice(2), [1280, 720])
    if ((await q('#captions').getAttribute('aria-pressed')) !== 'true') await click('#captions')
    await p.waitForFunction(() => document.querySelector('video').textTracks[0]?.cues?.length === 16)
    await p.waitForFunction(() => document.querySelector('video').textTracks[0].activeCues?.length === 1)
    await click('#captions')
    assert.equal(await q('#captions').getAttribute('aria-pressed'), 'false')
    assert.equal(await q('.chapters [aria-current=true]').getAttribute('data-at'), '20.72')
  }
  // Total all four cohorts from source instead of copying the comparison page constants.
  const options = ['track', 'lead', 'exact']
  await q('#weight').focus()
  await hit('Home')
  for (let w = 1; w <= 20; w++) {
    const costs = options.map((key) =>
      Object.values(targets.cases).reduce((n, c) => n + c.stats[key].wrong * w + c.stats[key].miss, 0),
    )
    const printed = await q('#bars b').evaluateAll((els) =>
      els.map((el) => Number(el.textContent.replaceAll(',', ''))),
    )
    assert.deepEqual(printed, costs)
    const choice = await q('#bars .best').getAttribute('data-rule')
    assert.equal(choice, costs[0] < costs[1] ? 'track' : 'lead')
    assert.equal(choice, w < 10 ? 'track' : 'lead')
    await hit('ArrowRight')
  }
  await p.close()
  const phone = await page({ hasTouch: true, viewport: { width: 320, height: 525 } })
  await phone.goto(root + '?view=current&mask=1&split=16')
  await readFrames(phone, 'current')
  await sizeCheck(phone)
  await phone.locator('#changes').tap()
  const tile = await phone.locator('#wipe').boundingBox()
  await phone.touchscreen.tap(tile.x + tile.width * 0.69, tile.y + tile.height / 2)
  assert.ok(Math.abs((await split(phone)) - 69) < 2)
  await phone.locator('#enlarge').tap()
  await sizeCheck(phone)
  await phone.locator('#dismiss').tap()
  for (const width of [360, 390, 568, 768, 1001, 1280, 1920]) {
    await phone.setViewportSize({ width, height: 734 })
    await sizeCheck(phone)
  }
  await phone.close()

  // Delay one half, choose another comparison and then let the stale capture finish.
  const other = await page()
  let resume, notice
  const waiting = new Promise((resolve) => (resume = resolve))
  const first = new Promise((resolve) => (notice = resolve))
  await other.route('**/frames/room-on.webp', async (r) => {
    notice()
    await waiting
    await r.continue()
  })
  await other.goto(root + '?view=constructor&split=NaN')
  await readFrames(other, 'title')
  await other.locator('[data-view=room]').click()
  await first
  await other.locator('[data-view=contact]').click()
  await readFrames(other, 'contact')
  const done = other.waitForEvent('requestfinished', (req) => req.url().includes('room-on'))
  resume()
  await done
  await other.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
  )
  await readFrames(other, 'contact')
  assert.ok((await other.locator('#layers .on').getAttribute('src')).includes('contact-on'))
  await other.route('**/frames/mill-off.webp', (route) => route.fulfill({ status: 503, body: '' }), {
    times: 1,
  })
  await other.locator('[data-view=mill]').click()
  await other.waitForSelector('#failure')
  assert.ok(await other.locator('#changes').isDisabled())
  await other.locator('#retry').click()
  await readFrames(other, 'mill')
  assert.ok(await other.locator('#changes').isEnabled())
  assert.deepEqual(errors, [])
  console.log(
    engine,
    'Six RGB masks, zoom and pan, history, touch, 20 input costs, retry and stale decode.',
    can ? 'Movie and captions played.' : 'Native AVC/AAC unavailable.',
  )
} finally {
  await b.close()
}
