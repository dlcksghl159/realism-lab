/** Exercise the public game through the DOM. Never write simulation position or phase. */
import { engine, openBrowser } from './engines.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const soft = process.argv.includes('--software'),
  smoke = process.argv.includes('--smoke') || soft
const out = new URL('../.local/qa/route/' + engine + '/', import.meta.url)
await mkdir(out, { recursive: true })
const browser = await openBrowser(
  soft
    ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
    : {
        channel: 'chromium',
        args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
      },
)
const errors = [],
  visits = new Set()
let page
const read = () => page.evaluate(() => JSON.parse(window.render_game_to_text()))
async function next(ms = 0) {
  return page.evaluate(async (t) => {
    await window.advanceTime(t)
    return JSON.parse(window.render_game_to_text())
  }, ms)
}
async function shot(tag) {
  await page.screenshot({ path: fileURLToPath(new URL(tag + '.jpg', out)), quality: 92 })
}
async function open(width, height, hasTouch = false, setup = null, search = '?manual') {
  page = await browser.newPage({ viewport: { width, height }, hasTouch })
  if (setup) await page.addInitScript(setup)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
    visits.add(r.url())
  })
  await page.goto(base + 'route/' + search + (soft ? '&lite' : ''))
  await page.waitForFunction(() => document.body.matches('[data-ready],[data-failed]'), null, {
    timeout: 60000,
  })
  await page.evaluate(() => document.fonts.ready)
  const s = await read()
  assert.equal(s.ready, true, errors.join('\n'))
  return s
}
async function check() {
  const s = await read()
  assert(Number.isFinite(s.x + s.y + s.z + s.heading + s.camera.distance))
  assert(s.camera.distance > 0)
  const problems = await page.evaluate(() => {
    const bad = []
    const bar = [
      ...document.querySelectorAll(
        '#chrome button,#brand,#job,#timer,#guide,#callout button,#hint,#pad button,#stick,#compare,#shortcuts,#start,#demo,#footer,#title,#time,#receipt .ticket',
      ),
    ]
    const visible = bar.filter(
      (el) => el.offsetWidth > 0 && el.offsetHeight > 0 && !el.closest('[hidden]'),
    )
    const rect = (el) => el.getBoundingClientRect()
    for (const el of visible) {
      const b = rect(el)
      if (el.closest('#receipt') && innerHeight < 450) continue
      if (b.top < -1 || b.left < -1 || b.bottom > innerHeight + 1 || b.right > innerWidth + 1)
        bad.push(el.id + ' clipped')
    }
    for (let i = 0; i < visible.length; i++)
      for (let j = i + 1; j < visible.length; j++) {
        const a = visible[i],
          b = visible[j]
        if (a.contains(b) || b.contains(a)) continue
        const r = rect(a),
          s = rect(b)
        if (
          Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top) > 1.1 &&
          Math.min(r.right, s.right) - Math.max(r.left, s.left) > 1.1
        )
          bad.push(a.id + ' overlaps ' + b.id)
      }
    return bad
  })
  assert.deepEqual(
    problems,
    [],
    JSON.stringify({ size: page.viewportSize(), problems, device: s.device, stage: s.phase }),
  )
}
let held = new Set()
async function drive(keys, ms, tap) {
  const fresh = new Set(keys)
  for (const k of held) if (!fresh.has(k)) await page.keyboard.up(k)
  for (const k of fresh) if (!held.has(k)) await page.keyboard.down(k)
  held = fresh
  if (tap) await page.keyboard.press(tap)
  return next(ms)
}
const key = (k) => page.keyboard.press(k)
async function take() {
  assert((await drive('w', 980)).near)
  assert(await page.locator('#prompt').isVisible())
  const s = await drive('', 720, 'e')
  assert.equal(s.phase, 'deliver')
  assert(s.gate > 0.71 && s.carried)
  await drive('wd', 455)
}
async function desktop() {
  await open(1360, 765)
  await check()
  await shot('title')
  await page.click('#start')
  await next()
  await check()
  assert.equal((await next(1200)).seconds, 0)
  await shot('intake')
  await take()
  await drive('w', 1900)
  await shot('fork')
  await check()
  const paused = await read()
  await key('p')
  assert(await page.locator('#settings').isVisible())
  assert.equal((await next(4400)).seconds, paused.seconds)
  await key('Escape')
  assert.equal((await read()).mode, 'run')
  // Pause clears held keys. Re-supply a deliberate press.
  await drive('', 0)
  await drive('w', 230)
  const mid = await drive('w', 318, 'Space')
  assert.equal(mid.jumps, 1)
  assert(mid.y > 0.82)
  await shot('clearance')
  const after = await drive('w', 376)
  assert.equal(after.crossing, 'jump')
  assert(after.ground)
  await drive('wa', 323)
  await drive('a', 286)
  await drive('w', 970)
  await drive('w', 700)
  assert((await drive('wd', 692)).near)
  const first = await drive('', 1210, 'e')
  assert.equal(first.mode, 'result')
  assert.equal(first.falls, 0)
  assert.equal(first.bests.jump, first.seconds * 120)
  await shot('ticket')
  await page.click('#race')
  assert((await next()).ghost)
  await take()
  await drive('w', 1130)
  await drive('wd', 1000)
  await drive('d', 248)
  assert.equal((await drive('w', 1090)).crossing, 'bridge')
  await shot('bridge')
  await drive('a', 1515)
  await drive('w', 1222)
  await drive('w', 622)
  assert((await drive('wd', 546)).near)
  const second = await drive('', 1133, 'e')
  assert.equal(second.mode, 'result')
  assert.equal(second.jumps, 0)
  assert(second.bests.bridge > second.bests.jump)
  await page.click('#retry')
  await take()
  const slip = await drive('w', 2490)
  assert.equal(slip.phase, 'reset')
  const safe = await drive('', 890)
  assert.equal(safe.falls, 1)
  assert(safe.carried && safe.y === 0 && safe.z > 0)
  await key('r')
  await key('b')
  const baseLight = await next()
  assert.equal(baseLight.light, 'flat')
  await shot('fill')
  await key('b')
  const lit = await next()
  assert.equal(lit.light, 'local')
  assert.deepEqual(lit.camera.eye, baseLight.camera.eye)
  await page.mouse.move(720, 350)
  await page.mouse.down()
  await page.mouse.move(370, 290, { steps: 4 })
  await page.mouse.up()
  assert(Math.abs((await next(20)).camera.yaw - lit.camera.yaw) > 0.52)
  await key('c')
  await next(17)
  await key('j')
  await key('h')
  assert.equal((await next()).prefs.guide, false)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  assert.equal((await read()).mode, 'pause')
  await page.click('#quit')
  await page.click('#demo')
  const result = await next(9450)
  assert.equal(result.mode, 'result')
  assert.equal(result.route, 'jump')
  assert.deepEqual(result.bests, second.bests)
  await page.reload()
  await page.waitForSelector('body[data-ready]')
  const restored = await read()
  assert.deepEqual(restored.bests, second.bests)
  assert.equal(restored.prefs.guide, false)
  assert.equal(restored.ghost, false)
  console.log(
    'Keyboard',
    first.seconds,
    second.seconds,
    's. Both records survived reload. Recovered from a fall.',
  )
  await page.close()
}
async function sizes() {
  await open(390, 844, true)
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [360, 640],
    [412, 915],
    [768, 1024],
    [844, 390],
    [568, 320],
    [664, 375],
    [960, 540],
    [1024, 768],
    [1280, 720],
  ]) {
    await page.setViewportSize({ width, height })
    await next()
    await check()
    if ([390, 320, 844].includes(width)) await shot('home-' + width)
    await page.locator('#start').tap()
    await next()
    await check()
    if ([390, 320, 844].includes(width)) await shot('drive-' + width)
    await page.locator('#pauseBtn').tap()
    assert(await page.locator('#settings').isVisible())
    assert(
      await page.evaluate(() => {
        const s = document.querySelector('.scroll')
        return s.scrollWidth <= s.clientWidth + 1
      }),
    )
    await page.locator('#quit').tap()
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.locator('#start').tap()
  await next()
  if (engine !== 'chromium') {
    // The CDP pair/cancel test runs in Chromium. Here, check a real tap.
    await page.locator('#jump').tap()
    const state = await next(140)
    assert(state.jumps === 1 && state.y > 0 && state.device === 'touch')
    await page.close()
    console.log('Touch menus in 11 viewports and one jump. Two-pointer coverage is Chromium-only.')
    return
  }
  const cdp = await page.context().newCDPSession(page)
  async function touch(type, targets) {
    const touchPoints = []
    for (const [id, x, y] of targets) touchPoints.push({ x, y, id })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touch' + type, touchPoints })
  }
  const pos = async (id) =>
    page.locator(id).evaluate((el) => {
      const { x, y, width: w, height: h } = el.getBoundingClientRect()
      return [x + w * 0.5, y + h * 0.5, w]
    })
  const [x, y, w] = await pos('#stick')
  await touch('Start', [[0, x, y]])
  await touch('Move', [[0, x, y - w * 0.4]])
  assert((await next(989)).near)
  await touch('End', [])
  await page.locator('#use').tap()
  const s = await next(760)
  assert.equal(s.device, 'touch')
  assert.equal(s.phase, 'deliver')
  await touch('Start', [[0, x, y - w * 0.405]])
  const [a, b] = await pos('#jump')
  await touch('Start', [
    [0, x, y - w * 0.405],
    [1, a, b],
  ])
  const jump = await next(185)
  assert(jump.jumps === 1 && jump.y > 0.36 && jump.z < s.z)
  await touch('Cancel', [])
  await next(817)
  assert(Math.hypot(...(await read()).velocity) < 0.001)
  await page.close()
  console.log('Touch', 11, 'viewports, hold, release, two pointers and cancellation.')
}
async function pad() {
  await open(1280, 720, false, () => {
    window.mock = {
      connected: true,
      mapping: 'standard',
      axes: [0.087, 0.036, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [window.mock] })
  })
  async function button(id, down) {
    await page.evaluate(([id, down]) => (window.mock.buttons[id].pressed = down), [id, down])
  }
  await button(0, true)
  assert.equal((await next()).mode, 'run')
  await button(0, false)
  assert.equal((await next(600)).seconds, 0)
  await page.evaluate(() => (window.mock.axes[1] = -1))
  await page.evaluate(() => (window.mock.axes[0] = 0))
  assert((await next(980)).near)
  await page.evaluate(() => (window.mock.axes[1] = 0))
  await button(2, true)
  const loaded = await next(725)
  assert.equal(loaded.phase, 'deliver')
  assert.equal(loaded.device, 'gamepad')
  await button(2, false)
  await page.evaluate(() => (window.mock.connected = false))
  assert.equal((await next()).mode, 'pause')
  await page.close()
  console.log('Simulated standard gamepad, dead zone, pickup, disconnect.')
}
async function live() {
  await open(960, 540, false, null, '?lite')
  await page.click('#start')
  await page.keyboard.down('w')
  await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).seconds > 0.24)
  await page.keyboard.up('w')
  await key('Space')
  await page.waitForFunction(() => JSON.parse(window.render_game_to_text()).jumps === 1)
  await key('p')
  assert.equal((await read()).mode, 'pause')
  await page.close()
  console.log('Live clock advanced and accepted a jump.')
}
try {
  if (smoke) {
    await open(960, 540)
    await page.click('#start')
    assert((await drive('w', 980)).near)
    assert((await drive('', 800, 'e')).carried)
    await shot(soft ? 'software' : 'smoke')
    await page.close()
  } else {
    await desktop()
    await sizes()
    await pad()
    await live()
  }
  assert.deepEqual(errors, [])
  assert([...visits].every((url) => url.startsWith(base)))
  console.log(soft ? 'Software' : 'Browser', 'passed', visits.size, 'local resource URLs')
} finally {
  if (errors.length) console.error(errors.slice(0, 3))
  await browser.close()
}
