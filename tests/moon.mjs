/** Smoke the shipped HTML with real UI events, a manual game clock and a standard-pad fixture. */
import { engine, openBrowser } from './engines.mjs'
import assert from 'node:assert/strict'
import { readFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const url = (process.env.LAB_URL || 'http://127.0.0.1:4178/') + 'moon/'
const soft = process.argv.includes('--software')
const smoke = process.argv.includes('--smoke') || soft
const dir = new URL('../.local/qa/moon/' + engine + '/', import.meta.url)
await mkdir(dir, { recursive: true })
const browser = await openBrowser(
  soft
    ? { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
    : {
        channel: 'chromium',
        args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
      },
)
const problems = [],
  visits = new Set()
let p
const next = (ms) =>
  p.evaluate(async (value) => {
    await window.advanceTime(value ?? 0)
    return JSON.parse(window.render_game_to_text())
  }, ms)
const read = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
const snapshot = (k) => p.screenshot({ path: fileURLToPath(new URL(k + '.jpg', dir)), quality: 94 })
const key = (code) => p.keyboard.press(code)
const press = async (cmd, touch = false) => {
  const source = (await p.locator('dialog[open]').count()) ? p.locator('dialog[open]') : p
  const target = source.locator('button[data-cmd="' + cmd + '"]:visible').first()
  if (touch) await target.tap()
  else await target.click()
}
const selected = () => p.evaluate(() => document.activeElement.dataset.cmd)
const hold = async (letters, n) => {
  for (const l of letters) await p.keyboard.down(l)
  const pose = await next((n * 1000) / 120)
  for (const l of letters) await p.keyboard.up(l)
  return pose
}
const size = (width, height) => p.setViewportSize({ width, height })
async function launch(touch = false, before = null) {
  p = await browser.newPage({
    hasTouch: touch,
    viewport: touch ? { width: 390, height: 844 } : { width: 1170, height: 710 },
  })
  p.setDefaultTimeout(30000)
  p.on('pageerror', (e) => problems.push(e.stack))
  p.on('response', (r) => {
    if (r.status() >= 400) problems.push(r.url() + ' ' + r.status())
    visits.add(r.url())
  })
  p.on('console', (m) => {
    if (m.type() === 'error') problems.push(m.text())
  })
  if (before) await p.addInitScript(before)
  await p.goto(url + (soft ? '?lite' : ''), { timeout: 90000 })
  await p.evaluate(() => document.fonts.ready)
  const s = await next(0)
  assert(s.ready && !s.failed)
  assert.equal(s.stage, 'title')
  return s
}

async function route() {
  const s = await launch()
  console.log(engine, s.quality, 'quality', s.software ? 'software' : 'standard')
  await snapshot('title')
  await p.locator('#front [data-cmd=help]').focus()
  await key('ArrowUp')
  assert.equal(await selected(), 'start')
  await key('ArrowDown')
  assert.equal(await selected(), 'help')
  await key('Enter')
  assert.equal((await read()).panel, 'help')
  await key('Escape')
  assert.equal(await selected(), 'help')
  await key('ArrowUp')
  await key('Enter')
  assert.equal(await selected(), 'run-play')
  await key('Enter')
  assert.equal((await read()).stage, 'play')
  const moved = await hold('wa', 119)
  assert(moved.z < 15 && moved.x < -8)
  await snapshot('play')
  await key('m')
  const frozen = await next(1000)
  assert.equal(frozen.panel, 'map')
  assert.equal(moved.tick, frozen.tick)
  await snapshot('map')
  await press('pin-2')
  assert.equal((await read()).target.mark, 'full')
  await key('Escape')
  await press('settings')
  await press('setting-motion')
  assert((await read()).still)
  await key('Escape')
  assert.equal(await selected(), 'settings')
  await key('Escape')
  const first = await hold('a', 275)
  assert(
    first.canWind && first.target.mark === 'wax' && first.tracked.mark === 'full',
    JSON.stringify(first),
  )
  await key('e')
  const active = await next(1000)
  assert.equal(active.lock, 0)
  await snapshot('wind')
  await key('p')
  const photo = await next(1300)
  assert.equal(photo.stage, 'photo')
  assert.equal(photo.tick, active.tick)
  assert.equal(photo.photo.subject, 'beetle')
  await snapshot('detail')
  await press('nextShot')
  await press('filter-surface')
  await press('tune-angle')
  await key('ArrowRight')
  const changed = await next(20)
  assert(changed.photo.angle > 0 && !changed.photo.surface && changed.photo.subject === 'west')
  assert.equal(active.tick, changed.tick)
  if (engine === 'chromium') {
    const event = p.waitForEvent('download')
    await press('save')
    const item = await event
    const file = await readFile(await item.path())
    const [w, h] = await p.locator('#surface').evaluate((c) => [c.width, c.height])
    assert.equal(file.subarray(1, 4).toString(), 'PNG')
    assert.equal(file.readUInt32BE(16), w)
    assert.equal(file.readUInt32BE(20), h)
    assert(file.length > w * h * 0.22)
  }
  await press('show')
  assert(await p.locator('#toolbar').isHidden())
  await key('h')
  assert(await p.locator('#toolbar').isVisible())
  await key('Escape')
  const complete = await next((205 * 1000) / 120)
  assert.equal(complete.tick, 719)
  assert.deepEqual(complete.moons, [0])
  if (smoke) return
  const script = JSON.parse(await readFile(new URL('../studies/moon/keys-run.json', import.meta.url)))
  for (const [s, n] of script.slice(3)) await hold(s, n)
  const win = await read()
  assert.equal(win.result, 'won')
  assert.equal(win.tick, 3475)
  assert.equal(win.late, 0)
  assert.equal(win.spotted, 0)
  await next(1600)
  assert.equal((await read()).panel, 'win')
  await snapshot('finish')

  await press('start')
  await press('run-play')
  for (const [i, [s, n]] of script.slice(0, 10).entries()) {
    await hold(s, i === 7 ? 316 : n)
  }
  const caught = await read()
  assert.equal(caught.result, 'caught')
  assert.deepEqual(caught.moons, [0, 1])
  await press('retry')
  const saved = await next(2000)
  assert.equal(saved.spotted, 1)
  assert.equal(saved.grace, 180)
  assert.deepEqual(saved.moons, caught.moons)
  assert.equal(saved.elapsed, caught.elapsed + 240)
  assert((await hold('s', 30)).grace < 180)
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  assert.equal((await read()).panel, 'pause')
  await press('leave')
  await press('menu')
  for (const run of ['early', 'late', 'none']) {
    await press('watch')
    await press('tour-' + run)
    const s = await next(1690)
    if (run === 'early')
      assert.equal(await p.locator('#caption').textContent(), 'Both owls heard the bell')
    assert.equal(s.tour, run)
    if (run !== 'none') {
      await key('m')
      assert.equal((await read()).panel, 'map')
      assert.equal(
        await p.locator('.rangeNote span').textContent(),
        run === 'early' ? 'Placed bell · Both owls' : 'Placed bell · West owl',
      )
      assert.equal(await p.locator('.chart polyline').count(), run === 'early' ? 2 : 1)
      if (run === 'late') await snapshot('bell')
      await key('Escape')
    }
    const end = await next(30000)
    assert.equal(end.result, run === 'early' ? 'caught' : 'won')
    assert.equal(end.tick, end.result === 'won' ? 3290 : 2103)
    await next(1500)
    await press('menu')
  }
  console.log(engine, 'keyboard, retries and all three demonstrations passed')
}

async function controller() {
  await p?.close()
  await launch(false, () => {
    window.gamepad = {
      connected: true,
      index: 0,
      mapping: 'standard',
      buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
      axes: [0, 0, 0, 0],
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [window.gamepad] })
  })
  async function button(k, down) {
    await p.evaluate(
      ([k, down]) => {
        window.gamepad.buttons[k].pressed = down
      },
      [k, down],
    )
  }
  async function tap(k, ms = 0) {
    await button(k, true)
    const s = await next(ms)
    await button(k, false)
    await next()
    return s
  }
  const axis = (x) =>
    p.evaluate((x) => {
      window.gamepad.axes[0] = x
    }, x)
  await press('settings')
  await press('layout')
  await press('bind-use')
  await key('q')
  assert.equal((await read()).panel, 'swap')
  await press('confirm')
  const binding = (id) => p.locator('[data-cmd="bind-' + id + '"] strong').textContent()
  assert.equal(await binding('use'), 'Q')
  assert.equal(await binding('bell'), 'E')
  await press('bind-quiet')
  await key('ArrowLeft')
  assert.match(await p.locator('#badKey').textContent(), /Reserved/)
  await key('Escape')
  await press('layout-pad')
  await press('bind-bell')
  // The first scan after changing scope requires a neutral controller.
  await next()
  await tap(7)
  assert.equal(await binding('bell'), 'RT')
  await tap(1)
  await tap(1)
  assert.equal(await selected(), 'settings')
  await p.reload()
  await next()
  await tap(0)
  assert.equal(await selected(), 'run-play')
  await tap(13)
  assert.equal(await selected(), 'run-drift')
  await tap(0)
  const entered = await next(310)
  assert.equal(entered.mode, 'drift')
  assert.equal(entered.device, 'pad')
  assert(!(await p.locator('#cue').textContent()).includes('closer'))
  await axis(-1)
  const moving = await next(710)
  assert(moving.x < -7)
  await tap(9)
  const paused = await next(210)
  assert.equal(paused.tick, moving.tick)
  await axis(0)
  await next()
  await tap(13)
  const item = await selected()
  await tap(12)
  assert.equal(await selected(), 'back')
  await tap(13)
  assert.equal(await selected(), item)
  await tap(1)
  const brake = await next(350)
  assert(!brake.bell)
  assert.equal(brake.stage, 'play')
  assert((await tap(7, 64)).bell)
  await p.evaluate(() => {
    window.gamepad.connected = false
  })
  assert.equal((await next(90)).panel, 'pause')
  await key('Escape')
  const keys = await hold('a', 30)
  assert.equal(keys.device, 'keys')
  assert.match(await p.locator('#keys .use').textContent(), /Q/)
  await p.keyboard.down('d')
  await key('m')
  await p.keyboard.up('d')
  await key('Escape')
  await next(600)
  const before = await read()
  const rest = await next(300)
  assert.equal(before.x, rest.x)
  console.log('Reassignment, conflicts, focus, disconnection and held controls passed')
}

async function fingers() {
  await p.close()
  await launch(true)
  await press('start', true)
  await press('run-drift', true)
  assert.equal((await next(0)).device, 'touch')
  const el = (name) => p.locator('button[data-touch="' + name + '"]')
  await el('quiet').tap()
  assert((await next(50)).quiet)
  await el('bell').tap()
  assert((await next(50)).bell)
  const stick = await p.locator('#stick').boundingBox()
  await p.touchscreen.tap(stick.x + 10, stick.y + stick.height * 0.52)
  if (engine === 'chromium') {
    const c = await p.context().newCDPSession(p)
    const first = { id: 1, x: stick.x + 6, y: stick.y + stick.height / 2 }
    const q = await el('quiet').boundingBox(),
      other = { id: 2, x: q.x + q.width * 0.5, y: q.y + q.height * 0.5 }
    const send = (type, touchPoints) => c.send('Input.dispatchTouchEvent', { type, touchPoints })
    await send('touchStart', [first])
    const moving = await next(600)
    assert(moving.x < -3)
    await send('touchStart', [first, other])
    assert(!(await next(30)).quiet)
    await send('touchEnd', [other])
    const fast = await next(600)
    assert(moving.x - fast.x > 5, JSON.stringify({ moving, fast }))
    await send('touchCancel', [])
    const rest = await next(400)
    assert.equal(rest.x, (await next(430)).x)
  }
  await size(844, 390)
  await next(10)
  await snapshot('touch')
  await press('map', true)
  await press('pin-2', true)
  assert.equal((await next(25)).target.mark, 'full')
  await press('pause', true)
  await press('settings', true)
  await press('setting-large', true)
  await size(320, 568)
  await snapshot('tiny')
  await press('back', true)
  await press('back', true)
  assert.equal((await next(10)).stage, 'play')
  console.log('Touch controls, orientation and map passed')
}

async function linked() {
  await p.close()
  p = await browser.newPage({ viewport: { width: 393, height: 852 } })
  p.on('pageerror', (e) => problems.push(e.stack))
  for (const [v, tick, who] of [
    ['83', 2114, 'East'],
    ['84', 3290, 'won'],
    ['16', null, 'West'],
    ['off', 3290, 'won'],
  ]) {
    await p.emulateMedia({ reducedMotion: v === '16' ? 'reduce' : 'no-preference' })
    await p.goto(url + '?drop=' + v)
    const start = await next()
    assert.equal(start.tour, v)
    if (v === '16') {
      assert.equal(start.panel, 'pause')
      await press('back')
    }
    const end = await next(30000)
    if (tick) assert.equal(end.tick, tick)
    assert.equal(end.result, who === 'won' ? 'won' : 'caught')
    await next(6200)
    const text = await p.locator('#panel').innerText()
    if (who !== 'won') assert(text.includes(who + ' owl caught'))
    assert.equal(
      await p.locator('#panel a').getAttribute('href'),
      '../moonwinder.html?drop=' + v + '#bell',
    )
    await press('repeat')
    assert.equal((await next()).tick, 0)
  }
  await p.goto(url + '?drop=084')
  assert.equal((await next()).stage, 'title')
  console.log('Linked bell placements and reduced motion passed')
}

async function fallback() {
  await p.close()
  p = await browser.newPage({ viewport: { width: 360, height: 640 } })
  p.on('pageerror', (e) => problems.push(e.stack))
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : get.call(this, type, ...args)
    }
  })
  await p.goto(url, { timeout: 90000 })
  await p.locator('body[data-failed]').waitFor()
  assert.equal((await read()).stage, 'failed')
  const anchor = p.locator('#failure a').first()
  assert.equal(await anchor.getAttribute('href'), '../moonwinder.html#film')
  assert(await anchor.evaluate((el) => document.activeElement === el))
  await key('Tab')
  assert.equal(await selected(), 'reload')
  await snapshot('fallback')
  console.log('Fallback on WebGL 2 failure passed')
}

try {
  if (!process.argv.includes('--controls')) await route()
  if (!smoke) {
    await controller()
    await fingers()
    await linked()
    await fallback()
  }
  assert.deepEqual(problems, [])
  console.log(engine, visits.size, 'resources loaded')
} finally {
  await browser.close()
}
