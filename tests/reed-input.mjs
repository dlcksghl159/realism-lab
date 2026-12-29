import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
import { initialLens } from '../web/reed/camera.mjs'
const site = new URL('reed/?test', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const hardware = process.env.LAB_GPU === '1'
const b = await openBrowser(
  hardware
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
)
const errors = []
const { equal: eq, deepEqual: same, ok } = assert
const near = (a, b, tol = 1e-6) => ok(Math.abs(a - b) < tol, [a, b].join(' ≠ '))
async function start(opts = {}) {
  const p = await b.newPage({ viewport: { width: 848, height: 520 }, ...opts })
  p.setDefaultTimeout(35000)
  p.on('pageerror', (e) => errors.push(e.message))
  await p.addInitScript(() => {
    window.joy = null
    Object.defineProperty(navigator, 'getGamepads', {
      value() {
        if (window.joy === 'deny') throw Error('Denied')
        return window.joy ? [joy] : []
      },
    })
  })
  await p.goto(site.href)
  await p.waitForFunction(() => window.render_game_to_text)
  const state = () => p.evaluate(() => JSON.parse(render_game_to_text()))
  const pose = async () => (await state()).pose
  const key = (k) => p.keyboard.press(k)
  const click = (id) => p.locator('#' + id).click()
  const step = (ms = 0) => p.evaluate((ms) => advanceTime(ms), ms)
  const settle = () => p.waitForFunction(() => !JSON.parse(render_game_to_text()).storage.active)
  const event = (type) => p.evaluate((type) => window.dispatchEvent(new Event(type)), type)
  return { p, state, pose, key, click, step, settle, event }
}
async function keys() {
  const { p, state, pose, key, click, step, settle, event } = await start()
  const initial = await pose()
  await key('p')
  await key('t')
  await step()
  near((await state()).time, 0.65)
  await p.keyboard.down('ArrowRight')
  await step(200)
  near((await pose()).yaw - initial.yaw, 1.5)
  await p.keyboard.down('Shift')
  await step(200)
  near((await pose()).yaw - initial.yaw, 1.995)
  await p.keyboard.up('Shift')
  await event('blur')
  await step(700)
  await p.keyboard.up('ArrowRight')
  await event('focus')
  await step(100)
  near((await pose()).yaw - initial.yaw, 1.995)
  await key('r')
  await step()
  near((await pose()).yaw, initial.yaw)
  await key('+')
  await step()
  near((await pose()).lens, initialLens * 1.17)
  await key('-')
  await step()
  near((await pose()).lens, initialLens)
  await key('g')
  await key('p')
  await key('s')
  await step(800)
  let s = await state()
  near(s.time, 0.85)
  ok(s.grid && s.slow && !s.still)
  await key('j')
  await step(2000)
  eq((await state()).dialog, 'journal')
  near((await state()).time, 0.85)
  await p.locator('[data-entry="landing"]').click()
  eq((await state()).goal, 'landing')
  await key('p')
  await key('t')
  await step()
  near((await state()).time, 9.69)
  for (let i = 0; i < 5; i++) await key('.')
  await step()
  near((await state()).time, 9.74)
  await key('Space')
  await settle()
  eq((await state()).result.key, 'landing')
  await key(',')
  await step()
  near((await state()).time, 9.73)
  await key('?')
  eq((await state()).dialog, 'controls')
  await click('steady')
  await click('lite')
  await key('Escape')
  await step()
  s = await state()
  ok(s.still && s.steady && s.lite && s.grid)
  await p.reload()
  await p.waitForFunction(() => window.render_game_to_text)
  s = await state()
  ok(s.steady && s.still && s.grid && s.lite && !s.slow && !s.sound)
  await key('m')
  if (await p.evaluate(() => typeof AudioContext === 'function')) {
    await p.waitForFunction(() => JSON.parse(render_game_to_text()).sound)
    await key('m')
    await p.waitForFunction(() => !JSON.parse(render_game_to_text()).sound)
  } else {
    eq((await state()).sound, false)
    assert.match(await p.innerText('#feedback'), /Sound unavailable/)
  }
  eq((await state()).storage.serial, 0)
  await p.close()
}
async function controller() {
  const { p, state, pose, key, step, settle, event } = await start()
  const pad = async (options = {}, ms = 0) => {
    await p.evaluate(
      ({ opts, ms }) => {
        if (!opts || opts === 'deny') window.joy = opts
        else {
          const { x = 0, y = 0, held = [], r = 0, l = 0, index = 0 } = opts
          window.joy = {
            index,
            connected: true,
            mapping: 'standard',
            axes: [0, 0, x, y],
            buttons: Array.from({ length: 17 }, (_, i) => ({
              pressed: held.includes(i),
              value: i === 6 ? l : i === 7 ? r : +held.includes(i),
            })),
          }
        }
        advanceTime(ms)
      },
      { opts: options, ms },
    )
  }
  const tap = async (n) => {
    await pad({ held: [n] })
    await pad()
  }
  await key('p')
  const base = await pose()
  await pad({ x: 0.85, held: [0] })
  await pad({ x: 0.85, held: [0] }, 100)
  same(await pose(), base)
  eq((await state()).storage.serial, 0)
  await pad()
  await pad({ x: 0.1, y: 0.09 })
  await pad({}, 300)
  same(await pose(), base)
  await pad({ x: 1 })
  await pad({ x: 1 }, 200)
  near((await pose()).yaw - base.yaw, 7.5 * 1.46 * 0.2)
  await pad(null)
  const after = await pose()
  await step(1000)
  same(await pose(), after)
  await pad({ x: -1, held: [0] }, 40)
  await pad({ x: -1, held: [0] }, 300)
  same(await pose(), after)
  await pad()
  await pad({ r: 0.71 }, 90)
  ok((await pose()).lens > base.lens)
  await tap(10)
  near((await pose()).lens, base.lens)
  await tap(2)
  eq((await state()).mode, 'pad')
  await tap(11)
  await tap(5)
  near((await state()).time, 0.66)
  await tap(4)
  near((await state()).time, 0.65)
  await pad({ held: [0] })
  await pad({ held: [0] }, 140)
  await settle()
  eq((await state()).storage.serial, 1)
  await pad()
  await tap(9)
  eq((await state()).dialog, 'journal')
  await tap(15)
  ok(await p.locator('#book [data-entry="portrait"]').evaluate((e) => document.activeElement === e))
  await tap(0)
  eq((await state()).dialog, 'journal')
  await pad({ held: [1] })
  await pad({ held: [0] }, 200)
  await step(20)
  eq((await state()).dialog, null)
  await settle()
  eq((await state()).storage.serial, 1)
  await pad()
  await tap(8)
  eq((await state()).dialog, 'controls')
  await tap(1)
  eq((await state()).dialog, null)
  await pad({ x: 1 })
  await event('blur')
  await step(900)
  await event('focus')
  const fixed = await pose()
  await pad({ x: 1 }, 400)
  await pad({ x: 1 }, 400)
  same(await pose(), fixed)
  await pad('deny')
  await pad(null)
  await p.close()
}
async function pointer() {
  const { p, pose, key, step, state, settle } = await start()
  await key('p')
  const base = await pose()
  await p.mouse.move(440, 220)
  await p.mouse.down()
  await p.mouse.move(525, 240, { steps: 4 })
  await p.mouse.up()
  await step()
  const offset = await pose()
  ok(offset.yaw < base.yaw && offset.pitch < base.pitch)
  await p.mouse.move(325, 210)
  await step()
  same(await pose(), offset)
  await p.locator('#scene').dispatchEvent('wheel', { deltaY: -110, deltaMode: 0 })
  await step()
  ok((await pose()).lens > base.lens)
  await key('r')
  await step()
  await p.locator('#find').click()
  await key('Space')
  await settle()
  eq((await state()).storage.serial, 1)
  await p.close()
}
async function touch() {
  const { p, pose, step, state, settle } = await start({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  })
  const cd = await p.context().newCDPSession(p)
  const drag = (type, ...points) =>
    cd.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([id, x, y]) => ({ id, x, y })),
    })
  await p.locator('#pause').tap()
  await step()
  eq((await state()).mode, 'touch')
  const base = await pose()
  await drag('touchStart', [1, 155, 422], [2, 235, 422])
  await drag('touchMove', [1, 128, 422], [2, 262, 422])
  await step()
  const enlarged = await pose()
  ok(enlarged.lens > base.lens * 1.4)
  near(enlarged.yaw, base.yaw)
  near(enlarged.pitch, base.pitch)
  await drag('touchEnd', [2, 262, 422])
  await step()
  const lone = await pose()
  same(lone, enlarged)
  await p.evaluate(() =>
    document.addEventListener(
      'pointermove',
      () => {
        window.moved = true
      },
      { once: true },
    ),
  )
  await drag('touchMove', [1, 136, 426])
  await p.waitForFunction(() => window.moved === true)
  await step()
  const moved = await pose()
  ok(Math.abs(moved.yaw - lone.yaw) < 0.45 && moved.yaw !== lone.yaw)
  await drag('touchEnd')
  await step(300)
  same(await pose(), moved)
  await p.locator('#snap').tap()
  await settle()
  eq((await state()).storage.serial, 1)
  await p.locator('#help').tap()
  await p.locator('#home').tap()
  await step()
  near((await pose()).lens, initialLens)
  await p.close()
}
try {
  await keys()
  await controller()
  await pointer()
  if (engine === 'chromium') await touch()
  same(errors, [])
  console.log(
    engine,
    'focus, frozen timeline, settings, keyboard, mouse, synthetic standard controller' +
      (engine === 'chromium' ? ', two contacts and one-finger lift' : ''),
  )
} finally {
  await b.close()
}
