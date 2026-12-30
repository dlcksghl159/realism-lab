/** Exercise public entry points, real focus, pointer capture, undo and local recovery. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
import { jobs } from '../web/line/jobs.mjs'
import { lanes, decode, transfer } from '../web/line/yard.mjs'
import { minima } from '../web/line/dispatch.mjs'
import { distanceField } from '../web/line/solve.mjs'
const root = new URL('line/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const device = process.argv.includes('--device')
const webgl = engine === 'chromium' && !process.argv.includes('--map')
const args = device
  ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
  : { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }
const b = await openBrowser(args)
const errors = []
const trackers = async (p) => {
  const load = async (query = '') => {
    await p.goto(new URL(query, root).href)
    await p.waitForFunction(() => window.render_game_to_text)
    await p.evaluate(() => document.fonts.ready)
    await step(0)
  }
  p.on('pageerror', (e) => errors.push(e.stack ?? e.message))
  p.setDefaultTimeout(11000)
  const read = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
  const click = (selector) => p.locator(selector).click()
  const act = (name) => click(`[data-act="${name}"]:visible`)
  const hit = (k) => p.keyboard.press(k)
  const option = (k, v) => click(`[data-opt="${k}"][data-value="${v}"]`)
  const step = (ms) => p.evaluate((n) => advanceTime(n), ms)
  const wait = (key, value, timeout = 9000) =>
    p.waitForFunction(([k, v]) => JSON.parse(window.render_game_to_text())[k] === v, [key, value], {
      timeout,
    })
  const keyMenu = async () => {
    await act('settings')
    await wait('dialog', 'settings')
  }
  const set = async (key, value) => {
    await keyMenu()
    await option(key, value)
    await hit('Escape')
    await wait('dialog', '')
  }
  const center = async (i) => {
    const [x, y, r, b] = (await read()).tracks[i].box
    return [(x + r) / 2, (y + b) / 2]
  }
  const inspect = () =>
    p.evaluate(() => document.activeElement.dataset.act || document.activeElement.dataset.lane)
  return { p, read, click, act, hit, option, step, wait, keyMenu, set, load, center, inspect }
}
const open = async (options = {}, init = null, url = '') => {
  const c = await b.newContext({ viewport: { width: 1224, height: 759 }, ...options })
  if (init) await c.addInitScript(init)
  const t = await trackers(await c.newPage())
  await t.load(url)
  return { ...t, c }
}
const saveCell = async (p, damage = '') =>
  p.evaluate(
    (damage) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('realism-lab-orchard', 1)
        req.onerror = () => reject(req.error)
        req.onsuccess = () => {
          const db = req.result
          const tx = db.transaction('slots', damage ? 'readwrite' : 'readonly')
          const store = tx.objectStore('slots')
          let found
          const get = store.get('campaign')
          get.onsuccess = () => {
            found = get.result
            if (damage === 'head')
              store.put(JSON.stringify({ ...JSON.parse(found), head: '{' }), 'campaign')
            if (damage === 'both') store.put('broken', 'campaign')
          }
          tx.oncomplete = () => {
            db.close()
            resolve(found)
          }
          tx.onabort = () => reject(tx.error)
        }
      }),
    damage,
  )
const saved = async (p, generation) => {
  for (let n = 0; n < 45; n++) {
    const data = await saveCell(p)
    if (data && JSON.parse(data).generation === generation) return JSON.parse(data)
    await p.waitForTimeout(40)
  }
  throw Error('Missing save ' + generation)
}
try {
  const { p, read, act, hit, option, step, wait, keyMenu, load, center, inspect, c } = await open()
  assert.equal((await read()).page, 'home')
  await act('help')
  await wait('dialog', 'help')
  await hit('Escape')
  await keyMenu()
  await option('view', 'map')
  await option('sound', 'off')
  await hit('Escape')
  await act('play')
  await wait('page', 'yard')
  assert.deepEqual((await read()).rows, ['m', 'a', 'l'])
  assert.equal(await inspect(), '1')
  const m = p.mouse
  const [x, y] = await center(1)
  await m.move(x, y)
  await m.down()
  assert.equal((await read()).from, null)
  await m.move(x + 22, y)
  await m.move(x, y)
  await m.up()
  assert.equal((await read()).from, null, 'drag then return')
  await m.down()
  await hit('h')
  await m.up()
  assert.equal((await read()).from, null, 'stale pointer')
  await hit('h')
  assert.equal((await read()).hint, 2)
  await hit('Escape')
  await m.down()
  await p.setViewportSize({ width: 1042, height: 651 })
  await p.waitForFunction(() => innerWidth === 1042)
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
  await m.up()
  assert.equal((await read()).from, null, 'resize while held')
  await m.click(...(await center(1)))
  assert.equal((await read()).from, 'B')
  await m.click(...(await center(0)))
  assert.equal((await read()).turns, 1)
  await step(1172)
  await act('settings')
  assert.equal((await read()).moving.paused, true)
  const hold = (await read()).moving.progress
  await step(24000)
  await hit('a')
  await hit('Escape')
  assert.equal((await read()).moving.progress, hold)
  await hit('z')
  assert.equal((await read()).turns, 0)
  assert.equal((await read()).moving, null)
  await hit('y')
  assert.equal((await read()).won, true)
  assert.equal(await inspect(), 'next')
  await hit('r')
  assert.deepEqual((await read()).rows, ['m', 'a', 'l'])
  await hit('z')
  assert.equal((await read()).won, true)
  for (const t of [0.011, 0.51, 0.989]) {
    await hit('z')
    await hit('b')
    await hit('a')
    const a = await read()
    await step(t * a.moving.duration * 1000)
    const turn = await read()
    assert.ok(Math.abs(turn.moving.progress - t) < 0.001)
    await hit('z')
    await step(13000)
    assert.deepEqual((await read()).rows, ['m', 'a', 'l'])
    await hit('2')
    assert.equal((await read()).canRedo, true)
    await hit('y')
    assert.equal((await read()).won, true)
  }
  await act('next')
  assert.equal((await read()).job, 2)
  await hit('2')
  await hit('a')
  assert.equal((await read()).selection, 'pl')
  await hit('c')
  await act('pause')
  await step(9100)
  assert.equal((await read()).won, false)
  await act('skip')
  assert.equal((await read()).won, true)
  await act('jobs')
  await p.locator('[data-job="5"]').click()
  await hit('a')
  await hit('c')
  assert.match((await read()).notice, /full/i)
  assert.equal((await read()).turns, 0)
  await hit('a')
  await hit('h')
  await hit('h')
  assert.match((await read()).prompt.title, /shortest/)
  await hit('Escape')
  assert.equal((await read()).hint, 0)
  // A job switch is visible before its queued transaction can commit.
  // Interruptions before acknowledgement are covered in line-saving.mjs.
  assert.equal((await read()).job, 6)
  await wait('saving', false)
  assert.equal((await read()).lastSaved, 6)
  assert.equal(JSON.parse(JSON.parse(await saveCell(p)).head).active, 5)
  await load('?map')
  assert.equal((await read()).job, 6)
  assert.equal((await read()).options.sound, 'off')
  assert.equal((await read()).completed, 2)
  assert.equal(
    await p.evaluate(() =>
      performance
        .getEntriesByType('resource')
        .some((r) => r.name.includes('/gear/') || r.name.includes('/miniature.js')),
    ),
    false,
  )
  await c.close()
  // Actual UI taps on mobile, changing destination order, and replaying saved scores.
  const phone = await open(
    { viewport: { width: 360, height: 712 }, hasTouch: true, reducedMotion: 'reduce' },
    null,
    '?map',
  )
  assert.equal((await phone.read()).options.speed, 'instant')
  assert.equal((await phone.read()).options.pan, 'fixed')
  let moves = 0
  for (const [i, job] of jobs.entries()) {
    if (i) await phone.p.tap('#next')
    let rows = job.start
    const route = distanceField(job).route(rows)
    assert.equal(route.length, minima[i])
    for (const [turn, a] of route.entries()) {
      const { from, to, n } = decode(a)
      if (n === 2) await phone.p.tap('[data-act=two]')
      const tapTrack = async (j) => phone.p.touchscreen.tap(...(await phone.center(j)))
      await tapTrack(from)
      const pick = await phone.read()
      assert.equal(pick.from, lanes[from])
      assert.equal(pick.selection, rows[from].slice(0, n))
      await tapTrack(to)
      const result = await phone.read()
      rows = transfer(rows, a)
      assert.deepEqual(result.rows, rows)
      assert.equal(result.turns, turn + 1)
      assert.equal(result.won, turn === route.length - 1)
      moves++
    }
    assert.equal((await phone.read()).best, minima[i])
  }
  assert.equal(moves, 61)
  await phone.act('next')
  assert.equal((await phone.read()).dialog, 'jobs')
  await phone.load('?map')
  assert.equal((await phone.read()).completed, 12)
  assert.equal((await phone.read()).won, true)
  assert.equal((await phone.read()).best, 12)
  await phone.c.close()

  const profile = await open({}, null, '?map')
  await profile.hit('b')
  await profile.hit('c')
  await saved(profile.p, 1)
  await profile.hit('z')
  await saved(profile.p, 2)
  const userSave = await saveCell(profile.p)
  const prefs = await profile.p.evaluate(() => localStorage.getItem('orchard-options-v1'))
  await profile.load('?practice&job=2&map')
  assert.equal((await profile.read()).issue, 'practice')
  assert.equal((await profile.read()).options.coach, 'off')
  assert.equal((await profile.read()).completed, 0)
  await profile.set('speed', 'instant')
  await profile.hit('2')
  await profile.hit('a')
  await profile.hit('c')
  assert.equal((await profile.read()).won, true)
  assert.equal(await saveCell(profile.p), userSave)
  assert.equal(await profile.p.evaluate(() => localStorage.getItem('orchard-options-v1')), prefs)
  await profile.load('?map')
  assert.equal((await profile.read()).canRedo, true)
  const rival = await trackers(await profile.c.newPage())
  await rival.load('?map')
  await rival.hit('y')
  await saved(rival.p, 3)
  await profile.hit('b')
  await profile.hit('a')
  await profile.wait('issue', 'conflict')
  await profile.act('save')
  await profile.wait('dialog', 'save')
  await profile.hit('Escape')
  await profile.load('?map')
  assert.deepEqual((await profile.read()).rows, ['m', '', 'al'])
  await saveCell(profile.p, 'head')
  await profile.load('?map')
  assert.equal((await profile.read()).issue, 'recovered')
  assert.equal((await profile.read()).canRedo, true)
  await profile.hit('b')
  await profile.hit('a')
  assert.equal(JSON.parse(await saveCell(profile.p)).head, '{')
  await profile.act('save')
  await profile.act('replace')
  await profile.wait('issue', '')
  await saved(profile.p, 4)
  await profile.load('?map')
  assert.equal((await profile.read()).won, true)
  await saveCell(profile.p, 'both')
  await profile.load('?map')
  assert.equal((await profile.read()).issue, 'unreadable')
  await profile.hit('b')
  await profile.hit('c')
  assert.equal(await saveCell(profile.p), 'broken')
  await profile.c.close()

  const blocked = await open(
    { viewport: { width: 320, height: 560 } },
    () => {
      for (const key of ['indexedDB', 'localStorage'])
        Object.defineProperty(window, key, {
          get() {
            throw new DOMException('No persistence', 'SecurityError')
          },
        })
    },
    '?map',
  )
  assert.equal((await blocked.read()).issue, 'storage')
  await blocked.act('save')
  await blocked.hit('Escape')
  assert.equal((await blocked.read()).dialog, '')
  await blocked.hit('b')
  await blocked.hit('a')
  await blocked.act('skip')
  assert.equal((await blocked.read()).won, true)
  await blocked.act('undo')
  assert.equal((await blocked.read()).turns, 0)
  await blocked.c.close()

  const pad = await open(
    {},
    () => {
      const held = new Set([0])
      window.control = (i, down) => (down ? held.add(i) : held.delete(i))
      Object.defineProperty(navigator, 'getGamepads', {
        value: () => [
          {
            axes: [0, 0],
            mapping: 'standard',
            connected: true,
            index: 0,
            buttons: Array.from({ length: 17 }, (_, i) => ({
              pressed: held.has(i),
              value: Number(held.has(i)),
            })),
          },
        ],
      })
    },
    '?map',
  )
  await pad.p.bringToFront()
  const sample = (i, down) =>
    pad.p.evaluate(
      ([b, v]) => {
        window.control(b, v)
        return new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(null))),
        )
      },
      [i, down],
    )
  const press = async (k) => {
    await sample(k, true)
    await sample(k, false)
  }
  await sample(0, true)
  assert.equal((await pad.read()).from, null)
  await sample(0, false)
  await press(0)
  assert.equal((await pad.read()).from, 'B')
  await press(12)
  assert.equal(await pad.inspect(), '0')
  await press(0)
  assert.equal((await pad.read()).turns, 1)
  await press(4)
  assert.equal((await pad.read()).turns, 0)
  await press(1)
  assert.equal((await pad.read()).dialog, 'settings')
  await press(1)
  assert.equal((await pad.read()).dialog, '')
  await pad.c.close()

  const fail = await open()
  await fail.p.route('**/miniature.js', (r) => r.abort())
  await fail.load('?3d')
  await fail.wait('loading', false)
  assert.equal((await fail.read()).view, 'map')
  assert.match((await fail.read()).notice, /map/i)
  await fail.hit('b')
  await fail.act('tour')
  await fail.wait('dialog', 'gpu')
  assert.equal((await fail.read()).page, 'yard')
  await fail.act('play-map')
  assert.equal((await fail.read()).from, 'B')
  await fail.c.close()
  if (webgl) {
    const model = await open(
      { viewport: { width: 630, height: 553 }, hasTouch: true },
      null,
      '?3d&job=2',
    )
    await model.wait('view', 'model', 45000)
    assert.equal((await model.read()).tier, 'light')
    await model.hit('2')
    await model.hit('a')
    await model.act('map')
    assert.equal((await model.read()).selection, 'pl')
    await model.p.touchscreen.tap(...(await model.center(2)))
    await model.step(1904)
    const t = (await model.read()).moving.progress
    await model.act('model')
    await model.wait('view', 'model', 16000)
    assert.equal((await model.read()).moving.progress, t)
    await model.p.evaluate(() => {
      const gl = document.querySelector('#screen canvas').getContext('webgl2')
      gl.getExtension('WEBGL_lose_context').loseContext()
    })
    await model.wait('view', 'map')
    assert.equal((await model.read()).moving.progress, t)
    await model.step(16000)
    assert.equal((await model.read()).won, true)
    await model.c.close()
    if (device) {
      const tour = await open({ viewport: { width: 1234, height: 699 } }, null, '?tour=bridge')
      await tour.p.waitForSelector('#gallery canvas:visible', { timeout: 30000 })
      await tour.act('run')
      await tour.hit('v')
      assert.equal(await tour.p.locator('.ride-panel:visible').count(), 0)
      await tour.hit('Escape')
      assert.equal(await tour.p.locator('.ride-panel:visible').count(), 1)
      const names = []
      for (let i = 0; i < 8; i++) {
        const before = (await tour.read()).ride
        names.push(before.name)
        await tour.act('compare')
        const after = (await tour.read()).ride
        assert.equal(after.seconds, before.seconds)
        assert.equal(after.rolling, false)
        assert.equal(after.layer, !before.layer)
        await tour.act('forward')
      }
      assert.equal(new Set(names).size, 8)
      await tour.act('leave')
      assert.equal((await tour.read()).page, 'home')
      await tour.c.close()
      const partial = await open()
      await partial.p.route('**/gear/engine.bin', (r) => r.abort())
      await partial.load('?3d')
      await partial.wait('loading', false, 24000)
      assert.equal((await partial.read()).view, 'map')
      assert.match((await partial.read()).notice, /map/i)
      await partial.c.close()
    }
  }
  assert.deepEqual(errors, [])
  console.log(
    engine,
    'Orchard Line:',
    moves,
    'mobile moves, 12 jobs, interrupted motion, gamepad, failed load, recovery, conflicting tabs',
    webgl ? 'and WebGL context loss' : '',
    device ? 'plus eight views and interrupted assets' : '',
  )
} finally {
  await b.close()
}
