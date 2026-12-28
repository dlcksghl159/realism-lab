/**
 * Real browser inputs at fixed simulation ticks in the actual Web export.
 * This checks state and control parity. It does not measure human latency.
 */
import assert from 'node:assert/strict'
import { engine } from './engines.mjs'
import {
  launch,
  setup,
  timed,
  plan,
  stick,
  fingers,
  fakeController,
  padInput,
  centre,
} from './harbor_driver.mjs'

const browser = await launch()
const near = (actual, expected, eps = 1e-6) =>
  assert(Math.abs(actual - expected) <= eps, `got ` + actual + ', expected ' + expected)

function finish(s, device, automatic = false) {
  assert.equal(s.page, 'Beacon lit')
  assert.equal(s.stage, 3)
  assert.equal(s.device, device)
  assert.deepEqual([s.falls, s.recalls, s.jumps], [0, 0, 3])
  assert.equal(s.assisted, automatic)
  const ticks = automatic ? [105, 115, 130] : [122, 113, 133]
  assert.equal(s.splits.length, 3)
  s.splits.forEach((value, n) => near(value, ticks[n] / 60))
  near(s.seconds, ticks.reduce((a, b) => a + b) / 60)
  near(automatic ? s.autoBest : s.best, s.seconds)
  console.log(device, automatic ? 'assisted' : 'manual', s.seconds.toFixed(4), 's')
}

async function sequence(t, ...keys) {
  let result
  for (const key of keys) result = await t.press(key)
  return result
}

async function reload(t) {
  await t.page.reload({ waitUntil: 'domcontentloaded' })
  return t.wait()
}

async function keyboard(t) {
  let s = await t.open()
  assert.equal(s.device, 'keyboard')
  assert.equal(s.floor, 0)
  assert.equal(s.seconds, 0)
  assert.equal(s.stage, 0)
  assert.equal(s.best, 0)
  const series = await timed(t)
  s = await t.step(108)
  finish(s, 'keyboard')
  for (const [i, [, action]] of plan.entries()) {
    if (action === 'e') assert(series[i].ready)
  }
  s = await t.press('Enter', 6)
  assert.deepEqual([s.stage, s.seconds, s.jumps, s.splits], [0, 0, 0, []])
  near(s.best, 368 / 60)
  s = await sequence(t, 'p', 'ArrowDown', 'Enter', 'ArrowDown', 'ArrowDown', 'Enter', 'w')
  assert.equal(s.page, 'Controls')
  assert.equal(s.capture, 'jump')
  assert.match(s.warning, /Already used/)
  assert.equal(s.keys.jump, 32)
  s = await t.press('p')
  assert.match(s.warning, /Keep P/)
  s = await t.press('Escape')
  assert.equal(s.capture, '')
  s = await sequence(t, 'Enter', 'q')
  assert.equal(s.keys.jump, 81)
  assert.equal(s.warning, '')
  s = await sequence(t, 'Escape', 'ArrowDown', 'Enter', 'Enter')
  assert.equal(s.page, 'Options')
  if (s.driver === 'Dummy') assert.match(s.warning, /no audio output/)
  else assert.equal(s.options.sound, false)
  assert.equal(s.muted, true)
  for (const option of ['mirror', 'simple', 'invert', 'guide', 'assist']) {
    s = await t.press('ArrowDown')
    assert.equal(s.focus, option)
    const before = s.options[option]
    s = await t.press('Enter')
    assert.equal(s.options[option], !before)
  }
  s = await sequence(t, 'Escape', 'p')
  assert(!s.frozen)
  const { keys, options, bindings } = s
  s = await reload(t)
  assert.deepEqual(s.keys, keys)
  assert.deepEqual(s.bindings, bindings)
  assert.deepEqual(s.options, options)
  near(s.best, 368 / 60)
  assert.equal(s.autoBest, 0)
  assert.equal((await t.press('Space')).jumps, 0)
  assert.equal((await t.read()).seconds, 0)
  const alternate = plan
    .filter(([, key]) => !['e', '-e'].includes(key))
    .map(([n, a]) => [n, a.replace('Space', 'q')])
  await timed(t, alternate)
  s = await t.step(90)
  finish(s, 'keyboard', true)
  near(s.best, 368 / 60)
  s = await reload(t)
  near(s.autoBest, 350 / 60)
  near(s.best, 368 / 60)
}

async function controller(t) {
  let s = await t.open()
  const set = padInput(t)
  const key = async (code) => {
    await set({ key: code, down: true })
    await t.step(4)
    await set({ key: code, down: false })
    s = await t.step(3)
  }
  if (s.pad < 0) await set({ connected: true })
  await set({ axes: [0.11, -0.1, 0, 0] })
  s = await t.step(6)
  assert.equal(s.seconds, 0)
  await set({ axes: [0, -0.87, 0, 0] })
  s = await t.step(7)
  assert.equal(s.device, 'pad')
  assert(s.seconds > 0)
  await set({ connected: false })
  s = await t.step(6)
  assert.equal(s.pad, -1)
  assert.equal(s.page, 'Paused')
  assert.equal(s.frozen, true)
  assert.deepEqual(s.held, [])
  await set({ axes: [0, 0, 0, 0], connected: true })
  await t.step(6)
  for (const code of [12, 0]) await key(code) // wrap to restart, confirm
  assert.equal(s.seconds, 0)
  await timed(t, plan, stick(t))
  s = await t.step(108)
  finish(s, 'pad')
  await key(0)
  for (const code of [9, 13, 0, 0, 2]) await key(code)
  assert.equal(s.page, 'Controls')
  assert.equal(s.capture, 'jump')
  assert.match(s.warning, /Already used/)
  await key(5)
  assert.equal(s.bindings.jump, 10)
  assert.equal(s.keys.jump, 32)
  assert.equal(s.capture, '')
  await key(1)
  await key(1)
  assert.equal(s.page, '')
  assert.equal(s.seconds, 0)
  s = await reload(t)
  assert.equal(s.bindings.jump, 10)
  if (s.pad < 0) await set({ connected: true })
  await t.step(6)
  await key(0)
  assert.equal(s.jumps, 0)
  await timed(t, plan, stick(t, 5))
  s = await t.step(108)
  finish(s, 'pad')
}

async function touch(t, swap) {
  let s = await t.open()
  const f = await fingers(t)
  assert.equal(s.device, 'touch')
  const tap = async (key) => {
    assert(s.buttons[key], key)
    await f.send('touchStart', 8, ...centre(s, key))
    await t.step(2)
    await f.send('touchEnd', 8)
    s = await t.step(3)
  }
  await f.send('touchStart', 7, 0.237, 0.78)
  await f.send('touchMove', 7, ...centre(s, 'jump'))
  s = await t.step(4)
  assert.deepEqual(s.touch, ['move'])
  assert.equal(s.jumps, 0)
  await f.send('touchCancel')
  s = await t.step(4)
  assert.deepEqual(s.touch, [])
  assert.deepEqual(s.stick, [0, 0])
  for (const key of ['pause', 'controls']) await tap(key)
  if (swap) await tap('swap')
  assert.equal(s.options.swap, swap)
  await tap('back')
  await tap('again')
  assert.equal(s.page, '')
  assert.equal(s.seconds, 0)
  assert.equal(centre(s, 'jump')[0] < 0.5, swap)
  assert.equal(centre(s, 'use')[0] < 0.5, swap)
  if (swap) {
    s = await reload(t)
    assert(s.options.swap)
  }
  await timed(t, plan, f.action)
  s = await t.step(108)
  finish(s, 'touch')
  await tap('retry')
  assert.equal(s.stage, 0)
  near(s.best, 368 / 60)
}

async function run(name, fn, opts = {}, init = null) {
  if (process.argv.length > 2 && !process.argv.slice(2).includes(name)) return
  const t = await setup(browser, opts, init)
  console.log(name)
  try {
    await fn(t)
  } finally {
    await t.close()
  }
}

async function recovery(t) {
  const start = await t.open()
  await t.page.keyboard.down('w')
  let s = await t.step(12)
  assert.deepEqual(s.held, ['up'])
  const event = (name) => t.page.evaluate((type) => window.dispatchEvent(new Event(type)), name)
  await event('blur')
  s = await t.step(3)
  assert.equal(s.focused, false)
  assert.equal(s.page, 'Paused')
  assert.equal(s.frozen, true)
  assert.deepEqual(s.held, [])
  assert.equal(s.muted, true)
  const frozen = s.tick
  await t.page.keyboard.up('w')
  await event('focus')
  s = await t.step(3)
  assert.equal(s.tick, frozen)
  assert.equal(s.focused, true)
  assert.equal(s.frozen, true)
  s = await t.press('Escape')
  assert.equal(s.frozen, false)
  s = await t.press('r', 10)
  assert.equal(s.recalls, 1)
  assert.deepEqual(s.held, [])
  near(s.body[2], start.body[2], 0.001)
  await t.page.keyboard.down('w')
  s = await t.step(96)
  await t.page.keyboard.up('w')
  assert.equal(s.wet, true)
  s = await t.step(40)
  assert.equal(s.wet, false)
  assert.equal(s.falls, 1)
  assert.equal(s.stage, 0)
  near(s.body[2], start.body[2], 0.001)
  s = await sequence(t, 'p', 'ArrowUp', 'Enter')
  assert.equal(s.seconds, 0)
  assert.equal(s.recalls, 0)
  assert.equal(s.falls, 0)
  await t.step(6)
  await timed(t, plan.slice(0, 6))
  s = await t.step(12)
  assert.equal(s.stage, 1)
  assert.equal(s.floor, 1)
  s = await t.press('r', 16)
  assert.equal(s.recalls, 1)
  assert.equal(s.stage, 1)
  assert.equal(s.floor, 1)
  assert.equal(s.jumps, 1)
  await t.page.keyboard.down('l')
  s = await t.step(62)
  await t.page.keyboard.up('l')
  assert(Math.abs(s.yaw) > 1)
  const origin = s.body
  s = await sequence(t, 'p', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter')
  assert.equal(s.page, 'Photo mode')
  const tick = s.tick
  for (let n = 1; n <= 7; n++) {
    s = await t.press('e')
    assert.equal(s.photo, n % 7)
    assert.equal(s.tick, tick)
    assert.deepEqual(s.body, origin)
  }
  assert.equal((await t.press('Space')).hidden, true)
  await t.press('Space')
  s = await t.press('Escape')
  assert.equal(s.page, 'Paused')
  assert.equal(s.tick, tick)
  s = await t.press('Escape')
  assert.equal(s.stage, 1)
  assert.equal(s.floor, 1)
  s = await t.press('c', 48)
  assert(Math.abs(s.yaw) < 1)
}

try {
  await run('interrupt', interruptions)
  await run('keyboard', keyboard)
  if (engine === 'chromium') {
    await run('pad', controller, {}, fakeController)
    for (const swap of [false, true]) {
      const [width, height] = swap ? [390, 844] : [844, 390]
      await run(swap ? 'swapped' : 'touch', (t) => touch(t, swap), {
        hasTouch: true,
        isMobile: true,
        viewport: { width, height },
      })
    }
  }
  await run('recovery', recovery)
} finally {
  await browser.close()
}

async function interruptions(t) {
  let s = await t.open()
  for (const key of ['e', 'Space']) {
    await timed(t, plan.slice(0, 3))
    await t.step(49)
    await t.page.keyboard.down(key)
    s = await t.step(1)
    near(s.seconds, 101 / 60)
    assert(!s.notice.startsWith('Get closer'))
    s = await t.press('p')
    assert.equal(s.page, 'Paused')
    await t.page.keyboard.up(key)
    await t.page.keyboard.up('w')
    await t.step(6)
    s = await t.press('p', 8)
    assert.equal(s.stage, 0)
    assert(s.ready)
    assert.equal(s.jumps, 1)
    near(s.seconds, 109 / 60)
    s = await t.press(key)
    if (key === 'e') assert.equal(s.stage, 1)
    else assert.equal(s.jumps, 2)
    s = await sequence(t, 'p', 'ArrowUp', 'Enter')
    assert.equal(s.stage, 0)
    await t.step(6)
  }
  s = await t.press('e', 12)
  assert(!s.notice.startsWith('Get closer'))
  s = await t.step(1)
  assert.match(s.notice, /Get closer/)
  await timed(t, plan.slice(0, 3))
  await t.step(49)
  s = await t.press('e', 1)
  assert(!s.notice.startsWith('Get closer'))
  s = await t.step(3)
  assert.equal(s.stage, 1)
  assert.equal(s.notice, 'CELL SECURED')
  await t.page.keyboard.up('w')
}
