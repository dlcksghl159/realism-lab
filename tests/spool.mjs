/** The same direct-input tests run against the distributable file or an HTTP site.
 * node tests/spool.mjs --file --browser chromium
 * node tests/spool.mjs --base http://127.0.0.1:4196/ --browsers chrome,firefox,webkit
 */
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { chromium, firefox, webkit } from 'playwright'

const args = process.argv.slice(2)
const file = args.includes('--file')
const wide = args.includes('--wide')
const gpu = process.env.LAB_GPU === '1'
const url = name => new URL('../' + name, import.meta.url)
const clean = s => s.replaceAll('\r\n', '\n')
const read = async file => clean(await readFile(url(file), 'utf8'))
const installed = 'skills/realism-lab/scripts/spool.html'
const expected = await read(installed)
assert.ok(await read('docs/spool/index.html') === expected, 'Rebuild the published and offline files')
assert.ok(Buffer.byteLength(expected) <= 1100000)
assert.ok(expected.includes((await read('node_modules/three/LICENSE')).trim()))
const tags = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'de', 'es', 'pt-BR', 'fr']
const text = {}
for (const tag of tags) text[tag] = JSON.parse(await read('web/spool/desk/text/' + tag + '.json'))
const values = key => args.flatMap((arg, i) => {
  if (arg.startsWith('--' + key + '=')) return arg.substring(key.length + 3).split(',')
  if (arg !== '--' + key) return []
  const list = []
  for (let j = i + 1; j < args.length && !args[j].startsWith('--'); j++) list.push(...args[j].split(','))
  return list
})
const root = values('base')[0] || process.env.LAB_URL || 'http://127.0.0.1:4196/'
const directory = root.replace(/\/+$/, '') + '/'
const remote = /\/(spool\/index|spool)\.html$/.test(root) ? root :
  /\/spool\/$/.test(directory) ? directory : new URL('spool/', directory).href
const entry = file ? url(installed).href : remote
const engines = [...values('browser'), ...values('browsers')]
if (!engines.length) engines.push(args.includes('--browsers') ? 'all' : process.env.LAB_ENGINE || 'chromium')
if (engines.includes('all')) engines.splice(0, engines.length, 'chromium', 'firefox', 'webkit')

const close = (a, b, tolerance = 1e-6) =>
  assert.ok(Math.abs(a - b) < tolerance, a + ' differs from ' + b + ', tolerance ' + tolerance)
const state = page => page.evaluate(() => JSON.parse(window.render_game_to_text()))
const advance = (p, ms = 0) => p.evaluate(ms => window.advanceTime(ms), ms)
const click = (p, id) => p.locator('#' + id).click()
const range = (p, id, value) => p.locator('#' + id).evaluate((el, x) => {
  el.valueAsNumber = x
  el.dispatchEvent(new Event('input', { bubbles: true }))
}, value)
const anchor = async (p, point) => {
  const r = await p.locator('#stage').boundingBox()
  return [r.x + point.u, r.y + point.v]
}
const point = async (p, xy) => p.mouse.move(...await anchor(p, xy))
const tag = p => p.evaluate(() => document.documentElement.lang)
const hash = p => p.evaluate(() => location.hash)
const key = (p, name) => p.keyboard.press(name)
const select = (p, id, value) => p.locator('#' + id).selectOption(value)
const pause = p => p.evaluate(() => new Promise(resolve =>
  requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
const pixel = state => Math.min(state.pixels[0] / (state.view === '3d' ? 166 : 160),
  state.pixels[1] / (state.view === '3d' ? 112 : 100))

// These projections are independent of the desk code and target ellipse.
function project(s, x, y, z) {
  const [w, h] = s.board, [pw, ph] = s.pixels
  const scale = pixel(s), a = 38 * Math.PI / 180
  const sin = Math.sin(a), cos = Math.cos(a)
  const depth = 300 - sin * (y - 8) - cos * z
  const k = s.view === '2d' ? 1 : 300 / depth
  const down = s.view === '2d' ? z : sin * z - cos * (y - 8)
  return { u: w / 2 + k * x * scale * w / pw, v: h / 2 + k * down * scale * h / ph }
}
function gripAt(s, x, z, yaw, h = 0) {
  const g = s.hold.grip, c = Math.cos(yaw), a = Math.sin(yaw)
  return project(s, x + c * g.x + a * g.z, h + g.y, z + c * g.z - a * g.x)
}
function measure(s) {
  const p = gripAt(s, s.pose.x, s.pose.z, s.pose.yaw, s.pose.h)
  const q = s.hold.pointer
  close(s.pose.gap, Math.hypot(p.u - q.u, p.v - q.v))
  close(s.pose.actual.u, p.u)
  close(s.pose.actual.v, p.v)
  close(s.hold.distance, Math.hypot(s.hold.seat.x - s.target.x, s.hold.seat.z))
}
function settled(s, x, z = 0, tolerance = 1e-6) {
  assert.equal(s.owner, null)
  assert.equal(s.hold, null)
  assert.equal(s.selected, false)
  assert.equal(s.pose.h, 0)
  close(s.foot.x, x, tolerance)
  close(s.foot.z, z, tolerance)
  close(s.offset, Math.hypot(s.foot.x - s.ring, s.foot.z))
  assert.deepEqual(s.pose, s.foot)
}
async function open(engine) {
  if (engine === 'firefox') return firefox.launch()
  if (engine === 'webkit') return webkit.launch()
  assert.ok(['chromium', 'chrome'].includes(engine), 'Unknown browser ' + engine)
  return chromium.launch({
    channel: engine,
    args: gpu ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] :
      ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  })
}

async function run(engine) {
  const chrome = engine === 'chrome' || engine === 'chromium'
  const browser = await open(engine)
  const issues = []
  const log = (...args) => console.log(engine, file ? 'file' : 'HTTP', ...args)
  async function start(route = 'en/2d', opts = {}, mock) {
    const p = await browser.newPage({
      viewport: { width: 1366, height: 800 }, offline: file && engine !== 'webkit',
      reducedMotion: 'reduce', ...opts,
    })
    p.setDefaultTimeout(20000)
    p.on('pageerror', err => issues.push(err.stack || err.message))
    p.on('console', msg => {
      if (msg.type() === 'error') issues.push(msg.text().slice(0, 400))
    })
    p.on('request', req => {
      const u = req.url().split('#')[0]
      if (req.method() !== 'GET' || (!/^(data|blob):/.test(u) && u !== entry)) issues.push(u)
    })
    await p.route(/^https?:/i, r => r.request().url().split('#')[0] === entry ? r.continue() : r.abort())
    if (mock) await p.addInitScript(mock)
    const response = await p.goto(entry + '#' + route)
    if (!file) {
      assert.equal(response.status(), 200)
      assert.ok(clean((await response.body()).toString()) === expected, 'The server is serving a different build')
    }
    await p.waitForSelector('body[data-ready]', { state: 'attached' })
    await p.evaluate(() => document.fonts.ready)
    await pause(p)
    assert.equal(await p.locator('canvas').count(), 1)
    return p
  }

  async function compare(p, view) {
    await click(p, 'reset')
    if ((await state(p)).view !== view) await click(p, view === '3d' ? 'volume' : 'flat')
    const start = await state(p)
    assert.equal(start.view, view)
    settled(start, -42)
    await click(p, 'trial')
    await advance(p, 200)
    const fixed = await state(p)
    assert.equal(fixed.selected, true)
    assert.equal(fixed.options.angle, 90)
    close(fixed.pose.yaw, Math.PI / 2)
    close(fixed.hold.grip.z, 6)
    close(fixed.pose.h, 12)
    close(fixed.pose.gap, 0)
    close(fixed.pose.x, view === '3d' ? -44.97657643 : -48)
    close(fixed.pose.z, view === '3d' ? 22.58587009 : 6)
    measure(fixed)
    await click(p, 'center')
    const center = await state(p)
    measure(center)
    close(center.cap.u, start.cap.u)
    close(center.cap.v, start.cap.v)
    assert.deepEqual(center.hold.pointer, fixed.hold.pointer)
    assert.ok(center.pose.gap > pixel(center) * 8)
    await click(p, 'grip')
    await range(p, 'lift', 20)
    const stopped = await state(p)
    measure(stopped)
    if (view === '3d') {
      assert.equal(stopped.pose.limited, true)
      assert.ok(stopped.pose.gap > 5)
      close(stopped.pose.z, 26)
    } else close(stopped.pose.gap, 0)
    await range(p, 'lift', 4)
    for (const degrees of [-180, -45, 0, 27, 90, 180]) {
      await range(p, 'angle', degrees)
      const next = await state(p)
      measure(next)
      close(next.pose.yaw, degrees * Math.PI / 180)
      close(next.pose.gap, 0)
      assert.deepEqual(next.hold.grip, fixed.hold.grip)
    }
    await click(p, 'trial')
    settled(await state(p), -42)
    log(view, 'quarter turn, center slip, held point, stops and reversal')
  }

  async function drag(p) {
    await click(p, 'reset')
    const initial = await state(p)
    const mid = project(initial, 0, 26, 6)
    await point(p, initial.handle)
    await p.mouse.down()
    await point(p, mid)
    const carried = await state(p)
    assert.equal(carried.state, 'drag')
    measure(carried)
    close(carried.pose.gap, 0)
    const at = gripAt(carried, 42, 0, carried.hold.yaw)
    close(at.u, carried.hold.aim.u)
    close(at.v, carried.hold.aim.v)
    const edge = gripAt(carried, 46, 1, carried.hold.yaw)
    await point(p, edge)
    const over = await state(p)
    assert.ok(over.hold.fits)
    close(over.pose.h, 3)
    assert.ok(over.hold.distance > 2)
    await p.mouse.up()
    const done = await state(p)
    settled(done, over.hold.seat.x, over.hold.seat.z, 0.7)
    close(done.foot.yaw, 25 * Math.PI / 180)
    assert.equal(done.result.id, 'placed')

    // Grabbing again must use the offset foot and its new marked angle.
    await point(p, done.handle)
    await p.mouse.down()
    await point(p, mid)
    const fresh = await state(p)
    measure(fresh)
    assert.equal(fresh.state, 'drag')
    const miss = gripAt(fresh, -49.5, 0, fresh.hold.yaw)
    await point(p, miss)
    assert.equal((await state(p)).hold.fits, false)
    await p.mouse.up()
    const rejected = await state(p)
    assert.equal(rejected.result.id, 'miss')
    assert.deepEqual(rejected.foot, done.foot)
    await p.mouse.click(...await anchor(p, done.target.point))
    assert.deepEqual((await state(p)).foot, done.foot)

    // No sticky selection after a trip out and back or an interrupted carry.
    for (const kind of ['return', 'escape', 'blur', 'lostpointercapture', 'pointercancel']) {
      await point(p, done.handle)
      await p.mouse.down()
      await point(p, mid)
      const during = await state(p)
      assert.equal(during.state, 'drag', kind)
      if (kind === 'return') await point(p, done.handle)
      else if (kind === 'escape') await key(p, 'Escape')
      else await p.evaluate(([kind, id]) => {
        if (kind === 'blur') window.dispatchEvent(new Event('blur'))
        else document.querySelector('#stage').dispatchEvent(new PointerEvent(kind, { pointerId: id }))
      }, [kind, during.owner])
      await p.mouse.up()
      const after = await state(p)
      settled(after, done.foot.x, done.foot.z)
      await p.mouse.click(...await anchor(p, done.target.point))
      assert.deepEqual((await state(p)).foot, done.foot, kind)
    }
    log(initial.view, 'edge offset, immediate re-grab, miss, cancellation and idle tap')
  }

  async function keyboard(p) {
    await click(p, 'reset')
    await p.locator('#stage').focus()
    for (const [keyName, spot] of [['ArrowRight', 'Right'], ['ArrowUp', 'Far'],
      ['ArrowDown', 'Near'], ['ArrowLeft', 'Left']]) {
      await key(p, keyName)
      assert.equal((await state(p)).hint, text.en['spot' + spot])
    }
    await key(p, 'Space')
    const pressed = await state(p)
    assert.equal(pressed.selected, true)
    close(pressed.hold.grip.x, -6, .1)
    await key(p, 'ArrowRight')
    for (let j = 0; j < 6; j++) await key(p, 'Shift+ArrowRight')
    const edge = await state(p)
    assert.ok(edge.hold.fits)
    close(edge.hold.distance, 6)
    await p.waitForFunction(() =>
      document.getElementById('spoken').textContent.endsWith(document.getElementById('distance').textContent + '.'))
    assert.equal(await p.locator('#spoken').getAttribute('role'), 'status')
    await key(p, 'Space')
    const done = await state(p)
    settled(done, 48)
    close(done.offset, 6)
    assert.ok((await p.locator('#spoken').textContent()).includes(text.en.offset))
    await key(p, 'Enter')
    await key(p, 'ArrowLeft')
    for (let j = 0; j < 7; j++) await key(p, 'Shift+ArrowUp')
    const miss = await state(p)
    close(miss.hold.distance, 7)
    assert.equal(miss.hold.fits, false)
    await key(p, 'Enter')
    settled(await state(p), 48)
    await key(p, 'Space')
    await key(p, 'ArrowLeft')
    await key(p, 'Escape')
    settled(await state(p), 48)
    await key(p, 'Space')
    await key(p, 'ArrowLeft')
    await key(p, 'Space')
    settled(await state(p), -42)
    await key(p, 'r')
    assert.deepEqual((await state(p)).foot, { x: -42, z: 0, h: 0, yaw: 0 })
    log(done.view, 'keyboard at 6 mm, at 7 mm and after cancel')
  }

  async function shadows(p) {
    await click(p, 'reset')
    const view = (await state(p)).view
    const result = await p.evaluate(() => {
      const c = document.querySelector('#board')
      const click = id => document.getElementById(id).click()
      const range = h => {
        document.querySelector('#lift').value = h
        document.querySelector('#lift').dispatchEvent(new Event('input'))
      }
      const image = () => c.toDataURL('image/png')
      const full = image()
      click('contact')
      const contactOff = image()
      click('cast')
      const bothOff = image()
      click('contact')
      const castOff = image()
      click('cast')
      const repeat = image()
      click('trial')
      window.advanceTime(210)
      const lifted = image()
      click('contact')
      const highOff = image()
      click('cast')
      const noShadow = image()
      range(0)
      const down = image()
      return {
        visible: full.length > 8000, seated: new Set([full, contactOff, bothOff, castOff]).size,
        stable: repeat === full, gone: lifted === highOff, cast: lifted !== noShadow,
        altitude: down !== noShadow,
      }
    })
    assert.deepEqual(result, {
      visible: true, seated: 4, stable: true, gone: true, cast: true, altitude: view === '3d',
    })
    log(view, 'independent contact and cast image checks')
  }

  async function touch(view) {
    const p = await start('en/' + view, {
      viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2,
      isMobile: engine !== 'firefox',
    })
    const tap = async xy => p.touchscreen.tap(...await anchor(p, xy))
    const original = await state(p)
    await tap(original.handle)
    // Chromium 145 reports a count of zero for the compatibility click.
    await p.locator('#stage').evaluate(el => el.dispatchEvent(new PointerEvent('click', {
      pointerType: 'touch', pointerId: 9, detail: 0, bubbles: true,
    })))
    const held = await state(p)
    assert.equal(held.selected, true)
    assert.equal(held.owner, null)
    measure(held)
    await tap(held.target.point)
    settled(await state(p), 42)
    await tap((await state(p)).handle)
    assert.ok((await state(p)).selected)
    await tap((await state(p)).handle)
    settled(await state(p), 42)
    await tap((await state(p)).target.point)
    settled(await state(p), 42)

    await p.locator('summary').click()
    // A tall phone keeps the scene in view while settings are in reach.
    // This also guards against the sticky drawing hiding the next input.
    const cast = p.locator('#cast')
    await cast.click()
    const scene = await p.locator('#stage').boundingBox()
    const shadow = await cast.boundingBox()
    assert.ok(scene.y >= 0 && scene.y + scene.height < shadow.y &&
      shadow.y + shadow.height <= 844)
    await cast.click()
    await select(p, 'method', 'drag')
    await p.evaluate(() => window.scrollTo(0, 0))
    await pause(p)
    await tap((await state(p)).handle)
    await tap((await state(p)).target.point)
    settled(await state(p), 42)
    if (chrome) {
      // Two physical touch ids, with only the first one owning the spool.
      const cdp = await p.context().newCDPSession(p)
      const contact = async (id, at) => {
        const [x, y] = await anchor(p, at)
        return { id, x, y, radiusX: 6, radiusY: 6 }
      }
      const send = (type, touchPoints) =>
        cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
      const first = await contact(1, (await state(p)).handle)
      const other = await contact(2, { u: 20, v: 25 })
      await send('touchStart', [first])
      const owner = (await state(p)).owner
      assert.ok(owner !== null)
      await send('touchStart', [first, other])
      assert.equal((await state(p)).owner, owner)
      const half = await contact(1, { u: original.board[0] / 2, v: original.handle.v })
      await send('touchMove', [half, other])
      await pause(p)
      // A browser can take this pinch for zoom and cancel both pointers.
      // In either case the second id cannot place or inherit the spool.
      const pinch = await state(p)
      if (pinch.owner === null) settled(pinch, 42)
      else assert.equal(pinch.owner, owner)
      await send('touchCancel', [])
      settled(await state(p), 42)
      await send('touchStart', [first])
      const next = (await state(p)).owner
      await send('touchMove', [half])
      await pause(p)
      const moving = await state(p)
      assert.equal(moving.state, 'drag')
      assert.equal(moving.owner, next)
      const over = await contact(1, moving.hold.aim)
      await send('touchMove', [over])
      await pause(p)
      assert.ok((await state(p)).hold.fits)
      await send('touchEnd', [])
      await pause(p)
      const placed = await state(p)
      settled(placed, -42, 0, 1.8)
      await send('touchStart', [await contact(3, placed.handle)])
      await send('touchMove', [await contact(3, { u: original.board[0] / 2, v: original.handle.v })])
      await send('touchCancel', [])
      settled(await state(p), placed.foot.x, placed.foot.z)
      await cdp.detach()
    }
    await select(p, 'method', 'tap')
    await p.evaluate(() => window.scrollTo(0, 0))
    await pause(p)
    const before = await state(p)
    await point(p, before.handle)
    await p.mouse.down()
    await point(p, before.target.point)
    await p.mouse.up()
    settled(await state(p), before.foot.x, before.foot.z)
    await tap(before.handle)
    assert.ok((await state(p)).selected)
    await tap(before.target.point)
    settled(await state(p), before.target.x)
    await p.close()
    log(view, 'phone at 2× pixel density, two taps and single-method input', chrome ? 'plus touch drag, second finger and cancel' : '')
  }

  async function landing() {
    const p = await start('en/2d', { reducedMotion: 'no-preference' })
    const tests = await p.evaluate(() => {
      const $ = id => document.getElementById(id)
      const key = key => $('stage').dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
      const step = ms => {
        window.advanceTime(ms)
        return JSON.parse(render_game_to_text())
      }
      const note = []
      for (const rule of ['hover', 'seat', 'reserve', 'distance']) {
        $('reset').click()
        $('approach').value = rule
        $('approach').dispatchEvent(new Event('change'))
        key(' ')
        const half = step(87.5)
        const high = step(87.5)
        key('ArrowRight')
        const entered = step(0), after = step(50), paused = step(50)
        key('ArrowUp')
        key('ArrowUp')
        key('ArrowUp')
        const fine = step(0)
        key('ArrowLeft')
        const moved = step(100)
        key('ArrowRight')
        step(100)
        key(' ')
        const done = step(0)
        note.push({ rule, h: [half, high, entered, after, paused, fine, moved].map(s => s.pose.h),
          gap: Math.max(...[half, high, entered, after, paused, fine, moved].map(s => s.pose.gap)),
          live: !!paused.hold, heldX: paused.foot.x, result: done.result.id })
      }
      return note
    })
    const choices = {
      hover: [6, 12, 12, 12, 12, 12, 12],
      seat: [6, 12, 12, 6, 0, 0, 12],
      reserve: [6, 12, 12, 7.5, 3, 3, 12],
      distance: [6, 12, 3, 3, 3, 7.5, 12],
    }
    for (const test of tests) {
      test.h.forEach((h, i) => close(h, choices[test.rule][i]))
      close(test.gap, 0)
      assert.equal(test.live, true)
      assert.equal(test.heldX, -42)
      assert.equal(test.result, 'placed')
    }
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await pause(p)
    await click(p, 'trial')
    await advance(p)
    const reduced = await state(p)
    assert.equal(reduced.reduced, true)
    assert.equal(reduced.hold.progress, 1)
    await p.close()
    log('four approaches at entry, 50 ms, 100 ms, correction and withdrawal')
  }

  async function links() {
    const p = await start('ko/2d', {}, () => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async url => {
          if (window.deny) throw new Error('Clipboard unavailable')
          window.shared = url
        } },
      })
    })
    assert.equal(await tag(p), 'ko')
    await click(p, 'trial')
    await click(p, 'center')
    await range(p, 'lift', 17)
    await range(p, 'angle', -45)
    await click(p, 'cast')
    await p.locator('summary').click()
    await select(p, 'approach', 'distance')
    await click(p, 'share')
    const shared = await p.evaluate(() => window.shared)
    const h = await hash(p)
    assert.ok(h.startsWith('#ko/2d/center/17/-45/101/distance/'))
    assert.ok(shared.endsWith(h))
    assert.equal((new URL(shared)).protocol, file ? 'https:' : new URL(entry).protocol)
    assert.equal(await p.locator('#notice').textContent(), text.ko.copied)
    await click(p, 'dismiss')
    const before = await state(p)
    const second = await start(new URL(shared).hash.slice(1), { viewport: { width: 390, height: 844 } })
    const after = await state(second)
    assert.deepEqual(after.options, before.options)
    assert.equal(after.selected, true)
    for (const k of ['x', 'z', 'h', 'yaw']) close(after.pose[k], before.pose[k])
    measure(after)
    assert.equal(await hash(second), h)
    await second.close()
    await p.evaluate(() => { window.deny = true })
    await click(p, 'share')
    assert.equal(await p.locator('#url').inputValue(), shared)
    assert.ok(await p.locator('#url').isVisible())
    await key(p, 'Escape')
    assert.ok(await p.locator('#sharing').isHidden())
    assert.ok((await state(p)).selected)
    await click(p, 'trial')
    // Dismissing the clipboard fallback by tapping the spool used to move
    // the canvas between down and up, converting a tap into a long drag.
    for (const [width, height] of [[1366, 800], [320, 568]]) {
      await p.setViewportSize({ width, height })
      await p.evaluate(() => window.scrollTo(0, 0))
      await pause(p)
      const base = await p.locator('#stage').boundingBox()
      await click(p, 'share')
      await p.locator('#url').waitFor({ state: 'visible' })
      assert.deepEqual(await p.locator('#stage').boundingBox(), base)
      await point(p, (await state(p)).handle)
      await p.mouse.down()
      assert.deepEqual(await p.locator('#stage').boundingBox(), base)
      await p.mouse.up()
      assert.ok((await state(p)).selected)
      await click(p, 'trial')
    }
    await p.setViewportSize({ width: 1366, height: 800 })
    await pause(p)
    await p.goto(entry + '#fr/2d/center/turn')
    await p.waitForFunction(() => document.documentElement.lang === 'fr')
    const example = await state(p)
    assert.equal(example.options.angle, 90)
    assert.equal(example.pose.h, 12)
    assert.ok(example.pose.gap > 8 * pixel(example))
    await p.locator('#stage').focus()
    await key(p, 'ArrowRight')
    await key(p, 'Shift+ArrowRight')
    await click(p, 'share')
    const carried = await start((await hash(p)).slice(1))
    const ready = await state(carried)
    assert.equal(ready.hold.kind, 'keys')
    close(ready.hold.distance, 1)
    await carried.locator('#stage').focus()
    await key(carried, 'Space')
    settled(await state(carried), 43)
    await carried.close()
    await p.goto(entry + '#de/2d/center/999/xxx/abc/invalid/invalid/-54,25,90/a,b,c')
    await p.waitForFunction(() => document.documentElement.lang === 'de')
    const invalid = await state(p)
    settled(invalid, -42)
    assert.equal(invalid.options.lift, 12)
    assert.equal(invalid.options.angle, 25)
    assert.equal(invalid.options.approach, 'reserve')
    await click(p, 'help')
    assert.ok(await p.locator('#instructions').isVisible())
    assert.equal(await p.locator('#guide').textContent(), text.de.help)
    await key(p, 'Escape')
    assert.ok(!await p.locator('#instructions').isVisible())
    await p.locator('#stage').evaluate(el => el.click())
    assert.ok((await state(p)).selected)
    await p.locator('#stage').evaluate(el => el.click())
    settled(await state(p), 42)
    await p.close()
    log('rescaled shared hold, copy fallback, malformed links and dialog')
  }

  async function fallback() {
    const p = await start('ja/3d', {}, () => {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === 'webgl2' ? null : original.call(this, type, ...args)
      }
    })
    const initial = await state(p)
    assert.equal(initial.fallback, true)
    assert.equal(initial.view, '2d')
    assert.equal(await p.locator('#offline').textContent(), text.ja.offline)
    assert.equal(await p.locator('#volume').isDisabled(), true)
    await p.mouse.click(...await anchor(p, initial.handle))
    await p.mouse.click(...await anchor(p, initial.target.point))
    settled(await state(p), 42)
    await p.close()
    if (chrome) {
      const live = await start('en/3d')
      const s = await state(live)
      assert.equal(s.view, '3d')
      await point(live, s.handle)
      await live.mouse.down()
      await point(live, project(s, 0, 26, 6))
      const loss = await live.evaluate(() => {
        const ext = document.querySelector('#board').getContext('webgl2').getExtension('WEBGL_lose_context')
        if (!ext) return false
        window.restart = () => ext.restoreContext()
        ext.loseContext()
        return true
      })
      if (loss) {
        await live.waitForFunction(() => document.body.dataset.view === '2d')
        await live.mouse.up()
        settled(await state(live), -42)
        await live.evaluate(() => window.restart())
        await live.waitForFunction(() => !document.querySelector('#volume').disabled)
        await click(live, 'volume')
        assert.equal((await state(live)).view, '3d')
        await click(live, 'trial')
        measure(await state(live))
      }
      await live.close()
    }
    log('WebGL unavailable', chrome ? 'and context loss' : '')
  }

  async function layouts() {
    const p = await start('en/2d')
    const problems = []
    let count = 0
    const widths = wide ? [280, 300, 320, 359, 390, 420, 481, 520, 541, 621, 710, 814, 940, 998,
      1024, 1110, 1190, 1280, 1366, 1440, 1690, 1920] : [320, 390, 800, 1024, 1366]
    const sizes = widths.map(w => [w, w < 360 ? 568 : w < 800 ? 844 : 760])
    sizes.push([844, 390])
    if (wide) sizes.push([568, 320], [667, 375], [915, 412])
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height })
      await pause(p)
      const findings = await p.evaluate(({ tags, translations }) => {
        const samples = []
        const $ = id => document.getElementById(id)
        const find = sel => [...document.querySelectorAll(sel)]
        const doc = document.documentElement
        const name = e => e.id || e.dataset.t || e.className || e.nodeName
        const visible = e => e.getBoundingClientRect().width > 0
        const measure = (tag, zoom, held) => {
          const fault = (...msg) => samples.push([tag, zoom, held, ...msg])
          if (doc.lang !== tag || doc.scrollWidth > doc.clientWidth + 1)
            fault('document', doc.lang, doc.clientWidth, doc.scrollWidth)
          for (const item of find('[data-t]')) {
            if (item.textContent !== translations[tag][item.dataset.t]) fault('word', name(item))
          }
          for (const item of find('button,select,input,summary,h1,h2,h3,dt,dd,legend,p:not(.sr),span:not(.sr),.frame,.desk,.controls,.caption,.views,header,details,.tick,label,.pick')) {
            if (item.closest('dialog:not([open])') || !item.getClientRects().length) continue
            const r = item.getBoundingClientRect()
            if (!r.width || !r.height) continue
            if (r.left < -1 || r.right > doc.clientWidth + 1 ||
                (item.clientWidth > 0 && item.scrollWidth > item.clientWidth + 2) ||
                (item.clientHeight > 0 && item.scrollHeight > item.clientHeight + 2 && item.tagName !== 'INPUT'))
              fault('overflow', name(item), item.clientWidth, item.scrollWidth, item.clientHeight, item.scrollHeight)
            if (/^(INPUT|SELECT|BUTTON|SUMMARY)$/.test(item.tagName)) {
              if (r.height < 42 || r.width < 42) fault('small control', name(item), r.width, r.height)
              if (!(item.textContent.trim() || item.getAttribute('aria-label') || item.labels?.length))
                fault('missing name', name(item))
            }
          }
          const collision = sel => {
            const items = find(sel).filter(visible)
            items.forEach((el, i) => {
              const a = el.getBoundingClientRect()
              for (const peer of items.slice(i + 1)) {
                const b = peer.getBoundingClientRect()
                if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
                    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1)
                  fault('collision', name(el), name(peer))
              }
            })
          }
          collision('main button,main input,main summary,main select')
          collision('header > *, .game, .controls, footer')
          collision('#question,.tracking,#trial,.adjust,.shadows,#extra')
          collision('#hand,#hint,.caption dl > div,.frame,.slider')
          if (/\{\w+\}|undefined|NaN/.test(document.body.innerText)) fault('placeholder')
          if ($('name').textContent !== translations[tag].name ||
            $('hand').textContent !== translations[tag][held ? 'held' : 'rest']) fault('state translation')
        }
        $('extra').open = true
        for (const tag of tags) {
          $('lang').value = tag
          $('lang').dispatchEvent(new Event('change'))
          $('reset').click()
          for (const held of [false, true]) {
            if (held) $('trial').click()
            for (const zoom of ['100%', '200%']) {
              doc.style.fontSize = zoom
              measure(tag, zoom, held)
            }
            doc.style.fontSize = ''
          }
        }
        $('reset').click()
        return samples
      }, { tags, translations: text })
      count += 4 * tags.length
      if (findings.length) problems.push([width, height, findings.length, findings.slice(0, 8)])
    }
    if (problems.length) console.warn('Layout failures', JSON.stringify(problems.slice(0, 9)))
    assert.equal(problems.length, 0, 'Layout check')
    if (chrome) {
      await p.emulateMedia({ forcedColors: 'active' })
      await pause(p)
      assert.ok(await p.locator('#contact').isVisible())
      await click(p, 'contact')
      assert.equal((await state(p)).options.contact, false)
      await click(p, 'trial')
      await click(p, 'center')
      assert.ok((await state(p)).pose.gap > 1)
      assert.equal(await p.locator('#center').getAttribute('aria-pressed'), 'true')
    }
    await p.close()
    log(count, 'localized layouts with open controls, idle and selected at 100% and 200%')
  }

  async function delivery(p) {
    await click(p, 'reset')
    await range(p, 'angle', 0)
    const s = await state(p)
    await point(p, s.handle)
    await p.mouse.down()
    const id = (await state(p)).owner
    await p.evaluate(id => {
      document.getElementById('stage').dispatchEvent(new PointerEvent('pointercancel', { pointerId: id + 1 }))
    }, id)
    assert.equal((await state(p)).owner, id)
    // The only destination sample arrives on release.
    const to = await anchor(p, project(s, 42, 26, 6))
    await p.evaluate(([pointerId, clientX, clientY]) => {
      const input = { pointerId, pointerType: 'mouse', isPrimary: true, clientX, clientY }
      document.getElementById('stage').dispatchEvent(new PointerEvent('pointerup', input))
    }, [id, ...to])
    await p.mouse.up()
    const arrived = await state(p)
    settled(arrived, 42, 0, .75)
    await point(p, arrived.handle)
    await p.mouse.down()
    const from = await anchor(p, arrived.handle)
    await p.evaluate(([x, y]) => {
      const id = JSON.parse(window.render_game_to_text()).owner
      const sample = dx => new PointerEvent('pointermove', {
        pointerId: id, pointerType: 'mouse', isPrimary: true, clientX: x + dx, clientY: y,
      })
      const back = sample(2)
      Object.defineProperty(back, 'getCoalescedEvents', { value: () => [sample(11), sample(2)] })
      document.getElementById('stage').dispatchEvent(back)
    }, from)
    assert.equal((await state(p)).state, 'drag')
    await p.mouse.up()
    await p.mouse.click(...await anchor(p, arrived.target.point))
    settled(await state(p), arrived.foot.x, arrived.foot.z)
    await point(p, arrived.handle)
    await p.mouse.down()
    await point(p, project(s, 0, 26, 6))
    await p.setViewportSize({ width: 1072, height: 740 })
    await pause(p)
    await p.mouse.up()
    settled(await state(p), arrived.foot.x, arrived.foot.z)
    await click(p, 'trial')
    const held = await state(p)
    await p.setViewportSize({ width: 1366, height: 800 })
    await pause(p)
    const resized = await state(p)
    measure(resized)
    for (const k of ['x', 'z', 'h', 'yaw']) close(held.pose[k], resized.pose[k])
    await click(p, 'trial')
    log(s.view, 'single release sample, coalesced excursion, foreign cancellation and resize')
  }

  async function cameras(p) {
    await click(p, 'reset')
    await click(p, 'trial')
    await click(p, 'center')
    const start = await state(p)
    await click(p, 'flat')
    const overhead = await state(p)
    assert.equal(overhead.view, '2d')
    close(overhead.pose.h, 12)
    close(overhead.pose.yaw, Math.PI / 2)
    measure(overhead)
    assert.ok(Math.abs(overhead.pose.gap - start.pose.gap) > 1)
    await click(p, 'volume')
    const repeated = await state(p)
    close(repeated.pose.gap, start.pose.gap)
    await click(p, 'reset')
    const home = await state(p)
    await point(p, home.handle)
    await p.mouse.down()
    await point(p, project(home, 0, 26, 6))
    await p.locator('#flat').evaluate(el => el.click())
    await p.mouse.up()
    const restored = await state(p)
    settled(restored, -42)
    await p.mouse.click(...await anchor(p, restored.handle))
    assert.equal((await state(p)).selected, true)
    await click(p, 'volume')
    settled(await state(p), -42)
    await p.mouse.click(...await anchor(p, home.target.point))
    settled(await state(p), -42)
    log('fresh picks for a prepared example, cancellation on both kinds of live input')
  }

  try {
    if (args.includes('--layout-only')) {
      await layouts()
      assert.deepEqual([...new Set(issues)], [])
      return
    }
    const p = await start('en/2d')
    for (const view of chrome ? ['2d', '3d'] : ['2d']) {
      await compare(p, view)
      await drag(p)
      await delivery(p)
      await keyboard(p)
      await shadows(p)
      await touch(view)
    }
    if (chrome) await cameras(p)
    await p.close()
    await landing()
    await links()
    await fallback()
    await layouts()
    assert.deepEqual([...new Set(issues)], [])
    log(browser.version(), 'all checks passed')
  } finally {
    await browser.close()
  }
}
for (const engine of engines) await run(engine)
