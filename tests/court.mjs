/** Drive the shipped page, including the menus that load before the renderer. */
import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { engine, openBrowser } from './engines.mjs'

const base = (process.env.LAB_URL || 'http://127.0.0.1:4178/') + 'court/'
const dir = new URL('../.local/qa/court/' + engine + '/', import.meta.url)
await mkdir(dir, { recursive: true })
const soft = process.argv.includes('--software')
const smoke = soft || process.argv.includes('--smoke')
const browser = await openBrowser(
  soft
    ? { args: ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'] }
    : {
        channel: 'chromium',
        args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
      },
)
let p
const problems = []
const path = (f) => fileURLToPath(new URL(f, dir))
const snap = (name) => p.screenshot({ path: path(name + '.png') })
const step = async (ms = 0) =>
  p.evaluate(async (ms) => {
    await window.advanceTime(ms)
    return JSON.parse(window.render_game_to_text())
  }, ms)
const read = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
const key = (k) => p.keyboard.press(k)
const back = () => key('Escape')
const find = (q) => p.locator(q + ':visible').first()
const click = (q) => find(q).click()
const act = (k) => click('button[data-do="' + k + '"]')
const option = (k) => click('button[data-option="' + k + '"]')
const start = (k) => click('#title [data-mode="' + k + '"]')
const panel = async (k) => assert.equal((await read()).panel, k)
const mode = async (k) => assert.equal((await read()).mode, k)
const stage = async (page) => assert.equal((await read()).stage, page)
const seek = async (target) => {
  await p.locator('#cursor').evaluate((node, n) => {
    node.value = n
    node.dispatchEvent(new Event('input'))
  }, target)
  return step()
}
const size = async (width, height) => {
  await p.setViewportSize({ width, height })
  return step()
}
const pad = async (buttons = [], axes = [], ms = 0) => {
  await p.evaluate(
    ([buttons, axes]) => {
      window.fixture = buttons ? { buttons, axes } : null
    },
    [buttons, axes],
  )
  return step(ms)
}
function gamepad() {
  window.fixture = null
  Object.defineProperty(navigator, 'getGamepads', {
    value: () => {
      if (!window.fixture) return []
      const { axes, buttons } = window.fixture
      return [
        {
          index: 1,
          connected: true,
          mapping: 'standard',
          axes: [0, 1, 2, 3].map((i) => axes[i] || 0),
          buttons: Array.from({ length: 17 }, (_, i) => ({
            pressed: buttons.includes(i),
            value: +buttons.includes(i),
          })),
        },
      ]
    },
  })
}
async function open(options = {}, init = gamepad, negative = false) {
  if (p) await p.close()
  p = await browser.newPage({ viewport: { width: 1280, height: 720 }, ...options })
  p.setDefaultTimeout(35000)
  p.on('pageerror', (e) => problems.push(e.stack))
  p.on('console', (m) => {
    if (m.type() === 'error' && !negative) problems.push(m.text())
  })
  p.on('response', (r) => {
    if (r.status() >= 400 && !negative) problems.push(r.url() + ' ' + r.status())
  })
  if (init) await p.addInitScript(init)
  await p.goto(base, { timeout: 95000 })
  await p.evaluate(() => document.fonts.ready)
  const s = await step()
  assert(!s.failed && !s.ready && s.stage === 'title')
  const paths = await p.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name))
  assert(
    !paths.some((url) => url.includes('/gear/') || url.includes('/small/') || url.endsWith('/arena.js')),
  )
  return s
}
async function noClip(tag) {
  assert.deepEqual(
    await p.evaluate(() => {
      const scope = document.querySelector('[data-scope]:not([hidden])')
      const els = Array.from(
        scope.querySelectorAll('button,input,.stamp,#moment,#ticker,#advice,#headline,#caption,#coach'),
      )
      return els
        .filter((q) => {
          if (!q.getClientRects().length) return false
          const b = q.getBoundingClientRect()
          const range = document.createRange()
          range.selectNodeContents(q)
          const invalid = (c) =>
            c.left < -1 || c.top < -1 || c.bottom > innerHeight + 1 || c.right > innerWidth + 1
          return (
            invalid(b) ||
            [...range.getClientRects()].some((r) => r.width > 1 && r.height > 1 && invalid(r))
          )
        })
        .map((q) => [
          q.id || q.dataset.do || q.dataset.mode || q.className,
          q.clientWidth,
          q.scrollWidth,
        ])
    }),
    [],
    tag,
  )
}
async function remap() {
  await open({ reducedMotion: 'reduce' })
  await snap('title')
  await noClip('Title')
  await key('ArrowDown')
  await key('ArrowUp')
  assert.equal(await p.locator('button.current').getAttribute('data-mode'), 'lesson')
  await act('settings')
  await act('controls')
  await act('keys')
  await click('[data-action="ward"]')
  await key('ArrowLeft')
  await panel('assign')
  assert.match(await p.locator('#bindStatus').textContent(), /reserved/)
  await key('j')
  await panel('swap')
  await back()
  await panel('keys')
  assert.equal((await read()).settings.keys.ward, 'KeyK')
  await click('[data-action="ward"]')
  await key('j')
  await act('swap')
  await panel('keys')
  let s = await read()
  assert.equal(s.settings.keys.ward, 'KeyJ')
  assert.equal(s.settings.keys.slash, 'KeyK')
  await back()
  await act('pad')
  await pad()
  await pad()
  await click('[data-action="slip"]')
  await pad()
  await pad([3])
  await panel('pad')
  assert.equal((await read()).settings.pad.slip, '3')
  await pad()
  await back()
  await back()
  await act('hearing')
  await option('guide')
  await back()
  await act('display')
  await option('outline')
  await back()
  await back()
  await stage('title')
  await p.reload()
  s = await step()
  assert.equal(s.settings.keys.slash, 'KeyK')
  assert.equal(s.settings.pad.slip, '3')
  assert(s.settings.values.guide && s.settings.values.outline)
  console.log(engine, 'no initial arena fetch, key swap, pad rebind and saved preferences')
}
async function firstLoad() {
  let serve
  const block = new Promise((resolve) => {
    serve = resolve
  })
  const coming = p.waitForRequest('**/court/arena.js*')
  await p.route('**/court/arena.js*', async (route) => {
    await block
    await route.continue()
  })
  await start('duel')
  await coming
  await stage('load')
  await back()
  await stage('title')
  await start('lesson')
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  serve()
  const s = await step()
  assert(!s.failed && s.ready)
  assert.equal(s.mode, 'lesson')
  assert.equal(s.tick, 0)
  await panel('pause')
  assert.equal((await step(700)).tick, 0)
  await back()
  await stage('play')
  assert.equal((await read()).video.sparks, false)
  console.log(
    engine,
    'cancelled load, interrupted restart',
    s.video.profile,
    s.video.size,
    s.video.software ? 'software' : '',
  )
}
async function lesson() {
  let s = await step(4000)
  assert.equal(s.tick, 150)
  assert.equal(s.prompt.key, 'ward')
  assert.equal(s.video.outline, true)
  await snap('lesson')
  await key('k')
  s = await step(1500)
  assert.equal(s.tick, 150)
  for (const [keyName, tick, request] of [
    ['j', 185, 'slash'],
    ['k', 448, 'slip'],
    ['Space', 499, 'slash'],
    ['k', 0, null],
  ]) {
    await key(keyName)
    s = await step(4800)
    if (tick) assert.equal(s.tick, tick)
    assert.equal(s.prompt?.key ?? null, request)
  }
  assert.equal(s.status, 'won')
  assert.deepEqual(s.score, [2, 0])
  await panel('result')
  await snap('lesson-result')
  console.log(engine, 'guided fight on remapped keys', s.tick)
}
async function returnTitle() {
  await back()
  await panel('pause')
  await act('home')
  if ((await read()).panel === 'confirm') await act('clear')
  await stage('title')
}
async function retry() {
  await act('duel')
  const s = await step(12000)
  assert.equal(s.status, 'lost')
  await act('take')
  await panel('take')
  await back()
  await panel('result')
  await act('review')
  const at = await step()
  assert.equal(at.tick, 735)
  assert.equal(at.tape.view, 735)
  assert.match(await find('[data-do="take"]').innerText(), /Retry attack/i)
  await act('take')
  await panel('take')
  await back()
  assert.equal((await read()).tick, 735)
  await act('take')
  await act('branch')
  const branch = await step()
  assert.equal(branch.mode, 'practice')
  assert.equal(branch.tick, 646)
  assert.equal(branch.red.action, 'cross')
  assert.deepEqual(branch.score, [0, 0])
  await step(650)
  await key('j')
  assert.equal((await step(500)).parries, 1)
  await returnTitle()
  console.log(engine, 'retry from a loss into a parry')
}
async function review() {
  await start('watch')
  const s = await step(12500)
  assert.equal(s.status, 'won')
  await act('review')
  assert.equal((await step()).tick, 794)
  await act('prev')
  assert.equal((await step()).tick, 766)
  await act('next')
  assert.equal((await step()).tick, 794)
  await seek(186)
  assert.match(await p.locator('#moment').innerText(), /Cut queued/)
  await seek(198)
  assert.match(await p.locator('#moment').innerText(), /Counter.*0.10 s wait/)
  await act('rate')
  await act('film')
  const frame = await step(100)
  assert(frame.tape.playing)
  assert.equal(frame.tick, 210)
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  assert.equal((await step(1000)).tick, 210)
  await seek(183)
  await noClip('Review')
  await snap('parry')
  await act('photo')
  await step()
  await act('subject')
  let shot = (await step()).photo
  assert.equal(shot.subject, 1)
  await key('ArrowLeft')
  assert.notEqual((await step()).photo.angle, shot.angle)
  await p.locator('#zoom').focus()
  await key('ArrowRight')
  assert((await step()).photo.dist > shot.dist)
  await noClip('Photo')
  await snap('heron')
  const filePromise = p.waitForEvent('download')
  await act('save')
  const file = await filePromise
  assert.match(file.suggestedFilename(), /^lacquer-court-183\.png$/)
  const buffer = await readFile(await file.path())
  assert.equal(buffer.toString('hex', 0, 8), '89504e470d0a1a0a')
  assert.deepEqual([buffer.readUInt32BE(16), buffer.readUInt32BE(20)], s.video.size)
  assert(buffer.length > 20000)
  await back()
  await stage('review')
  assert.equal((await step()).tick, 183)
  await back()
  await panel('result')
  assert.equal((await step()).tick, s.tick)
  await act('review')
  await seek(149)
  await act('take')
  await act('branch')
  const replay = await step()
  assert.equal(replay.mode, 'practice')
  assert.equal(replay.tick, 149)
  assert.equal((await step(800)).score[1], 1)
  await returnTitle()
  console.log(engine, 'markers, queued input, photo export and replay branch')
}

async function control() {
  await start('practice')
  await click('[data-pattern="high"]')
  let s = await step(1740)
  assert.equal(s.pattern, 'high')
  assert.equal(s.attack, 'high')
  await p.keyboard.down('w')
  s = await step(88)
  assert.equal(s.axesInput.forward, 1)
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  await p.keyboard.up('w')
  await panel('pause')
  assert.equal((await step(90)).tick, s.tick)
  await back()
  assert.deepEqual((await step(90)).axesInput, { side: 0, forward: 0 })
  await pad()
  s = await pad([3], [0.7, 0], 45)
  assert(s.axesInput.side > 0.35)
  assert.equal(s.device, 'pad')
  assert.equal(s.input.cmd, 'slip')
  await pad([])
  await pad([9])
  await panel('pause')
  await pad([])
  await pad([1])
  await stage('play')
  await pad([])
  await pad([4], [], 55)
  await pad(null)
  await panel('pause')
  await back()
  assert.deepEqual((await step(66)).axesInput, { side: 0, forward: 0 })
  await returnTitle()
  await start('streak')
  assert.equal((await pad([3], [], 45)).input, undefined)
  assert.equal((await pad([3], [], 45)).input, undefined)
  await pad([])
  assert.equal((await pad([3], [], 42)).input.cmd, 'slip')
  await pad([])
  s = await step(6000)
  assert.equal(s.blue.hp, 0)
  assert.equal(s.red.hp, 8)
  await panel('result')
  await act('again')
  assert.equal((await step()).blue.hp, 1)
  await returnTitle()
  console.log(engine, 'fixed pattern, pad axes and disconnect, blur, trial and restart')
}
async function hands() {
  await open({ viewport: { width: 390, height: 844 }, hasTouch: true })
  const tap = (q) => find(q).tap()
  await tap('[data-do="settings"]')
  await act('display')
  await option('large')
  await option('solid')
  await back()
  await act('hearing')
  await option('sound')
  await back()
  await back()
  await tap('#title [data-mode="duel"]')
  let s = await step(1670)
  assert.equal(s.device, 'touch')
  assert(s.touch && !s.settings.values.sound)
  assert.equal(s.cue, 'ward')
  assert(await p.locator('#caption').isVisible())
  assert.equal(s.video.profile, 'Light')
  for (const [w, h] of [
    [320, 568],
    [393, 852],
    [568, 320],
    [667, 375],
    [844, 390],
    [1024, 640],
    [390, 844],
  ]) {
    await size(w, h)
    await noClip('Touch ' + w)
    if (w === 568 || w === 390) await snap('hud-' + w)
  }
  await tap('button[data-key=ward]')
  s = await step(548)
  assert.equal(s.parries, 1)
  assert.equal(s.input.cmd, 'ward')
  await tap('button[data-key=slash]')
  assert.deepEqual((await step(526)).score, [1, 0])
  await tap('[data-do=pause]')
  await tap('[data-do=review]')
  await step()
  for (const [w, h] of [
    [320, 568],
    [568, 320],
    [640, 360],
    [390, 844],
  ]) {
    await size(w, h)
    await noClip('Timeline ' + w)
    if (w === 320) await snap('timeline-' + w)
  }
  await tap('[data-do=photo]')
  await tap('[data-do=subject]')
  for (const [w, h] of [
    [320, 568],
    [568, 320],
    [844, 390],
    [390, 844],
  ]) {
    await size(w, h)
    await noClip('Dials ' + w)
  }
  await back()
  await back()
  await back()
  await stage('play')
  if (engine === 'chromium') {
    const c = await p.context().newCDPSession(p)
    const touch = (type, touchPoints) => c.send('Input.dispatchTouchEvent', { type, touchPoints })
    const middle = async (q, id, f = 0.5) => {
      const b = await p.locator(q).boundingBox()
      return { id, x: b.x + f * b.width, y: b.y + b.height / 2 }
    }
    const stick = await middle('#stick', 1, 0.15)
    await touch('touchStart', [stick])
    const moved = await step(77)
    assert(moved.axesInput.side < -0.5)
    await touch('touchStart', [stick, await middle('button[data-key=slip]', 2)])
    const together = await step(37)
    assert.equal(together.input.cmd, 'slip')
    assert(together.axesInput.side < -0.5)
    await touch('touchCancel', [])
    assert.equal((await step(40)).axesInput.side, 0)
    assert.equal(await p.locator('#actions .held').count(), 0)
    await c.detach()
  }
  await returnTitle()
  await start('lesson')
  await step(3200)
  for (const [w, h] of [
    [320, 568],
    [568, 320],
    [667, 375],
    [844, 390],
    [390, 844],
  ]) {
    await size(w, h)
    await noClip('Lesson ' + w)
    if (w === 320) await snap('lesson-' + w)
  }
  await tap('#answer')
  assert.equal((await step(730)).tick, 185)
  console.log(engine, 'tap controls, mute, captions, large text, rotation and compact lesson')
}
async function scenery() {
  await open({ viewport: { width: 1920, height: 1080 } })
  let previous
  for (const name of ['Small', 'Full']) {
    if (previous) {
      await p.reload()
      await step()
    }
    const requests = []
    const count = (r) => {
      const path = new URL(r.url()).pathname.split('/court/')[1]
      if (/^(small|gear)\//.test(path)) requests.push(path)
    }
    p.on('request', count)
    await act('settings')
    await act('display')
    await option('scenery')
    assert.equal((await read()).settings.values.scenery, name)
    await back()
    await back()
    await start('watch')
    const s = await step(12500)
    assert.equal(s.status, 'won')
    assert.equal(s.video.scenery, name)
    assert.equal(requests.length, name === 'Small' ? 23 : 22)
    for (const k of ['granite-pass', 'pavilion', 'crag', 'terrace', 'timber'])
      assert(requests.includes((name === 'Small' ? 'small/' : 'gear/') + k + '.bin'))
    assert.equal(requests.includes('small/caster.bin'), name === 'Small')
    assert(requests.includes('gear/guards.bin'))
    await act('review')
    const data = [s.tick, s.score, s.tape.events]
    for (const t of [150, 183, 210, 448, 511, 735, 766, 794, 164]) {
      const f = await seek(t)
      assert.equal(f.tick, t)
      data.push([t, f.action, f.blue, f.red, f.score, f.input, f.last, f.tape.events])
    }
    await act('photo')
    await step()
    await act('subject')
    const shot = (await step()).photo
    assert.equal(shot.subject, 1)
    data.push(shot)
    await snap('scenery-' + name)
    if (previous) assert.deepEqual(data, previous)
    previous = data
    p.off('request', count)
  }
  console.log(engine, 'two separate downloads, same nine replay states and camera')
}
async function interrupted() {
  await open(
    {},
    () => {
      Object.defineProperty(window, 'WebGL2RenderingContext', { value: undefined })
    },
    true,
  )
  await start('duel')
  await p.waitForSelector('body[data-sheet="problem"]')
  const s = await read()
  assert(s.failed && !s.ready)
  assert.match(await p.locator('#sheet').innerText(), /WebGL 2/)
  await act('clear')
  await stage('title')
  await act('help')
  await panel('help')
  await back()
  await stage('title')
  console.log(engine, 'missing WebGL routes to help and title')
}
async function minimal() {
  await open()
  await start('duel')
  const s = await step(1668)
  assert.equal(s.cue, 'ward')
  assert.equal(s.stage, 'play')
  if (soft) assert(s.video.software && s.video.profile === 'Light' && s.video.scenery === 'Small')
  await snap('smoke')
  await key('k')
  assert.equal((await step(566)).parries, 1)
  await key('j')
  assert.deepEqual((await step(540)).score, [1, 0])
  console.log(engine, 'smoke', s.video.profile, s.video.size)
}
/* Run the tours */
try {
  if (process.argv.includes('--scenery')) await scenery()
  else if (smoke) await minimal()
  else {
    await remap()
    await firstLoad()
    await lesson()
    await retry()
    await review()
    await control()
    await hands()
    await scenery()
    await interrupted()
  }
  assert.deepEqual(problems, [])
} catch (e) {
  if (p && !p.isClosed()) {
    await snap('problem').catch(() => {})
    const s = await read().catch(() => ({}))
    console.log('At', s.stage, s.panel, s.tick, s.focused, problems.slice(-3))
  }
  throw e
} finally {
  await browser.close()
}
