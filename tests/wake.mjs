/** Repeat a view and a manual reversal in a served page and in the local file. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'

const path = (name) => new URL('../' + name, import.meta.url)
const read = async (name) => JSON.parse(await readFile(path(name), 'utf8'))
const served = new URL('wake/', process.env.LAB_URL || 'http://127.0.0.1:4178/').href
const offline = path('skills/realism-lab/scripts/wake.html').href
const tags = Object.keys(await read('web/reed/editions.json'))
const gpu = process.env.LAB_GPU === '1'
const browser = await openBrowser({
  channel: 'chromium',
  args: gpu
    ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const faults = []
const modeNames = ['water', 'cloth', 'camera', 'marker']
const state = (p) => p.evaluate(() => JSON.parse(window.render_game_to_text()))
const draw = (p, ms = 0) => p.evaluate((ms) => window.advanceTime(ms), ms)
const click = async (p, id) => p.locator('#' + id).click()
async function create(url, hash, settings = {}, mock = null) {
  const p = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    acceptDownloads: true,
    reducedMotion: 'reduce',
    ...settings,
  })
  p.setDefaultTimeout(24000)
  if (mock) await p.addInitScript(mock)
  p.on('pageerror', (e) => faults.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('favicon')) faults.push(m.text().slice(0, 300))
  })
  p.on('request', (r) => {
    const u = r.url().split('#')[0]
    if (!/^(blob:|data:)/.test(u) && u !== url) faults.push(u.slice(-120))
  })
  await p.goto(url + '#' + hash)
  await p.waitForFunction(() => document.body.dataset.page === 'wake')
  await p.evaluate(() => document.fonts.ready)
  return p
}
const range = async (p, id, value) =>
  p.locator('#' + id).evaluate((el, v) => {
    el.value = v
    el.dispatchEvent(new Event('input', { bubbles: true }))
  }, String(value))
async function capture(p) {
  const [save] = await Promise.all([p.waitForEvent('download'), click(p, 'save')])
  const bytes = await readFile(await save.path())
  const [w, h] = (await state(p)).image
  assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [w, h])
  assert.equal(bytes.subarray(1, 4).toString(), 'PNG')
  assert.ok(bytes.length > 20000)
  assert.match(save.suggestedFilename(), /^wake-[a-z]+-[AB]-[23]d-[0-8]\.\d{3}\.png$/)
  return bytes
}
function close(a, b, t = 1e-7) {
  assert.ok(Math.abs(a - b) < t, [a, b, t].join(' ~ '))
}
function same(a, b) {
  for (const k of ['opts', 'events', 'time', 'speed', 'orbit', 'language', 'view', 'guide', 'useRMS'])
    assert.deepEqual(a[k], b[k], k)
  for (const k of ['center', 'tip', 'errors', 'rms']) a[k].forEach((v, j) => close(v, b[k][j]))
}
async function test() {
  const p = await create(served, 'ko')
  const start = await state(p)
  assert.equal(start.playing, false)
  assert.equal(start.language, 'ko')
  assert.equal(start.opts.trial, 'water')
  const gl = start.view === '3d'
  if (gpu) assert.ok(gl)
  close(start.errors[0] * 1000, 124.5264, 0.0001)
  assert.ok(start.errors[1] < 1e-7)
  await p.keyboard.press('a')
  const a = await state(p)
  assert.equal(a.opts.fixed, false)
  close(Math.abs(start.center[1] - a.center[1]), a.errors[0])
  await p.keyboard.press('g')
  assert.equal((await state(p)).guide, true)
  if (gl) {
    await draw(p)
    const before = await capture(p)
    await p.keyboard.press('g')
    const clear = await capture(p)
    assert.deepEqual(before, clear)
    await p.keyboard.press('b')
    const after = await capture(p)
    assert.ok(!after.equals(before))
    if (engine === 'chromium') assert.ok(after.length > before.length * 0.35)
    await p.locator('#stage').focus()
    await p.keyboard.press('j')
    await p.keyboard.press('=')
    assert.notDeepEqual((await state(p)).orbit, start.orbit)
    await p.keyboard.press('r')
    assert.deepEqual((await state(p)).orbit, start.orbit)
    await click(p, 'settings')
    await p.locator('[name=quality][value=lite]').check()
    assert.equal((await state(p)).quality, 'lite')
    const reduced = await state(p)
    await p.locator('[name=quality][value=minimal]').check()
    assert.equal((await state(p)).quality, 'minimal')
    assert.deepEqual((await state(p)).errors, reduced.errors)
    await p.locator('[name=quality][value=lite]').check()
    await p.keyboard.press('Escape')
  }
  await click(p, 'use-b')
  await click(p, 'v2')
  await draw(p)
  const side = await state(p)
  assert.equal(side.view, '2d')
  assert.deepEqual(side.tip, start.tip)
  const old = await capture(p)
  await draw(p, 50)
  const fresh = await capture(p)
  assert.ok(!fresh.equals(old))
  await click(p, 'guide')
  await click(p, 'cross')
  await range(p, 'variable', 90)
  assert.equal((await state(p)).opts.angle, 60)
  assert.equal((await state(p)).opts.s, 90)
  await click(p, 'peak')
  const crest = await state(p)
  close(crest.maxima[0], crest.errors[0], 1e-10)
  await click(p, 'clear')
  await range(p, 'seek', 3.25)
  close((await state(p)).time, 3.25)
  await click(p, 'prev')
  await click(p, 'next')
  close((await state(p)).time, 3.25)
  await click(p, 'expand')
  assert.ok((await state(p)).expanded)
  await click(p, 'short-a')
  assert.equal((await state(p)).opts.fixed, false)
  await p.keyboard.press('Escape')
  assert.equal((await state(p)).expanded, false)
  await p.locator('[data-mode=cloth]').click()
  const cloth = await state(p)
  close(cloth.rms[0] * 1000, 81.98979, 0.0001)
  close(cloth.rms[1] * 1000, 16.17691, 0.0001)
  await range(p, 'variable', 0)
  assert.equal((await state(p)).opts.hz, 15)
  await p.locator('[data-mode=camera]').click()
  await range(p, 'variable', 4)
  await range(p, 'seek', 0.833)
  const camera = await state(p)
  assert.equal(camera.opts.rate, 120)
  close(camera.displayed, 100 / 120)
  await click(p, 'next')
  close((await state(p)).displayed, 101 / 120)
  await click(p, 'method')
  assert.ok(await p.locator('#how').isVisible())
  await click(p, 'dismiss')
  await click(p, 'help')
  assert.ok(await p.locator('#ease').isVisible())
  await click(p, 'dismiss')
  await p.locator('[data-mode=marker]').click()
  await range(p, 'seek', 0.9)
  await draw(p)
  const pick = (await state(p)).points[1],
    rect = await p.locator('#ink').boundingBox()
  await p.mouse.click(rect.x + pick[0], rect.y + pick[1])
  assert.equal((await state(p)).marker.selected, 1)
  await draw(p, 103)
  await p.keyboard.press('1')
  await draw(p, 47)
  await p.keyboard.press('3')
  await draw(p, 87)
  const targeted = await state(p)
  assert.deepEqual(targeted.events, [
    [0.9, 1],
    [1.003, 0],
    [1.05, 2],
  ])
  assert.equal(targeted.marker.selected, 2)
  assert.ok(targeted.errors[1] < 1e-10)
  await range(p, 'seek', 0.99)
  await click(p, 'use-b')
  await p.locator('#speed').selectOption('0.25')
  await click(p, 'rms')
  await p.locator('#lang').selectOption('fr')
  await p.locator('[data-pick="0"]').click()
  await draw(p, 42)
  const changed = await state(p)
  assert.deepEqual(changed.events, [
    [0.9, 1],
    [0.99, 0],
  ])
  const file = await create(offline, changed.share.split('#')[1], { reducedMotion: 'no-preference' })
  const copy = await state(file)
  same(changed, copy)
  assert.equal(copy.playing, false)
  await click(file, 'replay')
  assert.deepEqual((await state(file)).events, [])
  await click(file, 'play')
  await file.waitForFunction(
    (t) => JSON.parse(window.render_game_to_text()).time > t + 0.03,
    (await state(file)).time,
  )
  await click(file, 'play')
  assert.equal((await state(file)).playing, false)
  await file.close()
  await p.close()
  return gl
}
async function fallback() {
  const p = await create(
    offline,
    'ko&test=marker&t=2.653&ink=1',
    {
      hasTouch: true,
      viewport: { width: 375, height: 720 },
    },
    () => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (name, ...args) {
        if (name === 'webgl2') return null
        return get.call(this, name, ...args)
      }
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined })
    },
  )
  const view = await state(p)
  assert.ok(view.failed)
  assert.equal(view.view, '2d')
  await click(p, 'v3')
  await draw(p)
  assert.equal((await state(p)).view, '2d')
  const [x, y] = (await state(p)).points[2]
  const box = await p.locator('#stage').boundingBox()
  await p.touchscreen.tap(box.x + x, box.y + y)
  assert.equal((await state(p)).marker.selected, 2)
  await click(p, 'share')
  assert.equal(await p.locator('#result').inputValue(), (await state(p)).share)
  await click(p, 'dismiss')
  await click(p, 'project')
  assert.ok((await p.locator('#result').inputValue()).includes((await state(p)).share))
  await click(p, 'dismiss')
  await p.close()
}

async function historyAndPeaks() {
  const p = await create(offline, 'ko&test=cloth&view=2d&t=3.5&s=62&cross=60')
  await range(p, 'variable', 4)
  assert.equal((await state(p)).opts.hz, 90)
  await p.locator('[data-mode=camera]').click()
  await range(p, 'variable', 0)
  await range(p, 'seek', 6.833)
  await draw(p)
  const first = await state(p)
  assert.equal(first.opts.rate, 12)
  assert.equal(first.opts.hz, 90)
  close(first.displayed, 82 / 12)
  const frame = await capture(p)
  // Retain each control for its own trial. A hidden slider must not drive
  // the decorative attachment in another one.
  await p.locator('[data-mode=cloth]').click()
  assert.equal((await state(p)).opts.hz, 90)
  await range(p, 'variable', 0)
  await p.locator('[data-mode=camera]').click()
  await range(p, 'seek', 6.833)
  await draw(p)
  const again = await state(p)
  assert.equal(again.opts.hz, 15)
  assert.equal(again.opts.rate, 12)
  assert.deepEqual(first.tip, again.tip)
  assert.ok(frame.equals(await capture(p)))
  await p.evaluate(() => {
    location.hash = 'en&test=marker&view=2d&take=a&k=30&t=7.999&path=0-0.7941000-1.7984000-0'
  })
  await p.waitForFunction(() => JSON.parse(render_game_to_text()).events.length === 3)
  await draw(p)
  const prior = await state(p)
  close(prior.errors[0] * 1000, 71.827806, 0.00001)
  close(prior.rms[0], 0)
  await click(p, 'peak')
  await draw(p)
  const current = await state(p)
  close(current.time, 8)
  close(current.errors[0] * 1000, 72.15986, 0.00001)
  close(current.maxima[0], current.errors[0])
  assert.ok(Number(await p.locator('#summit').getAttribute('cy')) < 10)
  const a = await capture(p)
  await click(p, 'use-b')
  await draw(p)
  const b = await capture(p)
  assert.ok(!a.equals(b), 'the marker must be visible in a saved focus comparison')
  await click(p, 'settings')
  await p.locator('#save-lines').check()
  await click(p, 'dismiss')
  await draw(p)
  const annotated = await capture(p)
  assert.ok(!b.equals(annotated))
  assert.equal((await state(p)).guide, false)
  await click(p, 'guide')
  await draw(p)
  assert.ok(annotated.equals(await capture(p)))
  await p.close()
}

async function contextLoss() {
  const p = await create(served, 'en&test=cloth&t=3.41')
  const lost = await p.evaluate(() => {
    const gl = document.getElementById('scene').getContext('webgl2')
    window.lose = gl?.getExtension('WEBGL_lose_context')
    window.lose?.loseContext()
    return !!window.lose
  })
  if (lost) {
    await p.waitForFunction(() => JSON.parse(render_game_to_text()).ctxLost)
    assert.equal((await state(p)).view, '2d')
    await p.evaluate(() => {
      location.hash = 'ko&test=cloth&t=3.41'
    })
    await p.waitForFunction(() => JSON.parse(render_game_to_text()).language === 'ko')
    await draw(p)
    assert.equal((await state(p)).view, '2d')
    assert.ok(await p.locator('#plane').isVisible())
    await click(p, 'use-a')
    await draw(p, 70)
    const a = await state(p)
    assert.equal(a.opts.fixed, false)
    await p.evaluate(() => window.lose.restoreContext())
    await p.waitForFunction(() => !JSON.parse(render_game_to_text()).ctxLost)
    await click(p, 'v3')
    await draw(p)
    const b = await state(p)
    assert.equal(b.view, '3d')
    assert.deepEqual(b.errors, a.errors)
    assert.deepEqual(b.tip, a.tip)
    close(b.time, 3.48)
  }
  await p.close()
  return lost
}

async function editions() {
  const p = await create(offline, 'en&view=2d&t=.28')
  const sizes = [
    [320, 663],
    [375, 812],
    [480, 730],
    [645, 812],
    [901, 729],
    [1024, 768],
    [1366, 768],
    [1660, 922],
  ]
  for (const tag of tags) {
    const words = await read('web/wake/words/' + tag + '.json')
    await p.locator('#lang').selectOption(tag)
    assert.equal((await state(p)).language, tag)
    assert.equal(await p.locator('html').getAttribute('lang'), tag)
    assert.equal(
      await p.getAttribute('#home', 'href'),
      'https://dlcksghl159.github.io/realism-lab/' + (tag === 'en' ? '' : 'index.' + tag + '.html'),
    )
    for (const [w, h] of sizes) {
      await p.setViewportSize({ width: w, height: h })
      const violations = await p.evaluate(
        ({ words, modeNames }) => {
          const el = (s) => document.querySelector(s)
          const errors = []
          function test(condition, note) {
            if (!condition) errors.push(note)
          }
          function boxes(select, why) {
            const list = [...document.querySelectorAll(select)].filter((el) => el.offsetWidth)
            for (const [j, button] of list.entries()) {
              const box = button.getBoundingClientRect()
              test(box.width > 21 && box.height >= 23, why + ' tiny ' + button.id)
              test(button.scrollWidth <= button.clientWidth + 2, why + ' text spills ' + button.id)
              for (const other of list.slice(0, j)) {
                const b = other.getBoundingClientRect()
                const w = Math.min(box.right, b.right) - Math.max(box.left, b.left)
                const h = Math.min(box.bottom, b.bottom) - Math.max(box.top, b.top)
                test(w < 1 || h < 1, why + ' ' + button.id + ' covers ' + other.id)
              }
            }
          }
          for (const name of modeNames) {
            el('[data-mode="' + name + '"]').click()
            test(el('#heading').textContent === words[name + 'Title'], name + ' title')
            test(el('#intro').textContent === words[name + 'Intro'], name + ' intro')
            test(el('#a-label').textContent === words[name + 'A'], name + ' A')
            test(el('#b-label').textContent === words[name + 'B'], name + ' B')
            test(document.documentElement.scrollWidth <= innerWidth, name + ' horizontal scroll')
            boxes('header button,header .brand,header .selection', name + ' header')
            boxes('#movie button,#transport input,#transport .selection', name + ' scene')
            boxes('aside button,aside input[type=range]', name + ' lab')
            test(!el('#replay').offsetWidth, name + ' saved marker')
            test(
              ![...document.querySelectorAll('button')].some(
                (b) => !b.textContent.trim() && !b.getAttribute('aria-label'),
              ),
              name + ' unnamed',
            )
          }
          return errors
        },
        { words, modeNames },
      )
      assert.deepEqual(violations, [], tag + ' ' + w + ' ' + JSON.stringify(violations.slice(0, 6)))
    }
    await click(p, 'method')
    assert.equal(await p.locator('#explain').textContent(), words.markerMethod)
    await click(p, 'dismiss')
    await click(p, 'help')
    assert.equal(await p.locator('#legend').textContent(), words.markerLegend)
    await click(p, 'dismiss')
  }
  await p.close()
  return sizes.length * modeNames.length * tags.length
}
try {
  const gl = await test()
  await fallback()
  await historyAndPeaks()
  const restore = gl && (await contextLoss())
  const n = await editions()
  assert.deepEqual(faults, [])
  console.log(
    engine,
    'Wake',
    gl ? '3D + 2D' : '2D',
    'loss/restore',
    restore,
    n,
    'layouts, annotated and clean export, hidden controls, end peaks and offline replay',
  )
} finally {
  await browser.close()
}
