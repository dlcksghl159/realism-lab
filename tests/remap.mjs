/** Change controls in the published game. No writes to the simulation. */
import { openBrowser } from './engines.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const url = new URL('route/?manual&lite', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const out = new URL('../.local/qa/mapping/', import.meta.url)
await mkdir(out, { recursive: true })
const browser = await openBrowser({
  channel: 'chromium',
  args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
})
const errors = []
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 765 } })
  page.setDefaultTimeout(6000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await page.addInitScript(() => {
    window.pad = {
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [window.pad] })
  })
  const tick = (ms = 0) =>
    page.evaluate(async (d) => {
      await window.advanceTime(d)
      return JSON.parse(window.render_game_to_text())
    }, ms)
  const click = (id) => page.locator('#' + id).click()
  const key = (k) => page.keyboard.press(k)
  const label = (id) => page.locator('#' + id).textContent()
  const focus = () => page.evaluate(() => document.activeElement.id)
  const visible = (id) => page.locator('#' + id).isVisible()
  const capture = (name) =>
    page.screenshot({ path: fileURLToPath(new URL(name + '.jpg', out)), quality: 94 })
  const bind = async (id, k) => {
    await click('bind-' + id)
    await key(k)
  }
  const press = async (i, ms = 0) => {
    const inject = (v) =>
      page.evaluate(
        ([i, v]) => {
          window.pad.buttons[i].pressed = v
        },
        [i, v],
      )
    await inject(true)
    const out = await tick(ms)
    await inject(false)
    await tick()
    return out
  }
  const axis = (i, v) =>
    page.evaluate(
      ([i, v]) => {
        window.pad.axes[i] = v
      },
      [i, v],
    )
  await page.goto(url.href, { timeout: 90000 })
  assert((await tick()).ready)
  await page.evaluate(() => document.fonts.ready)
  await click('prefs')
  await click('mapOpen')
  await bind('KeyW', 'ArrowUp')
  assert.match(await label('mapPrompt'), /Reserved/)
  await key('Escape')
  assert(await visible('settings'))
  await bind('KeyW', 'z')
  await bind('KeyE', 'x')
  await bind('Space', 'c')
  assert.equal(await focus(), 'mapSwap')
  assert.equal(await label('mapPrompt'), 'Swap Jump and Face target?')
  await capture('confirm')
  await key('Escape')
  assert.equal(await label('bind-Space kbd'), 'Space')
  await bind('Space', 'c')
  await key('Enter')
  assert.equal(await label('bind-Space kbd'), 'C')
  assert.equal(await label('bind-KeyC kbd'), 'Space')
  await bind('KeyR', 'q')
  await bind('KeyB', 'm')
  await click('bind-KeyJ')
  await key('Tab')
  assert(!(await visible('bindNotice')))
  await click('invertX')
  await click('invertY')
  await click('close')
  await page.reload({ timeout: 90000 })
  assert((await tick()).ready)
  assert.equal(await label('learn kbd:first-child >> nth=0'), 'ZASD')
  await click('start')
  assert.equal(await label('compare kbd'), 'M')
  for (const k of ['w', 'b']) {
    await page.keyboard.down(k)
    await tick(100)
    await page.keyboard.up(k)
  }
  assert.equal((await tick()).seconds, 0)
  await key('m')
  assert.equal((await tick()).light, 'flat')
  await key('m')
  await page.keyboard.down('z')
  assert((await tick(980)).near)
  await page.keyboard.up('z')
  assert.equal(await label('prompt kbd'), 'X')
  await key('e')
  assert.equal((await tick(25)).phase, 'pickup')
  await key('x')
  assert.equal((await tick(720)).phase, 'deliver')
  const before = await tick()
  await page.keyboard.down('j')
  await page.keyboard.down('i')
  const after = await tick(60)
  await page.keyboard.up('i')
  await page.keyboard.up('j')
  assert(after.camera.yaw < before.camera.yaw && after.camera.pitch < before.camera.pitch)
  await key('Space')
  assert.equal((await tick(42)).jumps, 0)
  await key('c')
  assert.equal((await tick(64)).jumps, 1)
  await key('r')
  assert.equal((await tick()).phase, 'deliver')
  await key('q')
  assert.equal((await tick()).phase, 'pickup')
  // Complete a timed delivery using only the new mapping.
  let crossing
  for (const [ms, movement, tap] of [
    [980, 'z'],
    [720, '', 'x'],
    [455, 'zd'],
    [2130, 'z'],
    [318, 'z', 'c'],
    [376, 'z'],
    [323, 'za'],
    [286, 'a'],
    [1670, 'z'],
    [692, 'zd'],
    [1460, '', 'x'],
  ]) {
    for (const k of movement) await page.keyboard.down(k)
    if (tap) await key(tap)
    crossing = await tick(ms)
    for (const k of movement) await page.keyboard.up(k)
  }
  assert.equal(crossing.mode, 'result')
  assert.equal(crossing.bests.jump, 955)
  assert.equal(crossing.falls, 0)
  await press(13)
  assert.equal(await focus(), 'menu')
  await press(0)
  assert.equal((await tick()).mode, 'home')
  await click('start')
  await key('Escape')
  assert.equal(await focus(), 'resume')
  await click('mapOpen')
  await click('bind-jump')
  await press(2)
  assert.equal(await focus(), 'mapSwap')
  await press(0)
  assert.equal(await label('bind-jump kbd'), 'X')
  assert.equal(await label('bind-action kbd'), 'A')
  await click('sticks')
  await press(9)
  assert.equal((await tick()).mode, 'run')
  await axis(1, -1)
  assert.equal((await tick(180)).seconds, 0)
  await axis(1, 0)
  await key('q')
  await axis(3, -1)
  assert((await tick(980)).near)
  await axis(3, 0)
  assert.equal(await label('prompt kbd'), 'A')
  assert.equal((await press(0, 720)).phase, 'deliver')
  assert.equal((await press(2, 42)).jumps, 1)
  await press(9)
  assert.equal(await focus(), 'resume')
  await press(13)
  assert.equal(await focus(), 'restartBtn')
  await press(13)
  assert.equal(await focus(), 'quit')
  await press(0)
  assert.equal((await tick()).mode, 'home')
  await click('prefs')
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [740, 360],
    [1360, 765],
  ]) {
    await page.setViewportSize({ width, height })
    await click('bind-KeyD')
    await key('z')
    await capture('menu-' + width)
    const trouble = await page.evaluate(() => {
      const issues = []
      for (const s of ['#settings', '#settings .scroll', '#bindings', '#bindNotice', '#mapSwap']) {
        const el = document.querySelector(s)
        if (el.scrollWidth > el.clientWidth + 1) issues.push(s + ' horizontal overflow')
      }
      const outer = document.querySelector('#settings .scroll').getBoundingClientRect()
      const r = document.activeElement.getBoundingClientRect()
      if (r.top < outer.top - 1 || r.bottom > outer.bottom + 1) issues.push('obscured')
      return issues
    })
    assert.deepEqual(trouble, [], String(width) + ' ' + trouble)
    await key('Escape')
  }
  await click('bindReset')
  await click('close')
  await page.reload({ timeout: 90000 })
  await tick()
  await click('start')
  await page.keyboard.down('w')
  assert((await tick(980)).near)
  await page.keyboard.up('w')
  assert.equal(await label('prompt kbd'), 'E')
  assert.deepEqual(errors, [])
  console.log(
    'Keyboard, explicit swaps, gamepad buttons, stick hand, inverted keys, five small menus and reset passed.',
  )
} finally {
  await browser.close()
}
