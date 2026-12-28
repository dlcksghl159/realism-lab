/** Fixed clock for the browser tests only. The game still receives ordinary input. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'

export const stock = Boolean(process.env.LAB_STOCK)
const url = stock
  ? 'http://127.0.0.1:4184/far.html'
  : new URL('harbor/', process.env.LAB_URL || 'http://127.0.0.1:4178/').href
export const launch = () =>
  openBrowser(
    engine === 'chromium'
      ? {
          channel: 'chromium',
          args: process.env.LAB_GPU ? ['--enable-gpu', '--use-angle=d3d11'] : [],
        }
      : {},
  )

function control() {
  const next = window.requestAnimationFrame.bind(window)
  const cancel = window.cancelAnimationFrame.bind(window)
  const queued = new Map()
  let n = 0
  window.requestAnimationFrame = (cb) => {
    if (!window.realismTrace) return next(cb)
    queued.set(--n, cb)
    return n
  }
  window.cancelAnimationFrame = (id) => (id < 0 ? queued.delete(id) : cancel(id))
  window.render_game_to_text = () => window.realismTrace || '{}'
  window.advanceTime = async (ms) => {
    const count = Math.max(0, Math.round((ms * 60) / 1000))
    for (let i = 0; i < count; i++) {
      await new Promise((done) =>
        next((t) => {
          const calls = [...queued.values()]
          queued.clear()
          for (const fn of calls) fn(t)
          done()
        }),
      )
    }
    return JSON.parse(window.render_game_to_text())
  }
}

export async function setup(browser, opts = {}, init = null) {
  const context = await browser.newContext({ viewport: { width: 1100, height: 660 }, ...opts })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 300)))
  page.on('console', (m) => {
    if (m.type() === 'error' || /SCRIPT ERROR|SHADER ERROR|^ERROR:/.test(m.text()))
      errors.push(m.text().slice(0, 400))
    if (process.env.LAB_VERBOSE) console.log(m.text().slice(0, 160))
  })
  await page.addInitScript(control)
  if (init) await page.addInitScript(init)
  if (stock) {
    await page.route('**/favicon.ico', (r) => r.fulfill({ status: 204 }))
    await page.route('**/far.html*', async (route) => {
      const response = await route.fetch()
      const body = (await response.text()).replace('"args":[]', '"args":["--fixed-fps","60"]')
      assert.match(body, /--fixed-fps/)
      await route.fulfill({ response, body })
    })
  }
  const read = () => page.evaluate(() => JSON.parse(window.realismTrace || '{}'))
  const step = (ticks) => page.evaluate((n) => window.advanceTime((n * 1000) / 60), ticks)
  const press = async (code, n = 2) => {
    await page.keyboard.press(code)
    return step(n)
  }
  const wait = async () => {
    const begin = Date.now()
    if (!stock) await page.locator('#start').click()
    await page
      .waitForFunction(() => window.realismTrace || document.body.classList.contains('error'), null, {
        polling: 100,
        timeout: process.env.LAB_URL ? 185000 : 45000,
      })
      .catch(async (e) => {
        console.error(
          await page.evaluate(() => document.querySelector('#load')?.textContent),
          errors.slice(0, 5),
        )
        throw e
      })
    const result = await page.evaluate(() => ({
      ready: Boolean(window.realismTrace),
      message: document.querySelector('#load')?.textContent,
      files: performance
        .getEntriesByType('resource')
        .filter((r) => /far[.](?:pck|wasm)/.test(r.name))
        .map((r) => [r.encodedBodySize, Math.round(r.duration)]),
    }))
    if (process.env.LAB_URL) console.log('Open (ms)', Date.now() - begin, result.files)
    assert(result.ready, result.message)
    const a = await step(12),
      b = await step(4)
    assert.equal(b.tick - a.tick, 4, 'Expected one physics tick per released browser frame')
    return b
  }
  const open = async () => {
    await page.goto(url + '?trace=1', { waitUntil: 'domcontentloaded' })
    return wait()
  }
  const close = async () => {
    await context.close()
    assert.deepEqual(errors.slice(0, 5), [])
  }
  return { context, page, errors, read, step, press, wait, open, close }
}
export const plan = [
  [1, 'w'],
  [51, 'Space'],
  [52, '-Space'],
  [110, '-w'],
  [122, 'e'],
  [123, '-e'],
  [143, 'w'],
  [166, 'Space'],
  [167, '-Space'],
  [181, 'a'],
  [206, '-a'],
  [221, '-w'],
  [235, 'e'],
  [236, '-e'],
  [261, 'w'],
  [296, 'Space'],
  [297, '-Space'],
  [319, 'a'],
  [333, '-a'],
  [353, '-w'],
  [368, 'e'],
  [369, '-e'],
]

export async function timed(test, presses = plan, action = null) {
  const { page, step } = test
  let tick = 1
  const series = []
  for (const [at, code] of presses) {
    const state = await step(at - tick)
    series.push(state)
    if (process.env.LAB_VERBOSE)
      console.log(
        at,
        code,
        state.frame,
        state.seconds.toFixed(2),
        state.body.map((n) => n.toFixed(2)),
        state.floor,
        state.ready,
        state.stage,
      )
    if (action) await action(code, state)
    else if (code.startsWith('-')) await page.keyboard.up(code.slice(1))
    else await page.keyboard.down(code)
    tick = at
  }
  return series
}

export function fakeController() {
  const pad = {
    index: 0,
    id: 'Test pad',
    mapping: 'standard',
    connected: true,
    timestamp: performance.now(),
    axes: [0, 0, 0, 0],
    buttons: Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 })),
  }
  Object.defineProperty(navigator, 'getGamepads', {
    value: () => (pad.connected ? [pad, null, null, null] : [null, null, null, null]),
  })
  const change = (connected) => {
    pad.connected = connected
    const e = new Event('gamepad' + (connected ? 'connected' : 'disconnected'))
    Object.defineProperty(e, 'gamepad', { value: pad })
    dispatchEvent(e)
  }
  window.testPad = ({ axes, key, down, connected }) => {
    if (axes) pad.axes = axes
    if (key !== undefined)
      Object.assign(pad.buttons[key], { pressed: down, touched: down, value: down ? 1 : 0 })
    if (connected !== undefined) change(connected)
    pad.timestamp = performance.now()
  }
}
export const padInput = (t) => (command) => t.page.evaluate((cmd) => window.testPad(cmd), command)

export const centre = (state, key) => {
  const [x, y, w, h] = state.buttons[key]
  return [x + w * 0.5, y + h * 0.5]
}

export async function fingers(t) {
  const client = await t.context.newCDPSession(t.page)
  const { width, height } = t.page.viewportSize()
  const all = new Map()
  const send = async (type, id = 0, x = 0, y = 0) => {
    // Chromium treats a nonempty end list as the contacts being released.
    const releasing = all.get(id)
    if (type === 'touchEnd') {
      assert(releasing)
      all.delete(id)
    } else if (type === 'touchCancel') all.clear()
    else all.set(id, { id, x: x * width, y: y * height, radiusX: 4, radiusY: 4, force: 0.65 })
    await client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [releasing] : [...all.values()],
    })
  }
  let forward = false
  const action = async (code, state) => {
    const down = !code.startsWith('-')
    const name = code.replace('-', '')
    if (name === 'w' || name === 'a') {
      if (name === 'w') forward = down
      const left = name === 'a' && down
      if (!forward && !left) return send('touchEnd', 1)
      const [x, y] = [state.options.swap ? 0.762 : 0.238, 0.773]
      if (!all.has(1)) await send('touchStart', 1, x, y)
      const power = 1.69 * 61
      return send(
        'touchMove',
        1,
        x - (left ? power / state.display[0] : 0),
        y - (forward ? power / state.display[1] : 0),
      )
    }
    if (name === 'Space' || name === 'e') {
      const p = down ? centre(state, name === 'Space' ? 'jump' : 'use') : []
      return down ? send('touchStart', 2, ...p) : send('touchEnd', 2)
    }
    throw Error('Unknown control ' + code)
  }
  return { action, send }
}

export function stick(t, jump = 0) {
  const pad = padInput(t)
  let x = 0,
    y = 0
  return async (code) => {
    const down = !code.startsWith('-')
    const name = code.replace('-', '')
    if (name === 'w' || name === 'a') {
      if (name === 'w') y = down ? -1 : 0
      else x = down ? -1 : 0
      const n = Math.max(1, Math.hypot(x, y))
      return pad({ axes: [x / n, y / n, 0, 0] })
    }
    return pad({ key: name === 'Space' ? jump : 2, down })
  }
}
