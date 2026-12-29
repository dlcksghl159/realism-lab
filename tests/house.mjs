/** Exercise the shipped puzzle, DOM controls, replay and optional renderer. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
import { days, paths } from '../web/tea/orders.mjs'
const root = new URL('tea/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const hardware = process.argv.includes('--device') || process.env.LAB_GPU === '1'
const gpu = engine === 'chromium' && !process.argv.includes('--still')
const browser = await openBrowser(
  hardware
    ? {
        channel: 'chromium',
        args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--mute-audio'],
      }
    : { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] },
)
const { deepEqual: eq, notDeepEqual: neq, ok } = assert
const errors = []
async function tab(init, extra = {}) {
  const p = await browser.newPage({ viewport: { width: 1080, height: 710 }, ...extra })
  p.on('pageerror', (e) => errors.push(String(e.stack || e)))
  p.on('console', (m) => {
    if (m.type() === 'error' && /shader/i.test(m.text())) errors.push(m.text().slice(-300))
  })
  p.setDefaultTimeout(17000)
  if (init) await p.addInitScript(init)
  const step = (ms) => p.evaluate((ms) => advanceTime(ms), ms)
  const read = () => p.evaluate(() => JSON.parse(render_game_to_text()))
  const wait = (key, value) =>
    p.waitForFunction(([k, v]) => JSON.parse(render_game_to_text())[k] === v, [key, value])
  async function go(query = '', status = 'still') {
    await p.goto(new URL(query, root).href)
    await p.waitForFunction(() => window.render_game_to_text)
    await step(0)
    await wait('status', status)
    await p.evaluate(() => document.fonts.ready)
  }
  const hit = (k) => p.keyboard.press(k)
  const press = (q) => p.locator(q).click()
  const act = (k) => press('[data-action="' + k + '"]:visible')
  const pick = (n) => press('[data-pick="' + n + '"]')
  const focus = () =>
    p.evaluate(() => document.activeElement.id || document.activeElement.dataset.action)
  const panel = (k) => wait('panel', k)
  return { go, p, step, read, wait, hit, press, act, pick, focus, panel }
}

async function story() {
  const { p, go, read, hit, act, pick, focus, panel } = await tab()
  await go('?still&day=1')
  eq((await read()).history, [])
  await hit('Tab')
  eq(await focus(), 'sound')
  await hit('Tab')
  eq(await focus(), 'menu')
  await hit('Enter')
  await panel('menu')
  await act('help')
  await panel('help')
  await hit('Escape')
  await panel('menu')
  eq(await focus(), 'help')
  await hit('Escape')
  await panel('')
  eq(await focus(), 'menu')
  await hit('3')
  eq((await read()).choice, 'mint')
  eq(await focus(), 'primary')
  await hit('Enter')
  eq((await read()).history, [])
  eq(await p.locator('#primary').getAttribute('aria-disabled'), 'true')
  await hit('ArrowLeft')
  await hit('Enter')
  eq((await read()).phase, 'short')
  eq((await read()).stock, [2, 0, 1])
  await hit('b')
  eq(await p.locator('.entries li').count(), 4)
  eq(await p.locator('.entries li.prior').count(), 1)
  await hit('Escape')
  await hit('u')
  eq((await read()).history, [])
  await hit('h')
  await panel('hint')
  await act('choose-0')
  eq((await read()).choice, 'yuja')
  eq((await read()).history, [])
  eq((await read()).seenHint, true)
  await act('menu')
  await act('test')
  await act('clues-covered')
  eq((await read()).options.clues, 'covered')
  eq(await p.locator('#queue .orderText').count(), 0)
  await act('book')
  eq(await p.locator('.entries .orderText').count(), 4)
  await act('close')
  await act('menu')
  await act('test')
  await act('clues-next')
  eq(await p.locator('#queue .orderText').count(), 1)
  await act('menu')
  await act('controls')
  await act('contrast')
  await act('fixed')
  eq(await focus(), 'fixed')
  await act('close')
  for (const [i, d] of days.entries()) {
    eq((await read()).title, d.name)
    const picks = paths(d)[0]
    for (const [j, n] of picks.entries()) {
      if (j) await act('primary')
      eq((await read()).guest, j + 1)
      await pick(n)
      await act('primary')
      eq((await read()).history, picks.slice(0, j + 1))
      if (j === 0 && i === 1) {
        await go('')
        const saved = await read()
        eq(saved.phase, 'thanks')
        eq(saved.history, [1])
        eq(saved.options.contrast, true)
        eq(saved.options.fixed, true)
        eq(saved.options.sound, false)
        eq(saved.options.clues, 'next')
        await act('menu')
        await act('days')
        await act('day-4')
        await panel('replace')
        await act('close')
        eq((await read()).title, d.name)
      }
    }
    eq((await read()).phase, 'won')
    eq(
      (await read()).stamps,
      days.slice(0, i + 1).map((_, n) => n + 1),
    )
    await act('primary')
  }
  eq((await read()).practice, 1)
  const id = (await read()).table
  await act('primary')
  await act('menu')
  await act('days')
  await act('practice')
  await act('close')
  eq((await read()).practice, 1)
  eq((await read()).table, id)
  await act('menu')
  await act('days')
  await act('practice')
  await act('confirm')
  eq((await read()).practice, 2)
  neq((await read()).table, id)
  await act('menu')
  await act('days')
  await p.locator('#tableNo').fill('1000000')
  await p.locator('#shuffle button').click()
  eq((await read()).panel, 'days')
  await p.locator('#tableNo').fill('76')
  await p.locator('#shuffle button').click()
  eq((await read()).table, 76)
  await act('primary')
  await act('menu')
  await act('reset')
  await act('confirm')
  eq((await read()).table, 76)
  eq((await read()).history, [])
  await go('?table=65&still')
  eq((await read()).table, 65)
  eq((await read()).practice, 2)
  await act('primary')
  const committed = (await read()).history
  eq(committed.length, 1)
  const before = await p.evaluate(() => localStorage.getItem('yuja-house-v1'))
  await go('?table=145&still')
  eq((await read()).panel, 'replace')
  ok((await p.locator('#page').innerText()).includes('Table 145'))
  eq((await read()).table, 65)
  await act('close')
  eq((await read()).history, committed)
  eq(await p.evaluate(() => localStorage.getItem('yuja-house-v1')), before)
  ok(!p.url().includes('table='))
  await p.reload()
  await p.waitForFunction(() => window.render_game_to_text)
  eq((await read()).panel, '')
  eq((await read()).history, committed)
  await go('?day=2&still')
  eq((await read()).panel, 'replace')
  await hit('Escape')
  eq((await read()).history, committed)
  await go('?table=145&still&scan')
  eq((await read()).panel, 'replace')
  await act('confirm')
  eq((await read()).table, 145)
  eq((await read()).history, [])
  eq((await read()).practice, 2)
  await go('?still')
  eq((await read()).table, 145)
  await p.close()
  console.log('Four days, book, hints, clue modes, day replacement, practice and reload OK')
}

async function reading() {
  const { go, p, step, read, hit, act } = await tab(null, { viewport: { width: 320, height: 568 } })
  await go('?still&day=4&scan=1')
  eq((await read()).reading, false)
  const style = await p.addStyleTag({
    content:
      'body *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p{margin-bottom:2em!important}',
  })
  await p.waitForFunction(() => document.body.classList.contains('reading'))
  const note = async () =>
    p.evaluate(() => {
      const page = document.querySelector('#page')
      const panel = page.hasAttribute('data-reading')
      const rect = document.activeElement.getBoundingClientRect()
      return {
        panel,
        selection: document.activeElement.dataset.action,
        top: page.scrollTop,
        remaining: page.scrollHeight - page.clientHeight - page.scrollTop,
        visible:
          rect.top >= -1 &&
          rect.bottom <= innerHeight + 1 &&
          document.activeElement.contains(
            document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2),
          ),
      }
    })
  async function select(key) {
    for (let i = 0; i < 18; i++) {
      const s = await read()
      if (s.scan.target === key) {
        const place = await note()
        ok(place.visible, engine + ' ' + key + ' ' + JSON.stringify(place))
        await hit('Space')
        await step(0)
        await step(440)
        return
      }
      await step(s.scan.target ? 1020 : 450)
    }
    throw Error('Not reachable ' + key)
  }
  await select('book')
  await select('read-page')
  let x = await note()
  eq(x.panel, true)
  eq(x.top, 0)
  await step(15000)
  eq((await note()).top, 0)
  let steps = 0
  while (x.remaining > 2) {
    const was = x.top
    await select('read-page')
    x = await note()
    eq(x.panel, true)
    ok(x.top > was)
    ok(++steps < 20)
  }
  ok(steps >= 2)
  await select('read-page')
  eq((await note()).panel, false)
  await select('close')
  await select('pick-0')
  await select('primary')
  eq((await read()).history, [0])
  await style.evaluate((s) => s.remove())
  await p.waitForFunction(() => !document.body.classList.contains('reading'))
  await act('menu')
  await act('controls')
  await act('read')
  await act('close')
  eq((await read()).reading, true)
  await go('')
  eq((await read()).reading, true)
  eq((await read()).history, [0])
  await p.close()
  console.log(engine, 'expanded receipt, user-paced reading and recovery OK')
}

// Only Space to commit. Waiting for targets advances a test clock, never focus.
async function oneKey() {
  const { go, p, read, hit, step, act, panel } = await tab(null, {
    viewport: { width: 320, height: 568 },
    reducedMotion: 'reduce',
  })
  await go('?still&day=1&scan')
  eq((await read()).scan.period, 1.75)
  const first = await p.locator('#queue').ariaSnapshot()
  for (const name of [
    'Yuja',
    'Bloom',
    'Mint',
    ...(await p.locator('#queue .sr').allTextContents()).map((s) => s.split(' ')[0]),
  ])
    ok(first.includes(name), first)
  eq(await p.locator('#queue .sr').count(), 3)
  const dishes = await p.locator('#row').ariaSnapshot()
  for (const name of ['Yuja 2 left', 'Bloom 1 left', 'Mint 1 left']) ok(dishes.includes(name), dishes)
  eq(await p.getByRole('button', { name: 'Undo', exact: true }).count(), 1)
  eq(await p.getByRole('button', { name: 'Hint', exact: true }).count(), 1)
  let presses = 0
  async function find(key) {
    for (let i = 0; i < 20; i++) {
      const state = (await read()).scan
      eq(state.paused, false)
      if (state.target === key) {
        const shown = await p.evaluate(() => {
          const el = document.activeElement,
            r = el.getBoundingClientRect()
          const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
          return [
            el.dataset.action || 'pick-' + el.dataset.pick,
            el.classList.contains('scanned'),
            el.contains(hit),
            r.top >= 0 && r.bottom <= innerHeight + 1,
          ]
        })
        eq(shown, [key, true, true, true], key + ' ' + shown)
        return
      }
      await step(state.target ? state.period * 1000 : 400)
    }
    throw Error(key + ' not reached ' + JSON.stringify(await read()))
  }
  async function use(key) {
    await find(key)
    await hit('Space')
    await step(0)
    presses++
  }
  await find('primary')
  await p.evaluate(() => {
    window.dispatchEvent(new Event('blur'))
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
    advanceTime(35000)
  })
  eq((await read()).scan.paused, true)
  await p.evaluate(() => {
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
    window.dispatchEvent(new Event('focus'))
  })
  await step(0)
  await hit('Space')
  eq((await read()).history, [])
  await use('book')
  await panel('book')
  await use('close')
  await use('pick-1')
  await find('primary')
  await p.keyboard.down('Space')
  await step(6000)
  await p.keyboard.down('Space')
  eq((await read()).scan.held, true)
  eq((await read()).phase, 'short')
  eq((await read()).history, [1])
  await p.keyboard.up('Space')
  presses++
  await step(0)
  await use('primary')
  eq((await read()).history, [])
  await use('hint')
  await use('choose-0')
  eq((await read()).seenHint, true)
  await use('menu')
  await use('controls')
  await use('rate')
  eq((await read()).scan.period, 2.5)
  await use('scan')
  await panel('stop')
  await use('back-scan')
  await panel('controls')
  await use('close')
  for (const [i, d] of days.entries()) {
    eq((await read()).title, d.name)
    const plan = paths(d)[0]
    for (const [j, n] of plan.entries()) {
      if (j) await use('primary')
      eq((await read()).guest, j + 1)
      await use('pick-' + n)
      await use('primary')
      eq((await read()).history, plan.slice(0, j + 1))
      if (i === 2 && j === 0) {
        await use('undo')
        eq((await read()).history, [])
        await use('pick-' + n)
        await use('primary')
      }
    }
    eq((await read()).phase, 'won')
    await use('post')
    await use('close')
    await use('primary')
  }
  eq((await read()).stamps, [1, 2, 3, 4])
  eq((await read()).practice, 1)
  console.log(
    presses,
    'Space activations including a shortage, hints, menus, undo, four wins, keepsakes and practice.',
  )
  // Reload a switch URL. Form editing must belong to the input.
  ok(p.url().includes('scan=2.5'))
  await go(p.url())
  eq((await read()).scan.period, 2.5)
  await use('menu')
  await use('days')
  await p.locator('#tableNo').fill('840')
  await step(31000)
  eq((await read()).scan.paused, true)
  eq(await p.evaluate(() => document.activeElement.id), 'tableNo')
  await hit('Enter')
  eq((await read()).table, 840)
  await use('menu')
  await use('controls')
  await use('scan')
  await use('stop-scan')
  eq((await read()).scan.on, false)
  ok(!p.url().includes('scan='))
  await act('shortcuts')
  await act('close')
  const before = (await read()).choice
  await hit('h')
  await hit('m')
  await hit('b')
  await hit(before === 'bloom' ? '1' : '2')
  eq((await read()).choice, before)
  eq((await read()).panel, '')
  eq((await read()).options.sound, false)
  await go(p.url())
  eq((await read()).options.shortcuts, false)
  await act('menu')
  await act('controls')
  await act('scan')
  eq((await read()).scan.on, true)
  await hit('Tab')
  await step(3000)
  eq((await read()).scan.paused, true)
  await hit('Escape')
  await panel('menu')
  await use('close')
  await p.close()
}

async function portable() {
  const { go, p, read, panel, act } = await tab(
    () => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw Error('Unavailable')
        },
      })
      const orig = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        if (/^webgl/.test(type)) return null
        return orig.call(this, type, ...rest)
      }
    },
    { viewport: { width: 320, height: 568 }, hasTouch: true, reducedMotion: 'reduce' },
  )
  await go('?day=2')
  eq((await read()).options.fixed, true)
  eq((await read()).options.fast, true)
  eq(await p.locator('#camera').isVisible(), false)
  await p.locator('[data-pick="1"]').tap()
  eq((await read()).choice, 'bloom')
  ok((await p.locator('#still').getAttribute('src')).endsWith('house-bloom.webp'))
  await p.locator('#primary').tap()
  eq((await read()).history, [1])
  eq((await read()).phase, 'thanks')
  await p.locator('#back').tap()
  eq((await read()).stock, [2, 1, 1])
  await p.locator('#menu').tap()
  await panel('menu')
  await act('controls')
  await act('still')
  await panel('controls')
  await act('close')
  eq((await read()).status, 'still')
  await p.close()
  console.log('Touch, denied storage, disabled WebGL, reduced motion and retry OK')
}

async function controller() {
  const { go, p, read, focus, panel, step } = await tab(() => {
    window.held = [0]
    Object.defineProperty(navigator, 'getGamepads', {
      value: () => [
        {
          connected: true,
          index: 0,
          mapping: 'standard',
          axes: [0, 0],
          buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: window.held.includes(i) })),
        },
      ],
    })
  })
  const frames = (keys) =>
    p.evaluate(
      (keys) =>
        new Promise((resolve) => {
          window.held = keys
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        }),
      keys,
    )
  const press = async (n) => {
    await frames([n])
    await frames([])
  }
  await go('?day=1&still')
  await frames([0])
  eq((await read()).history, [])
  await frames([])
  await press(15)
  eq((await read()).choice, 'bloom')
  eq((await read()).options.pad, true)
  await press(9)
  await panel('menu')
  await press(13)
  eq(await focus(), 'close')
  await press(0)
  await panel('')
  await press(4)
  await panel('book')
  await frames([0, 1])
  await panel('')
  await frames([0])
  eq((await read()).history, [])
  await frames([])
  await press(0)
  eq((await read()).phase, 'short')
  await press(2)
  eq((await read()).history, [])
  await press(3)
  await panel('hint')
  await press(1)
  await panel('')
  await go('?day=1&still&scan=1')
  await frames([])
  await step(400)
  eq((await read()).scan.target, 'pick-0')
  await frames([0])
  await step(5100)
  eq((await read()).scan.held, true)
  eq((await read()).history, [])
  await frames([])
  await step(400)
  eq((await read()).scan.target, 'primary')
  await frames([0])
  eq((await read()).history, [0])
  // A lost release, another frame with A down and a context change.
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  await frames([0])
  await step(5000)
  eq((await read()).history, [0])
  eq((await read()).phase, 'thanks')
  await frames([])
  await p.close()
  console.log('Synthetic standard gamepad, held input and menu transitions OK')
}
function monitor() {
  window.events = []
  const Source = AudioBufferSourceNode.prototype,
    open = Source.start,
    stop = Source.stop
  Source.start = function (at, offset, ...other) {
    const samples = this.buffer.getChannelData(0)
    let peak = 0,
      first = -1
    for (let i = 0; i < samples.length; i++) {
      if (first === -1 && Math.abs(samples[i]) > 0.00001) first = i
      peak = Math.max(peak, Math.abs(samples[i]))
    }
    window.events.push(['start', this.buffer.duration, offset, peak, first / this.buffer.sampleRate])
    return open.call(this, at, offset, ...other)
  }
  Source.stop = function (...args) {
    window.events.push(['stop', this.buffer.duration])
    return stop.apply(this, args)
  }
}
async function live() {
  const { p, go, step, wait, act, read, hit, panel } = await tab(monitor)
  const events = () => p.evaluate(() => window.events)
  await go('?day=1', 'live')
  await hit('Enter')
  await step(300)
  await hit('u')
  eq(await events(), [])
  await hit('m')
  await p.waitForFunction(() => JSON.parse(render_game_to_text()).options.sound)
  await p.keyboard.down('Enter')
  await p.keyboard.down('Enter')
  await p.keyboard.up('Enter')
  eq((await read()).phase, 'pour')
  await step(1250)
  eq((await read()).history, [0])
  await hit('Escape')
  await panel('menu')
  await step(5000)
  eq((await read()).flow, 1.25)
  await hit('Escape')
  await panel('')
  eq(await p.evaluate(() => document.activeElement.id), 'primary')
  await hit('u')
  eq((await read()).history, [])
  const sounds = await events(),
    water = sounds.filter((e) => e[1] > 3)
  eq(
    water.map((a) => a[0]),
    ['start', 'stop', 'start', 'stop'],
  )
  eq(water[2][2], 1.25)
  eq(water[0][2], 0)
  ok(water[0][4] > 0.93 && water[0][4] < 0.99)
  for (const event of sounds.filter((a) => a[0] === 'start')) ok(event[3] > 0.05 && event[3] < 1)
  await hit('Enter')
  await step(1430)
  await p.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await panel('resume')
  await act('finish')
  eq((await read()).phase, 'thanks')
  await hit('u')
  await hit('m')
  eq((await read()).options.sound, false)
  await act('primary')
  await step(480)
  await go('', 'live')
  eq((await read()).phase, 'thanks')
  eq((await read()).history, [0])
  eq((await read()).stock, [1, 1, 1])
  eq((await read()).options.sound, false)
  await act('primary')
  await act('primary')
  await step(1200)
  await hit('v')
  await wait('mode', 'photo')
  await step(5000)
  eq((await read()).flow, 1.2)
  await hit('Escape')
  await wait('mode', 'game')
  await step(2200)
  eq((await read()).phase, 'thanks')
  await act('menu')
  await act('controls')
  await act('still')
  await wait('status', 'still')
  await act('still')
  await wait('status', 'live')
  await act('close')
  eq((await read()).history, [0, 0])
  await p.evaluate(() =>
    document.getElementById('table').dispatchEvent(new Event('webglcontextlost', { cancelable: true })),
  )
  await wait('status', 'still')
  await act('primary')
  eq((await read()).guest, 3)
  await p.close()
  console.log('Live pours, opt-in audio, pause and resume, interrupted saves and context fallback OK')
}

async function camera() {
  const { p, go, read, hit, step, act, wait } = await tab()
  await go('?inspect&compare', 'live')
  await wait('mode', 'photo')
  eq((await read()).photo.split, true)
  const image = async (amount) =>
    p.evaluate((n) => {
      const slider = document.querySelector('[data-track=split]')
      slider.value = n
      slider.dispatchEvent(new Event('input', { bubbles: true }))
      advanceTime(0)
      const gl = document.getElementById('table').getContext('webgl2')
      const pixels = new Uint8Array(96 * 96 * 4)
      gl.readPixels(
        Math.floor(gl.drawingBufferWidth * 0.5) - 48,
        Math.floor(gl.drawingBufferHeight * 0.54) - 48,
        96,
        96,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        pixels,
      )
      return Array.from(pixels)
    }, amount)
  const l = await image(100),
    r = await image(0)
  const different = r.filter((c, i) => Math.abs(c - l[i]) > 4).length
  ok(different > 400, different + ' changed channels')
  await act('inspect-2')
  eq((await read()).photo.pick, 2)
  await p.mouse.move(390, 300)
  await p.mouse.down()
  await p.mouse.move(335, 383, { steps: 3 })
  await p.mouse.up()
  ok((await read()).photo.angle > 10)
  await p.mouse.wheel(0, -245)
  await p.waitForFunction(() => JSON.parse(render_game_to_text()).photo.zoom > 1.26)
  await hit('r')
  eq((await read()).photo.angle, 4)
  await act('play')
  await step(1350)
  eq((await read()).photo.t, 1.35)
  await act('film')
  await step(1750)
  eq((await read()).photo.movie, true)
  eq((await read()).photo.t, 1.75)
  await hit('v')
  eq((await read()).photo.clean, true)
  await p.mouse.click(410, 368)
  eq((await read()).photo.clean, false)
  await step(18000)
  eq((await read()).photo.playing, false)
  await act('leave')
  eq((await read()).mode, 'game')
  eq((await read()).history, [])
  eq((await read()).choice, 'yuja')
  await p.close()
  console.log('Interactive orbit, split render, playback and game state isolation OK')
}
try {
  if (!process.argv.includes('--only-gl')) {
    await reading()
    await oneKey()
    await story()
    await portable()
    await controller()
  }
  if (gpu) {
    await live()
    await camera()
  }
  eq(errors, [])
  console.log(engine, 'Yuja House OK')
} finally {
  await browser.close()
}
