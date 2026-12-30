/** Test the actual camera, authored translations and migrated journal in a
 * disposable browser context. The controller, old records and delays are fixtures. */
import assert from 'node:assert/strict'
import { measureHud } from '../skills/realism-lab/scripts/landmarks.mjs'
import { mkdir, readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
import { assignments, outcomes, verdict } from '../web/reed/requests.mjs'

const read = async (p) => JSON.parse(await readFile(new URL('../' + p, import.meta.url), 'utf8'))
const tags = Object.keys(await read('web/reed/editions.json'))
const points = await read('studies/reed/field/points.json')
const archived = await read('web/reed/legacy.json')
const copy = {},
  common = {}
for (const tag of tags) {
  copy[tag] = await read('web/reed/field/' + tag + '.json')
  common[tag] = await read('web/reed/words/' + tag + '.json')
}
const folder = new URL('reed/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const route = (tag) => new URL(tag === 'en' ? './' : 'index.' + tag + '.html', folder).href
const film = (tag) => new URL('film' + (tag === 'en' ? '' : '.' + tag) + '.html', folder).href
const browser = await openBrowser(
  process.env.LAB_GPU === '1'
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
)
const problems = []
const open = async (options = {}) => {
  const p = await browser.newPage({ viewport: { width: 852, height: 506 }, ...options })
  p.setDefaultTimeout(46000)
  p.on('pageerror', (e) => problems.push(e.message))
  p.on('request', (r) => {
    const u = new URL(r.url())
    if (/^https?:$/.test(u.protocol) && u.origin !== folder.origin) problems.push(u.origin)
  })
  p.on('response', (r) => {
    if (r.status() >= 400) problems.push([r.status(), r.url()])
  })
  return p
}
const state = (p) => p.evaluate(() => JSON.parse(window.render_game_to_text()))
const idle = (p) => p.waitForFunction(() => !JSON.parse(render_game_to_text()).storage.active)
const key = (p, k) => p.keyboard.press(k)
const click = (p, k) => p.locator(k).click()
const go = (p, tag, query = '?test&sync') => p.goto(route(tag) + query)
async function ready(p) {
  await p.waitForFunction(
    () => window.render_game_to_text || document.body?.dataset.page === 'unavailable',
  )
  assert.equal(await p.locator('body').getAttribute('data-page'), 'camera')
  await p.evaluate(() => document.fonts.ready)
}
const step = (p, t = 0) => p.evaluate((t) => advanceTime(t), t)
const text = (p, selector) => p.locator(selector).textContent()
const href = (p, selector) => p.locator(selector).evaluate((a) => a.href)
const menu = (p, tag) => click(p, '#languages a[lang="' + tag + '"]')
const fingerprint = (p) => p.evaluate(() => document.getElementById('scene').toDataURL())
async function snapAt(p, time) {
  await p.evaluate((time) => {
    const e = document.getElementById('position')
    e.value = time
    e.dispatchEvent(new Event('input'))
    advanceTime(0)
    if (time === 7927) {
      document.getElementById('find').click()
      advanceTime(0)
    }
    document.getElementById('snap').click()
  }, time)
  await idle(p)
  return state(p)
}
async function bare() {
  const p = await open({ javaScriptEnabled: false, viewport: { width: 320, height: 568 } })
  for (const tag of tags) {
    await go(p, tag, '')
    const words = copy[tag]
    const html = await p.evaluate(() => ({
      lang: document.documentElement.lang,
      title: document.title,
      labels: [...document.querySelectorAll('[data-label]')].map((el) => [
        el.dataset.label,
        el.getAttribute('aria-label'),
      ]),
      nav: [...document.querySelectorAll('#wait noscript nav a')].map((el) => [el.lang, el.href]),
      alt: [...document.querySelectorAll('link[rel=alternate]')].map((el) => [
        el.hreflang,
        el.href,
      ]),
      first: document.getElementById('brief').textContent,
      help: document.querySelector('[data-keys=shootHelp] kbd').textContent,
      scroll: document.getElementById('wait').scrollWidth,
    }))
    assert.equal(html.lang, tag)
    assert.equal(html.title, 'Reedlight · ' + words.title)
    assert.equal(html.help, words.space)
    assert.equal(html.first, words.portraitBrief)
    assert.ok(html.scroll <= 321)
    assert.ok(await p.locator('#wait-note').isHidden())
    assert.equal(await href(p, '#wait noscript a[hreflang]:first-child:not([lang])'), film(tag))
    assert.deepEqual(
      html.nav,
      tags.map((t) => [t, route(t)]),
    )
    assert.deepEqual(html.alt, html.nav)
    for (const [k, label] of html.labels)
      assert.equal(label, k === 'language' ? common[tag].language : words[k], tag + '/' + k)
    assert.equal(await href(p, '#watch'), film(tag))
  }
  await p.close()
  console.log(engine, 'static fallback, links and control labels in', tags.length, 'editions')
}
async function fallback() {
  const p = await open({ viewport: { width: 390, height: 680 } })
  await p.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : original.call(this, kind, ...args)
    }
  })
  await go(p, 'es')
  await p.waitForSelector('#fallback:visible')
  assert.equal(await text(p, '#wait-note'), copy.es.webgl)
  await click(p, '#wait [data-language]')
  await menu(p, 'ko')
  assert.equal(await text(p, '#wait-note'), copy.ko.webgl)
  assert.equal(await text(p, '#fallback'), copy.ko.fallback)
  assert.ok(await p.locator('#watch-later').isVisible())
  assert.equal(await href(p, '#watch-later'), film('ko'))
  await p.close()
  console.log(engine, 'language switch with WebGL unavailable')
}
async function positions() {
  // Re-measure the centers and radii used by the layout fixture at three
  // ratios. Each reading belongs to the pose actually scored by the ID pass.
  const p = await open()
  await go(p, 'ko')
  await ready(p)
  await key(p, 'p')
  await step(p)
  let checked = 0,
    worst = 0
  for (const [width, height] of [
    [852, 506],
    [390, 844],
    [640, 640],
  ]) {
    await p.setViewportSize({ width, height })
    await key(p, 'r')
    await step(p)
    for (const time of [100, 1220, 7580, 9741, 7927]) {
      const { goal, points: markers } = points[time]
      const row = await snapAt(p, time)
      assert.equal(row.result.key, goal, [width, height, time, row.result.headline].join(' / '))
      const m = row.metrics,
        short = Math.min(width, height)
      assert.deepEqual([m.width, m.height], [width, height])
      for (const [part, [x, y, r]] of Object.entries(markers)) {
        const point = m[part === 'eye' ? m.eye : part]
        const error = Math.max(
          Math.abs(point.x - width * 0.5 - x * short),
          Math.abs(point.y - height * 0.5 - y * short),
          Math.abs(point.r - r * short),
        )
        worst = Math.max(worst, error)
        assert.ok(error <= 1, JSON.stringify({ width, height, time, part, error }))
        assert.ok(point.inside, part)
        checked++
      }
    }
  }
  await p.close()
  console.log(
    engine,
    checked,
    'landmarks on live photos, maximum coordinate or radius error',
    worst.toFixed(3),
    'px',
  )
}
async function during() {
  const p = await open()
  await go(p, 'ko', '?test&direct#start')
  await ready(p)
  await key(p, 'p')
  await key(p, 'g')
  await key(p, 's')
  await step(p)
  const first = await snapAt(p, 100)
  assert.equal(first.count, 1)
  assert.equal(first.goal, 'flight')
  assert.equal(first.language, 'ko')
  assert.equal(first.result.id, first.frame)
  const pinned = await fingerprint(p)
  const pageCount = await p.evaluate(() => history.length)
  for (const [index, tag] of [...tags, 'en'].entries()) {
    const words = copy[tag]
    await key(p, 'l')
    await step(p, 2600)
    assert.equal((await state(p)).dialog, 'languages')
    await menu(p, tag)
    await step(p)
    const s = await state(p)
    assert.equal(s.language, tag)
    assert.equal(s.dialog, null)
    assert.equal(p.url(), route(tag) + '?test&direct#start')
    assert.equal(await p.evaluate(() => history.length), pageCount)
    assert.equal(s.frame, first.frame, tag + ' redraw on switch ' + (index + 1))
    assert.equal(s.time, first.time)
    assert.deepEqual(s.pose, first.pose)
    assert.deepEqual(s.found, first.found)
    assert.deepEqual(s.result, first.result)
    assert.equal((await fingerprint(p)) === pinned, true, tag + ' render on switch ' + (index + 1))
    for (const name of ['still', 'grid', 'slow']) assert.ok(s[name], name)
    const values = await p.evaluate(() => {
      const id = (k) => document.getElementById(k)
      return {
        heading: id('assignment').textContent,
        sub: id('brief').textContent,
        pause: id('pause').getAttribute('aria-label'),
        title: id('pause').title,
        report: id('feedback').firstChild?.textContent,
        how: id('how').textContent,
        name: id('shot-name').textContent,
        hint: id('details').textContent,
        film: id('watch').href,
        note: id('index').textContent,
        action: id('album').getAttribute('aria-label'),
        mark: document.querySelector('#languages [aria-current]').lang,
        seconds: id('position').getAttribute('aria-valuetext'),
        moment: id('moment').textContent,
        lens: id('lens').getAttribute('aria-valuetext'),
        focal: id('focal').textContent,
        now: id('now').textContent,
        prompt: id('hint').textContent,
        help: document.querySelector('[data-keys=shootHelp] kbd').textContent,
        langs: [...document.querySelectorAll('#languages a')].map((a) => a.lang),
      }
    })
    assert.equal(values.heading, words.flight)
    assert.equal(values.sub, words.flightBrief)
    assert.equal(values.pause, words.resume)
    assert.equal(values.title, words.resume + ' (P)')
    assert.equal(values.report, words.added.replace('{title}', words.portrait))
    assert.ok([words.introMouse, words.introTouch].includes(values.how))
    assert.equal(values.name, words.portrait)
    assert.ok(values.hint.endsWith(words.portraitHint))
    assert.equal(values.film, film(tag))
    assert.equal(values.mark, tag)
    assert.equal(values.note, words.note.replace('{n}', '02'))
    assert.equal(values.action, words.albumCount.replace('{count}', '1 / 3'))
    const n = Intl.NumberFormat(tag, { minimumFractionDigits: 3 }).format(0.1)
    const mm = String(Math.round(first.pose.lens))
    assert.equal(values.seconds, words.seconds.replace('{n}', n))
    assert.equal(values.moment, words.unitTime.replace('{n}', n))
    assert.equal(values.lens, words.millimeters.replace('{n}', mm))
    assert.equal(values.focal, words.unitLens.replace('{n}', mm))
    assert.equal(values.now, words.paused)
    assert.equal(values.prompt, words.wider)
    assert.equal(values.help, words.space)
    assert.deepEqual(values.langs, tags)
  }
  // Dismissing the menu by keyboard must still allow an immediate shutter.
  await key(p, 'l')
  await key(p, 'ArrowRight')
  await key(p, 'Escape')
  await key(p, 'Space')
  await idle(p)
  const second = await state(p)
  assert.equal(second.storage.serial, 2)
  assert.equal(second.result.id, first.frame)
  await step(p, 2351)
  assert.equal(await text(p, '#feedback'), '')
  await key(p, 'p')
  await step(p, 340)
  const before = await state(p)
  await key(p, 'l')
  await step(p, 3000)
  await key(p, 'End')
  await key(p, 'Enter')
  assert.equal((await state(p)).language, 'fr')
  assert.equal((await state(p)).time, before.time)
  await step(p, 40)
  assert.ok(Math.abs((await state(p)).time - before.time - 0.01) < 0.0001)
  await p.close()
  console.log(
    engine,
    'frame, pose, verdict, grid, speed, input, time, URL and status stay in sync across ten switches',
  )
}
async function frames() {
  // Time and camera stay fixed through UI changes. A new frame is necessary
  // even at the same aspect or resolution when the underlying targets change.
  const p = await open({ viewport: { width: 640, height: 400 } })
  await go(p, 'en')
  await ready(p)
  const first = await state(p)
  const pinned = await fingerprint(p)
  let frame = first.frame
  async function check(reason, draws = 1) {
    await step(p)
    const s = await state(p)
    frame += draws
    assert.equal(s.frame, frame, reason)
    return s
  }
  await key(p, 's')
  await check('speed indicator', 0)
  assert.equal(await text(p, '#now'), copy.en.quarter)
  await key(p, 'g')
  await key(p, 'p')
  assert.ok((await check('guides and freeze', 0)).grid)
  assert.equal(await text(p, '#now'), copy.en.paused)
  assert.ok((await fingerprint(p)) === pinned)

  await key(p, '.')
  const moved = await check('timeline')
  assert.notEqual(moved.time, first.time)
  assert.deepEqual(moved.pose, first.pose)
  assert.ok((await fingerprint(p)) !== pinned)
  await key(p, 'f')
  const aimed = await check('aim')
  assert.notEqual(aimed.pose.yaw, moved.pose.yaw)
  await key(p, '=')
  const zoomed = await check('lens')
  assert.notEqual(zoomed.pose.lens, aimed.pose.lens)
  for (const lite of [true, false]) {
    await key(p, '/')
    await click(p, '#lite')
    await key(p, 'Escape')
    const quality = await check('quality at constant resolution')
    assert.equal(quality.lite, lite)
    assert.deepEqual(quality.buffer, first.buffer)
  }
  await p.setViewportSize({ width: 704, height: 440 })
  const resized = await check('same aspect, different size')
  assert.deepEqual(resized.buffer, [704, 440])
  assert.equal(resized.pose.aspect, first.pose.aspect)
  // Simulate moving a paused window between displays without a resize event.
  await p.evaluate(() => {
    Object.defineProperty(window, 'devicePixelRatio', { value: 1.25, configurable: true })
  })
  assert.deepEqual((await check('density only')).buffer, [880, 550])
  await p.evaluate(() => window.dispatchEvent(new Event('blur')))
  await check('away', 0)
  await p.evaluate(() => window.dispatchEvent(new Event('focus')))
  await check('return to camera')
  await check('idle after focus', 0)
  await p.close()
  console.log(engine, 'preserved UI frame, time, aim, lens, quality, size, density and focus')
}
function storage(prepare) {
  return new Promise((resolve, reject) => {
    const r = indexedDB.open('realism-lab-reedlight', 1)
    r.onerror = () => reject(r.error)
    r.onsuccess = () => {
      const db = r.result
      const tx = db.transaction('shots', prepare ? 'readwrite' : 'readonly')
      const store = tx.objectStore('shots')
      const read = store.openCursor()
      const records = []
      read.onsuccess = () => {
        const cursor = read.result
        if (!cursor) return
        const { code, ...original } = cursor.value
        // Convert the isolated test fixture to the pre-language journal schema.
        if (prepare) {
          const [oldTitle, oldHint] = prepare[code]
          original.headline = oldTitle
          original.hint = oldHint
          cursor.update(original)
        }
        records.push([
          cursor.key,
          code || '',
          original.headline,
          original.hint,
          original.time,
          original.png.byteLength,
          crypto.subtle.digest('SHA-256', original.png).then((bytes) => [...new Uint8Array(bytes)]),
        ])
        cursor.continue()
      }
      tx.onerror = () => reject(tx.error)
      tx.oncomplete = () => {
        db.close()
        resolve(Promise.all(records.map((record) => Promise.all(record))))
      }
    }
  })
}
async function legacy() {
  const p = await open()
  await go(p, 'en')
  await ready(p)
  await key(p, 'p')
  await step(p)
  for (const t of [100, 7580, 9741, 7927, 7750]) {
    if (t === 7750) {
      await p.evaluate(() => {
        const el = document.getElementById('position')
        el.value = 7750
        el.dispatchEvent(new Event('input'))
        advanceTime(0)
        document.getElementById('find').click()
        advanceTime(0)
      })
    }
    await snapAt(p, t)
  }
  const before = await p.evaluate(storage, archived)
  assert.equal(before.length, 5)
  const old = before.map(([k, , ...rest]) => [k, '', ...rest])
  const verdictId = before.find((t) => t[0] === 'last')[1]
  assert.equal(verdictId, 'submerged')
  await go(p, 'ko')
  await ready(p)
  assert.equal((await state(p)).found.length, 4)
  await click(p, '#album')
  assert.equal(await text(p, '#shot-name'), copy.ko[verdictId])
  assert.ok((await text(p, '#details')).endsWith(copy.ko[verdictId + 'Hint']))
  for (const entry of assignments) {
    await click(p, '[data-entry="' + entry.key + '"]')
    assert.equal(await text(p, '#shot-name'), copy.ko[entry.key])
  }
  await click(p, '#forget')
  assert.equal(await text(p, '#forget'), copy.ko.question)
  await key(p, 'l')
  await menu(p, 'de')
  assert.equal(await text(p, '#forget'), copy.de.clear)
  await click(p, '#forget')
  assert.equal(await text(p, '#forget'), copy.de.question)
  assert.equal((await state(p)).found.length, 4)
  for (const tag of tags) {
    await key(p, 'l')
    await menu(p, tag)
    assert.equal((await state(p)).dialog, 'journal')
    assert.equal(await text(p, '#shot-name'), copy[tag].splash)
    assert.ok((await text(p, '#details')).endsWith(copy[tag].splashHint))
    assert.equal(await text(p, '#summary'), copy[tag].done)
    assert.equal(await text(p, '#privacy'), copy[tag].privacy)
    assert.equal(await text(p, '#forget'), copy[tag].clear)
  }
  assert.deepEqual(await p.evaluate(storage, false), old)
  await p.close()
  assert.equal(new Set(Object.values(archived).map((pair) => JSON.stringify(pair))).size, 22)
  for (const code of Object.keys(archived)) {
    assert.ok(outcomes.includes(code))
    const [headline, hint] = archived[code]
    const original = { headline, hint }
    assert.equal(verdict(original), code)
  }
  assert.equal(verdict({ headline: 'archived', hint: '' }), null)
  console.log(
    engine,
    'old journal, 22 recorded explanations, entry choice and canceling a pending delete',
  )
}

async function print() {
  const p = await open()
  await go(p, 'ko')
  await ready(p)
  await key(p, 'p')
  await step(p)
  for (const t of [100, 7580, 9741, 7927]) await snapAt(p, t)
  await click(p, '#album')
  await p.evaluate(() => {
    const ctx = CanvasRenderingContext2D.prototype
    const fill = ctx.fillText,
      decode = HTMLImageElement.prototype.decode
    window.printed = []
    ctx.fillText = function (t, x, y, ...args) {
      if (this.canvas.width === 2370)
        window.printed.push([t, x, y, this.measureText(t).width, this.textAlign])
      return fill.call(this, t, x, y, ...args)
    }
    HTMLImageElement.prototype.decode = async function () {
      if (!window.blockedOnce && this.src.startsWith('blob:')) {
        window.blockedOnce = true
        await new Promise((ok) => (window.continueSheet = ok))
      }
      return decode.call(this)
    }
  })
  let current = 'ko'
  for (const tag of ['ko', 'fr', 'zh-Hant', 'de', 'pt-BR', 'ja', 'es', 'zh-Hans', 'en']) {
    if (tag !== current) {
      await key(p, 'l')
      await menu(p, tag)
    }
    current = tag
    await p.evaluate(() => (window.printed = []))
    const saved = p.waitForEvent('download')
    await click(p, '#sheet')
    if (tag === 'ko') {
      await p.waitForFunction(() => window.continueSheet)
      assert.ok(await p.locator('#forget').isDisabled())
      await key(p, 'l')
      await menu(p, 'fr')
      assert.ok(await p.locator('#sheet').isDisabled())
      await p.evaluate(() => window.continueSheet())
      current = 'fr'
    }
    const file = await saved
    const png = await readFile(await file.path())
    assert.equal(file.suggestedFilename(), 'reedlight-journal.png')
    assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a')
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [2370, 2020])
    if (process.env.LAB_SHEETS)
      await file.saveAs(process.env.LAB_SHEETS + '/journal-' + tag + '.png')
    const labels = await p.evaluate(() => window.printed)
    const printed = labels.map((row) => row[0])
    assert.equal(labels.length, 16)
    assert.equal(printed[1], 'ALCEDO ATTHIS     /     ' + copy[tag].sheetTitle)
    for (const { key } of assignments) assert.ok(printed.includes(copy[tag][key]))
    for (const [i, { key }] of assignments.entries()) {
      const name = labels.find((v) => v[0] === copy[tag][key])
      const side = 90 + (i % 2) * 1120,
        end = side + 1070,
        row = 220 + Math.floor(i / 2) * 857 + 710
      const stamp = labels.find(([, x, y]) => x === end && y === row + 63)
      assert.ok(name[1] + name[3] + 18 <= stamp[1] - stamp[3], tag + '/' + key)
      assert.equal(name[2], row + 65)
      assert.ok(stamp[0].includes(copy[tag].unitTime.replace('{n}', '')))
    }
    assert.ok(printed.at(-1).endsWith(tag === 'en' ? '/reed/' : '/reed/index.' + tag + '.html'))
    assert.equal((await state(p)).language, current)
  }
  await p.close()
  console.log(
    engine,
    'nine complete PNG sheets at 2370×2020, plus a switch during the first image decode',
  )
}

async function delay() {
  const p = await open()
  await go(p, 'ja', '?test&direct')
  await ready(p)
  await key(p, 'p')
  await step(p)
  await p.evaluate(() => {
    const native = HTMLCanvasElement.prototype.toBlob
    HTMLCanvasElement.prototype.toBlob = function (done, ...props) {
      if (this.id !== 'scene') return native.call(this, done, ...props)
      native.call(
        this,
        (blob) => {
          window.releasePhoto = () => {
            window.releasePhoto = null
            done(blob)
          }
        },
        ...props,
      )
    }
  })
  const feedback = async () =>
    p.locator('#feedback').evaluate((x) => x.firstChild?.textContent ?? '')
  for (const [n, method] of ['one', 'guide', 'journal'].entries()) {
    if (n === 1) {
      // The previous photo has 50ms left. The delayed one deserves a new timer.
      await step(p, 2300)
      assert.notEqual(await feedback(), '')
    }
    await key(p, 'Space')
    await p.waitForFunction(() => window.releasePhoto)
    if (method === 'guide') await key(p, '/')
    if (method === 'journal') await key(p, 'j')
    await key(p, 'l')
    assert.equal((await state(p)).dialog, 'languages')
    await step(p, 3000)
    await p.evaluate(() => window.releasePhoto())
    await idle(p)
    await step(p, 3600)
    const tag = ['ko', 'de', 'fr'][n]
    await menu(p, tag)
    if (n !== 0) {
      await step(p, 3700)
      await key(p, 'Escape')
    }
    const expected = copy[tag][n === 0 ? 'added' : 'onFile'].replace('{title}', copy[tag].portrait)
    assert.equal((await state(p)).dialog, null)
    assert.equal((await state(p)).count, 1)
    await step(p, n === 0 ? 0 : 2349)
    assert.equal(await feedback(), expected, method + ' / ' + (await feedback()))
    if (n !== 0) {
      await step(p, 2)
      assert.equal(await feedback(), '')
    }
  }
  await p.close()
  console.log(
    engine,
    'delayed receipts get full display time after a language change, including nested dialogs',
  )
}
async function controls() {
  const p = await open()
  await p.addInitScript(() => {
    const joy = {
      index: 0,
      connected: true,
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
    }
    Object.defineProperty(navigator, 'getGamepads', { value: () => [joy] })
    window.tapPad = async (n) => {
      // Wait a frame at rest for an input method switch to arm the controller.
      advanceTime(16)
      joy.buttons[n] = { pressed: true, value: 1 }
      advanceTime(16)
      // The browser flushes the dialog's mutation observer before the next frame.
      await Promise.resolve()
      advanceTime(400)
      joy.buttons[n] = { pressed: false, value: 0 }
      advanceTime(16)
    }
  })
  await go(p, 'en')
  await ready(p)
  await key(p, 'p')
  await step(p)
  const focus = () =>
    p.evaluate(
      () =>
        document.activeElement.lang ||
        document.activeElement.closest('dialog')?.id + ' ' + document.activeElement.className,
    )
  const tap = async (n) => p.evaluate((n) => tapPad(n), n)
  const dialog = async (want) => assert.equal((await state(p)).dialog, want)
  await tap(8)
  await dialog('controls')
  await tap(15)
  assert.match(await focus(), /^manual switch-lang/)
  await tap(0)
  await dialog('languages')
  assert.equal(await focus(), 'en')
  await tap(15)
  assert.equal(await focus(), 'ko')
  await tap(0)
  assert.equal((await state(p)).language, 'ko')
  assert.match(await focus(), /^manual switch-lang/)
  await tap(1)
  await dialog(null)
  assert.equal((await state(p)).count, 0)
  assert.equal(await text(p, '#how'), copy.ko.introPad)
  await tap(9)
  await dialog('journal')
  await key(p, 'l')
  await dialog('languages')
  await tap(1)
  await dialog('journal')
  await tap(9)
  await dialog(null)
  for (const [width, height, cols] of [
    [1000, 600, 3],
    [320, 568, 1],
    [667, 375, 3],
  ]) {
    await p.setViewportSize({ width, height })
    await key(p, 'l')
    await key(p, 'Home')
    await key(p, 'ArrowDown')
    assert.equal(await focus(), tags[cols])
    await key(p, 'ArrowUp')
    assert.equal(await focus(), 'en')
    await key(p, 'ArrowLeft')
    assert.equal(await focus(), 'fr')
    await key(p, 'ArrowRight')
    assert.equal(await focus(), 'en')
    await key(p, 'End')
    assert.equal(await focus(), 'fr')
    await key(p, 'Enter')
    await dialog(null)
    assert.equal((await state(p)).language, 'fr')
    await key(p, 'l')
    await key(p, 'Home')
    await key(p, 'Escape')
    assert.equal((await state(p)).language, 'fr')
    await dialog(null)
  }
  // A pointer choice followed by the shutter shortcut should take a picture.
  await click(p, '#language')
  await menu(p, 'ja')
  await key(p, 'Space')
  await idle(p)
  await dialog(null)
  assert.equal((await state(p)).count, 1)
  await p.close()
  const touch = await open({ viewport: { width: 320, height: 568 }, hasTouch: true })
  await go(touch, 'en')
  await ready(touch)
  const t = async (selector) => touch.locator(selector).tap()
  await t('#language')
  await t('#languages a[lang=fr]')
  assert.equal((await state(touch)).language, 'fr')
  assert.equal(await text(touch, '#how'), copy.fr.introTouch)
  await t('#album')
  await t('#book [data-language]')
  await t('#languages a[lang="pt-BR"]')
  assert.equal((await state(touch)).language, 'pt-BR')
  assert.equal((await state(touch)).dialog, 'journal')
  await t('#book .primary.close')
  assert.equal((await state(touch)).dialog, null)
  await t('#snap')
  await idle(touch)
  assert.equal((await state(touch)).count, 1)
  await touch.close()
  console.log(
    engine,
    'touch, pointer, keyboard and a simulated standard gamepad, including nested focus and the next shutter',
  )
}
async function panels() {
  const p = await open()
  await go(p, 'de')
  await ready(p)
  await key(p, 'p')
  await step(p)
  for (const t of [100, 7580, 9741, 7927]) await snapAt(p, t)
  const issues = []
  let inspected = 0
  for (const dialog of ['manual', 'book']) {
    await key(p, dialog === 'book' ? 'j' : '/')
    for (const t of tags) {
      await key(p, 'l')
      await menu(p, t)
      await key(p, 'l')
      for (const mode of ['languages', dialog]) {
        if (mode === dialog) await key(p, 'Escape')
        for (const [width, height] of [
          [320, 568],
          [390, 844],
          [568, 320],
          [667, 375],
          [495, 440],
          [860, 565],
          [1280, 800],
        ]) {
          await p.setViewportSize({ width, height })
          const failures = await p.evaluate(async (id) => {
            await document.fonts.ready
            const box = document.getElementById(id)
            const q = box.getBoundingClientRect()
            const result = []
            if (
              !box.open ||
              q.left < -0.5 ||
              q.right > innerWidth + 0.5 ||
              q.top < -0.5 ||
              q.bottom > innerHeight + 0.5
            )
              result.push(['outside', q.toJSON()])
            const paper = box.querySelector('.paper')
            for (const el of [
              box,
              paper,
              ...box.querySelectorAll('button,a,label,dt,dd,h2,small,p,kbd'),
            ]) {
              const r = el.getBoundingClientRect()
              if (!r.width || !r.height) continue
              const name = el.id || el.className || el.lang || el.tagName
              if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2)
                result.push([name, el.scrollWidth, el.clientWidth])
              if (r.left < q.left - 1 || r.right > q.right + 1)
                result.push([name, 'outside pane', r.x, r.width])
              if (el.matches('button,a') && Math.min(r.width, r.height) < 23.5)
                result.push([name, 'small', r.width, r.height])
            }
            if (box.scrollHeight > box.clientHeight) {
              box.scrollTop = box.scrollHeight
              const end = box.querySelector(id === 'languages' ? '#cancel' : '.primary.close')
              const r = end.getBoundingClientRect()
              if (
                r.bottom > q.bottom + 1 ||
                r.top < q.top - 1 ||
                !end.contains(
                  document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2),
                )
              )
                result.push(['return', r.top, r.bottom])
              box.scrollTop = 0
            }
            return result
          }, mode)
          if (failures.length) issues.push([t, mode, width, height, failures])
          inspected++
        }
      }
    }
    await key(p, 'Escape')
  }
  await p.close()
  if (issues.length) console.log(JSON.stringify(issues.slice(0, 8)).slice(0, 1160))
  assert.equal(issues.length, 0, 'Failed ' + issues.length + ' panels')
  console.log(
    engine,
    inspected,
    'guide, journal and nested language layouts with all four shots saved',
  )
}
async function pairs() {
  // Capture two actual HUD placements over a single frozen WebGL frame.
  // Read back the scored landmark after both screenshots to leave the scene
  // untouched during the comparison. The camera can render at a capped DPR.
  const out = process.env.LAB_PAIRS
  if (out) await mkdir(out, { recursive: true })
  for (const [tag, width, height, time, part, overlay] of [
    ['ko', 667, 375, 9741, 'legs', 'timeline'],
    ['en', 448, 448, 100, 'eye', 'brief'],
    ['ja', 568, 320, 7580, 'left', 'timeline'],
    ['pt-BR', 381, 615, 7927, 'bill', 'brief'],
  ]) {
    const p = await open({ viewport: { width, height }, deviceScaleFactor: 2 })
    await p.route('**/camera.css', (r) =>
      r.fulfill({ contentType: 'text/css', path: 'web/reed/camera.css' }),
    )
    await go(p, tag)
    await ready(p)
    const { goal } = points[time]
    await key(p, 'p')
    if (goal !== 'portrait') {
      await key(p, 'j')
      await click(p, 'button[data-entry="' + goal + '"]')
    }
    await p.mouse.move(2, 2)
    await p.evaluate((time) => {
      const slider = document.getElementById('position')
      slider.value = time
      slider.dispatchEvent(new Event('input'))
      advanceTime(0)
      if (time === 7927) document.getElementById('find').click()
      advanceTime(2351)
    }, time)
    const initial = await state(p)
    assert.equal(initial.goal, goal)
    assert.ok(initial.still)
    assert.equal(await text(p, '#feedback'), '')
    const rows = []
    let frozen
    for (const stage of ['before', 'after']) {
      if (stage === 'after') {
        await p.evaluate(
          () =>
            new Promise((yes, no) => {
              const el = document.querySelector('link[rel=stylesheet]')
              el.onload = () => yes()
              el.onerror = no
              el.href = 'camera.css?framed'
            }),
        )
      }
      await p.evaluate(() => document.fonts.ready)
      if (out)
        await p.screenshot({
          path: out + '/' + goal + '-' + stage + '.png',
          animations: 'disabled',
        })
      const observed = await p.evaluate((id) => {
        const element = document.getElementById(id)
        const range = new Range()
        range.selectNodeContents(element)
        const rects =
          id === 'brief' ? [...range.getClientRects()] : [element.getBoundingClientRect()]
        return {
          rects: rects.map(({ left, top, right, bottom }) => ({
            id,
            rect: [left, top, right, bottom],
          })),
          data: document.getElementById('scene').toDataURL(),
        }
      }, overlay)
      if (stage === 'before') frozen = observed.data
      else assert.ok(frozen === observed.data, goal + ' canvas changed')
      rows.push(observed.rects)
    }
    await key(p, 'Space')
    await idle(p)
    const { result, metrics: m } = await state(p)
    assert.equal(result.key, goal)
    assert.equal(result.time, initial.time)
    const point = m[part === 'eye' ? m.eye : part]
    const spot = {
      id: part,
      x: (point.x * width) / m.width,
      y: (point.y * height) / m.height,
      radius: Math.max(1.5, point.r * Math.min(width / m.width, height / m.height)),
    }
    const gaps = rows.map(
      (rects) => measureHud([0, 0, width, height], [spot], rects, 1).closest.gap,
    )
    console.log(
      engine,
      tag,
      width,
      height,
      time,
      part,
      overlay,
      gaps.map((n) => n.toFixed(2)).join(' to '),
      'CSS px',
    )
    assert.ok(gaps[0] <= 1 && gaps[1] > 1, goal + ' ' + gaps)
    await p.close()
  }
}
try {
  const tests = [
    bare,
    fallback,
    positions,
    during,
    frames,
    legacy,
    print,
    delay,
    controls,
    panels,
    pairs,
  ]
  const choose = process.argv.slice(2)
  for (const run of tests) if (!choose.length || choose.includes(run.name)) await run()
  assert.deepEqual(problems, [])
} finally {
  await browser.close()
}
