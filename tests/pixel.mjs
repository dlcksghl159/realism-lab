/** Full first route at four clock phases, with the browser's own event delivery. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
import { newRun, advance, firstDraft, hz } from '../web/pixel/route.mjs'
const root = new URL('pixel/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const b = await openBrowser()
const errors = []
const schedule = []
const s = newRun()
while (!s.arrived && s.tick < 3000) {
  const input = firstDraft(s)
  if (input.press) schedule.push(s.tick)
  advance(s, input)
}
assert.equal(schedule.length, 12)
async function open(query = '', touch = false, pad = false) {
  const p = await b.newPage({
    viewport: touch ? { width: 390, height: 790 } : { width: 1250, height: 750 },
    hasTouch: touch,
    deviceScaleFactor: touch ? 2 : 1,
  })
  p.on('pageerror', (err) => errors.push(err.stack || err.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()])
  })
  p.setDefaultTimeout(18000)
  if (pad)
    await p.addInitScript(() => {
      window.buttons = new Set()
      Object.defineProperty(navigator, 'getGamepads', {
        configurable: true,
        value: () =>
          window.buttons === null
            ? []
            : [
                {
                  index: 0,
                  axes: [0, 0],
                  mapping: 'standard',
                  buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: buttons.has(i) })),
                },
              ],
      })
    })
  await p.goto(new URL(query, root).href)
  await p.waitForFunction(() => window.render_game_to_text)
  await p.evaluate(() => {
    advanceTime(0)
    return document.fonts.ready
  })
  return {
    p,
    q: (k) => p.locator(k),
    tap: (k) => p.locator(k).click(),
    hit: (k) => p.keyboard.press(k),
    read: () => p.evaluate(() => JSON.parse(render_game_to_text())),
    step: (n) => p.evaluate((ms) => advanceTime(ms), (1000 * n) / hz),
  }
}
try {
  const { p, q, tap, hit, read, step } = await open()
  assert.equal((await read()).mode, 'ready')
  for (const grid of ['world', 'view', 'remainder', 'output']) {
    await tap('#options')
    await q('#grid').selectOption(grid)
    await tap('#continue')
    await p.keyboard.down('ArrowRight')
    let total = 0
    for (const t of schedule) {
      await step(t - total)
      await p.keyboard.down('Space')
      await step(36)
      await p.keyboard.up('Space')
      total = t + 36
    }
    await step(2700 - total)
    const end = await read()
    assert.equal(end.falls, 0)
    assert.equal(end.dialog, 'arrival')
    assert.equal(end.clock, s.tick)
    assert.equal(end.mode, 'done')
    assert.ok(end.mail.every((m) => m.delivered))
    await p.keyboard.up('ArrowRight')
    await tap('#continue')
  }
  // Drop, release, respawn, observe, pause, return and take over.
  await p.keyboard.down('KeyD')
  await step(190)
  await p.keyboard.up('KeyD')
  assert.equal((await read()).falls, 1)
  await step(100)
  const marker = await read()
  assert.equal(marker.roof, 0)
  await tap('#watch')
  await step(405)
  await hit('p')
  const frozen = await read()
  assert.equal(frozen.dialog, 'pause')
  await step(120)
  assert.equal((await read()).clock, frozen.clock)
  await tap('#return')
  assert.equal((await read()).clock, marker.clock)
  assert.equal((await read()).falls, 1)
  await tap('#watch')
  await step(410)
  await p.keyboard.down('KeyD')
  await step(21)
  assert.equal((await read()).mode, 'play')
  assert.equal((await read()).clock, 431)
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  assert.equal((await read()).dialog, 'pause')
  assert.deepEqual((await read()).input, [])
  await p.keyboard.up('KeyD')
  await tap('#again')
  await tap('#watch')
  await step(2400)
  assert.equal((await read()).mode, 'watched')
  await tap('#again')
  await step(60)
  assert.equal((await read()).mode, 'watch')
  await tap('#watch')
  assert.equal((await read()).mode, 'play')
  await hit('p')
  await tap('#again')
  // Check actual comparison controls and modes.
  await tap('#lab')
  await p.waitForFunction(() => document.querySelector('#findings').textContent.includes('119'))
  assert.equal(await q('#base').textContent(), 'x = 200 px')
  assert.equal(await q('#result').textContent(), 'x = 202 px')
  await tap('#next')
  assert.equal(await q('#cursor').inputValue(), '6')
  await q('#case').selectOption('view')
  assert.ok((await q('#findings').textContent()).includes('View moves 0'))
  await q('#case').selectOption('remainder')
  assert.ok(!(await q('#findings').textContent()).includes('remainder moves 0'))
  await q('#cursor').focus()
  await hit('End')
  await tap('#next')
  assert.equal(await q('#cursor').inputValue(), '0')
  await p.close()
  const t = await open('?auto&full&marks&gentle', true)
  await t.q('[data-key=right]').tap()
  let next = 0
  for (const n of schedule) {
    await t.step(n - next)
    await t.q('[data-key=jump]').tap()
    next = n
  }
  await t.step(2400 - next)
  const final = await t.read()
  assert.equal(final.mode, 'done')
  assert.equal(final.falls, 0)
  await t.tap('#continue')
  await t.tap('#options')
  await t.q('#auto').uncheck()
  await t.q('#pace').selectOption('.7')
  await t.tap('#continue')
  await t.p.keyboard.down('KeyD')
  await t.step(100)
  assert.equal((await t.read()).clock, 70)
  await t.p.keyboard.up('KeyD')
  for (const [width, height] of [
    [320, 460],
    [378, 690],
    [425, 850],
    [585, 330],
    [692, 395],
    [800, 450],
    [768, 1024],
    [1280, 720],
  ]) {
    await t.p.setViewportSize({ width, height })
    await t.p.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    const bounds = await t.p.evaluate(() => {
      const b = (s) => document.querySelector(s).getBoundingClientRect()
      return [
        document.body.scrollWidth <= innerWidth + 1,
        b('.cabinet').bottom <= innerHeight + 2,
        b('h1').right <= b('nav').left + 1,
        b('.gold').right <= b('.dock').right + 1,
        b('.hud').right < b('#upper').left,
      ]
    })
    assert.ok(bounds.every(Boolean), JSON.stringify([width, height, bounds]))
  }
  await t.p.close()
  const c = await open('', false, true)
  const press = async (...keys) =>
    c.p.evaluate(
      async (k) => {
        window.buttons = k === null ? null : new Set(k)
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      },
      keys.includes(-1) ? null : keys,
    )
  await press()
  await press(15)
  await c.step(60)
  assert.equal((await c.read()).mode, 'play')
  await press(15, 0)
  await c.step(5)
  assert.ok((await c.read()).vy < 0)
  await press(-1)
  assert.equal((await c.read()).dialog, 'pause')
  assert.deepEqual((await c.read()).input, [])
  await c.p.close()
  assert.deepEqual(errors, [])
  console.log(
    engine,
    'four complete keyboard routes, mobile auto-run, early release, loss and retry, handover, 8 sizes, simulated gamepad disconnect and camera steps',
  )
} finally {
  await b.close()
}
