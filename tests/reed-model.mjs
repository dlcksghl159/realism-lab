/** Check the composed screen as well as the underlying model and UI state. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { engine, openBrowser } from './engines.mjs'

const words = JSON.parse(readFileSync(new URL('../web/reed/words/view.json', import.meta.url)))
const editions = Object.keys(words)
const prefix = new URL('reed/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const resource = (type, lang) => new URL(type + (lang === 'en' ? '' : '.' + lang) + '.html', prefix).href
const path = (lang) => resource('model', lang)
const browser = await openBrowser(
  process.env.LAB_GPU === '1'
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : { channel: 'chromium' },
)
const errors = []
async function open(options = {}) {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 820 },
    reducedMotion: 'reduce',
    ...options,
  })
  page.setDefaultTimeout(21000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (
      /GL_INVALID|[Ss]hader [Ee]rror|OTS parsing error|Failed to decode downloaded font/.test(m.text())
    )
      errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400 && !r.url().includes('favicon')) errors.push(r.status() + ' ' + r.url())
  })
  return page
}
const state = (p) => p.evaluate(() => JSON.parse(render_game_to_text()))
const ready = (p) =>
  p.waitForFunction(
    () => window.render_game_to_text && JSON.parse(render_game_to_text()).phase === 'ready',
  )
const settle = (p) =>
  p.evaluate(async () => {
    await document.fonts.ready
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
  })
async function markup(p, lang) {
  const d = words[lang]
  const info = await p.evaluate(() => ({
    lang: document.documentElement.lang,
    active: document.querySelector('#languages a[aria-current]').lang,
    links: [...document.querySelectorAll('link[rel=alternate]')].map((t) => t.href),
    model: document.getElementById('bird').textContent,
    camera: [...document.querySelectorAll('[data-camera]')].map((a) => a.href),
    film: document.getElementById('watch').href,
    transfer: document.getElementById('engine').href,
    video: document.querySelector('video').src,
    words: [...document.querySelectorAll('[data-word]')].map((t) => [t.dataset.word, t.textContent]),
    size: document.documentElement.scrollWidth - innerWidth,
    labels: [...document.querySelectorAll('[data-label]')].map((t) => [
      t.dataset.label,
      t.getAttribute('aria-label'),
    ]),
    files: [...document.querySelectorAll('[href="kingfisher.glb"][download]')].length,
    poses: [...document.querySelectorAll('[data-pose]')].length,
  }))
  assert.equal(info.lang, lang)
  assert.equal(info.active, lang)
  const camera = new URL(lang === 'en' ? './' : 'index.' + lang + '.html', prefix).href
  assert.deepEqual(info.camera, [camera, camera])
  assert.equal(info.model, d.subject)
  assert.equal(info.files, 2)
  assert.equal(info.poses, 5)
  assert.equal(info.film, resource('film', lang))
  assert.equal(info.transfer, resource('transfer', lang))
  assert.equal(info.video, new URL('return.mp4', prefix).href)
  assert.deepEqual(info.links, editions.map(path))
  for (const [k, v] of info.words) if (k in d && k !== 'loading') assert.equal(v, d[k], lang + ' ' + k)
  for (const [k, v] of info.labels)
    if (k in d && !['run', 'expand'].includes(k)) assert.equal(v, d[k], lang + ' ' + k)
  assert.ok(info.size <= 1, 'overflow ' + lang + ' ' + info.size)
}

async function bare() {
  const p = await open({ javaScriptEnabled: false, viewport: { width: 320, height: 670 } })
  let count = 0
  p.on('request', (req) => {
    if (req.url().endsWith('.glb')) count++
  })
  for (const lang of editions) {
    await p.goto(path(lang))
    await markup(p, lang)
    assert.equal(await p.isVisible('#transport'), false)
    assert.equal(await p.isVisible('#poster'), true)
  }
  assert.equal(count, 0)
  await p.close()
  console.log(engine, '9 static editions with working source and model links')
}

// Read the composited pixels in a fresh 2D surface. A successful draw call
// and a valid GL buffer can still leave an empty background on screen.
async function picture(p) {
  const png = await p.locator('#board').screenshot({ animations: 'disabled' })
  return p.evaluate(
    async (data) => {
      const im = new Image()
      im.src = data
      await im.decode()
      const c = document.createElement('canvas')
      c.width = 320
      c.height = 180
      const x = c.getContext('2d')
      x.drawImage(im, 0, 0, c.width, c.height)
      const a = x.getImageData(50, 0, 220, 180).data
      let orange = 0,
        blue = 0,
        cy = 0
      for (let i = 0; i < a.length; i += 4) {
        const [r, g, b] = [a[i], a[i + 1], a[i + 2]]
        if (r > 102 && r > 1.34 * g && b < 92) {
          orange++
          cy += Math.floor(i / 4 / 220)
        }
        if (b >= 95 && b > 1.48 * r && g > 53) blue++
      }
      return { orange, blue, cy: Math.round(cy / Math.max(1, orange)) }
    },
    'data:image/png;base64,' + png.toString('base64'),
  )
}

async function checkBird(p, tag) {
  await settle(p)
  const result = await picture(p)
  if (result.orange === 0) {
    console.log(
      'No bird',
      tag,
      await state(p),
      await p.evaluate(() => document.getElementById('bird3d').getContext('webgl2').getError()),
    )
    if (process.env.LAB_CONTACT) await p.screenshot({ path: process.env.LAB_CONTACT })
  }
  assert.ok(result.orange > 48 && result.blue > 85, tag + JSON.stringify(result))
  return result
}

async function change(p, lang) {
  await p.click('#languages summary')
  await p.click('#languages a[lang="' + lang + '"]')
  await settle(p)
  assert.equal(p.url(), path(lang))
}

async function live() {
  const p = await open()
  let loads = 0,
    requests = 0
  p.on('request', (r) => {
    if (r.url().endsWith('kingfisher.glb')) requests++
  })
  await p.goto(path('en'))
  await ready(p)
  p.on('load', () => loads++)
  const before = await state(p)
  assert.equal(before.vertices, 204020)
  assert.equal(before.triangles, 171403)
  assert.equal(before.running, false)
  const perched = await checkBird(p, 'First frame ')
  await p.click('[data-pose="2"]')
  const rising = await checkBird(p, 'Lift ')
  assert.ok(
    Math.abs(rising.cy - perched.cy) > 9 || Math.abs(rising.orange - perched.orange) > 50,
    'Lift must change the screen',
  )
  await p.click('#left')
  await p.click('#up')
  await p.click('#plus')
  await p.click('#lock')
  await p.click('[data-layer="clay"]')
  await p.selectOption('#rate', '.125')
  const test = await state(p)
  assert.equal(test.frame, 914)
  assert.equal(test.orbit.pitch, 14)
  assert.equal(test.orbit.yaw, -28)
  assert.ok(test.orbit.zoom > 1.2)
  assert.equal(test.locked, true)
  assert.equal(test.layer, 'clay')
  assert.equal(test.speed, 0.125)
  for (const lang of [...editions.slice(1), 'en']) {
    await change(p, lang)
    await markup(p, lang)
    assert.deepEqual(await state(p), { ...test, language: lang })
    assert.equal(await p.evaluate(() => document.activeElement.tagName), 'SUMMARY')
  }
  assert.equal(loads, 0)
  assert.equal(requests, 1)
  await p.click('[data-layer="color"]')
  await p.click('#lock')
  await p.click('#expand')
  assert.equal((await state(p)).expanded, true)
  await checkBird(p, 'Expanded ')
  await p.keyboard.press('Escape')
  await p.waitForFunction(() => !document.getElementById('wide').hasAttribute('data-open'))
  await checkBird(p, 'After leaving expanded view ')
  assert.equal((await state(p)).frame, 914)
  await p.focus('canvas')
  for (const key of ['r', 'ArrowRight', 'ArrowDown', '=', '.', ',', '.']) await p.keyboard.press(key)
  const after = await state(p)
  assert.equal(after.frame, 915)
  assert.equal(after.orbit.yaw, 9)
  assert.equal(after.orbit.pitch, -8)
  assert.ok(after.orbit.zoom > 1)
  const box = await p.locator('canvas').boundingBox()
  const x = box.x + 0.45 * box.width,
    y = box.y + 0.52 * box.height
  await p.mouse.move(x, y)
  await p.mouse.down()
  await p.mouse.move(x + 65, y + 22, { steps: 3 })
  await p.mouse.up()
  assert.ok((await state(p)).orbit.yaw < after.orbit.yaw - 5)
  await p.focus('#seek')
  await p.keyboard.press('End')
  assert.equal((await state(p)).frame, 1344)
  await p.click('#prev')
  assert.equal((await state(p)).frame, 1343)
  await p.click('#next')
  assert.equal((await state(p)).frame, 1344)
  const frames = await p.evaluate(() => {
    const read = () => JSON.parse(render_game_to_text())
    const run = document.getElementById('play')
    run.click()
    advanceTime(1000)
    const a = read()
    advanceTime(100000)
    const b = read()
    run.click()
    advanceTime(333)
    run.click()
    const c = read()
    return [a.frame, a.running, b.frame, b.running, c.running]
  })
  assert.deepEqual(frames, [15, true, 1344, false, false])
  await p.click('#old')
  await p.click('#try')
  assert.equal((await state(p)).frame, 1113)
  assert.equal((await state(p)).locked, true)
  const freeze = await checkBird(p, 'Light ')
  await p.click('#lock')
  const unlock = await checkBird(p, 'Light follows ')
  assert.equal((await state(p)).locked, false)
  await p.click('[data-layer="normals"]')
  await settle(p)
  const normal = await picture(p)
  assert.notDeepEqual(normal, unlock)
  await p.click('[data-layer="color"]')
  for (const [i, t] of [0, 198, 914, 1084, 1161].entries()) {
    await p.click('[data-pose="' + i + '"]')
    assert.equal((await state(p)).frame, t)
    await checkBird(p, 'Pose ' + i + ' ')
  }
  assert.equal(
    await p.evaluate(() => document.querySelector('canvas').getContext('webgl2').getError()),
    0,
  )
  console.log(engine, 'visible on open and after lift', perched, rising, 'normal check', freeze, unlock)
  console.log(
    engine,
    '9 live languages, 1 download, orbit, keyboard, speed, reverse seeks, presets, layers and expand',
  )
  await p.close()
}

async function fallback() {
  const p = await open({ viewport: { width: 390, height: 800 } })
  let missing = true
  await p.route('**/kingfisher.glb', (route) => (missing ? route.abort() : route.continue()))
  await p.goto(path('fr'))
  await p.waitForFunction(
    () => window.render_game_to_text && JSON.parse(render_game_to_text()).phase === 'fallback',
  )
  assert.equal(await p.isVisible('canvas'), false)
  await p.click('[data-pose="4"]')
  await change(p, 'ko')
  assert.equal(await p.getAttribute('#poster', 'alt'), words.ko.alt4)
  assert.equal(await p.locator('#status').textContent(), words.ko.fallback)
  missing = false
  await p.click('#retry')
  await ready(p)
  assert.equal((await state(p)).frame, 1161)
  await checkBird(p, 'Recovered ')
  await p.close()
  const light = await open({ viewport: { width: 380, height: 680 } })
  await light.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', { value: { saveData: true }, configurable: true })
  })
  let count = 0
  light.on('request', (r) => {
    if (r.url().endsWith('.glb')) count++
  })
  await light.goto(path('ja'))
  await light.waitForFunction(
    () => window.render_game_to_text && JSON.parse(render_game_to_text()).phase === 'ask',
  )
  assert.equal(count, 0)
  await light.click('#retry')
  await ready(light)
  assert.equal(count, 1)
  await light.close()
  console.log(
    engine,
    'Static fallback, failed request, pose retention on retry and opt-in under Save-Data',
  )
}

async function touch() {
  const p = await open({ hasTouch: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
  await p.goto(path('ko'))
  await ready(p)
  const tap = async (query) => p.tap(query)
  await tap('[data-pose="3"]')
  assert.equal((await state(p)).frame, 1084)
  await tap('#next')
  assert.equal(await p.locator('#frame').innerText(), '#1085')
  await tap('#right')
  assert.equal((await state(p)).orbit.yaw, 12)
  await tap('#reset')
  await tap('#expand')
  await checkBird(p, 'Portrait expansion ')
  await p.setViewportSize({ width: 844, height: 390 })
  await checkBird(p, 'Landscape ')
  await tap('#expand')
  await tap('[data-pose="4"]')
  assert.equal((await state(p)).frame, 1161)
  await checkBird(p, 'Landscape after tap ')
  await p.close()
  console.log(engine, 'Touch controls at 2x, portrait and landscape')
}

const sizes = [
  [320, 568],
  [360, 640],
  [390, 844],
  [414, 896],
  [479, 685],
  [480, 620],
  [568, 320],
  [665, 342],
  [700, 540],
  [701, 525],
  [768, 1024],
  [820, 1024],
  [920, 664],
  [1200, 800],
  [1536, 864],
]
async function layout() {
  const p = await open()
  await p.goto(path('en'))
  await ready(p)
  let checks = 0
  for (const [w, h] of sizes) {
    await p.setViewportSize({ width: w, height: h })
    const clipped = await p.evaluate(async (langs) => {
      const find = (q) => document.querySelector(q),
        errors = []
      for (const lang of langs) {
        find('#languages a[lang="' + lang + '"]').click()
        document.documentElement.getBoundingClientRect()
        await document.fonts.ready
        const b = (q) => find(q).getBoundingClientRect()
        const fail = (issue) => errors.push([innerWidth, lang, issue])
        if (document.documentElement.scrollWidth > innerWidth + 1) fail('overflow')
        for (const q of [
          'header',
          'h1',
          '.signature',
          '#transport',
          '.mode',
          '.strip',
          '.clock',
          '.layers',
          '#bird3d',
          '.orbit',
          '.magnify',
          'footer',
        ]) {
          const el = find(q)
          if (el.scrollWidth > el.clientWidth + 2) fail([q, el.scrollWidth, el.clientWidth])
        }
        for (const el of document.querySelectorAll('button,select,input[type=range],header a,summary')) {
          const r = el.getBoundingClientRect()
          if (!r.width || el.closest('#languages div')) continue
          if (r.width < 24 || r.height < 24) fail(['target', el.id || el.textContent, r.width, r.height])
          if (r.left < 0 || r.right > innerWidth + 1) fail(['edge', el.id])
        }
        // The backplate overscans by design. Its foreground must stay inside the board.
        for (const query of ['.magnify', '.orbit', '.signature', '#bird3d']) {
          const box = b(query),
            frame = b('#board')
          if (
            box.left < frame.left - 1 ||
            box.right > frame.right + 1 ||
            box.top < frame.top - 1 ||
            box.bottom > frame.bottom + 1
          )
            fail(['outside', query])
        }
        const touch = (a, b) =>
          a.bottom > b.top + 1 && b.bottom > a.top + 1 && a.right > b.left + 1 && b.right > a.left + 1
        for (const [q, t] of [
          ['.orbit', '.magnify'],
          ['.signature', '.orbit'],
          ['#seek', '.clock'],
          ['.layers', '.fixed'],
          ['#prev', '#next'],
        ]) {
          if (touch(b(q), b(t))) fail(q + ' overlaps ' + t)
        }
        if (b('#seek').width < 90) fail('seek')
      }
      return errors
    }, editions)
    assert.deepEqual(clipped, [])
    checks += editions.length
  }
  await p.close()
  console.log(engine, checks, 'viewer layouts including portrait and landscape')
}

try {
  const choose = process.argv[2]
  for (const [part, fn] of Object.entries({ bare, live, fallback, layout, touch }))
    if (!choose || choose === part) await fn()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
