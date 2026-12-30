/** Exercise the self-contained file as well as the hosted copy. */
import { engine, openBrowser } from './engines.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
const file = (path) => new URL('../' + path, import.meta.url)
const read = async (path) => JSON.parse(await readFile(file(path), 'utf8'))
const demo = await read('studies/hud/sample.json')
const tags = Object.keys(await read('web/reed/editions.json'))
const books = {}
for (const tag of tags) books[tag] = await read('web/hud/i18n/' + tag + '.json')
const publicUrl = new URL('hud/', process.env.LAB_URL || 'http://127.0.0.1:4178/').href
const local = file('skills/realism-lab/scripts/hud.html').href
const browser = await openBrowser({ channel: 'chromium' })
const faults = []
async function create(url = publicUrl, lang = 'en', config = {}) {
  const p = await browser.newPage({
    viewport: { width: 1280, height: 830 },
    acceptDownloads: true,
    ...config,
  })
  p.setDefaultTimeout(18000)
  p.on('pageerror', (err) => faults.push(err.message))
  p.on('request', (r) => {
    const target = r.url().split('#')[0]
    if (!/^(?:blob:|data:)/.test(target) && target !== url) faults.push(target.slice(0, 160))
  })
  p.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('favicon')) faults.push(m.text().slice(0, 200))
  })
  await p.goto(url + '#' + lang)
  await p.waitForFunction(
    () => document.getElementById('gap')?.textContent && !document.getElementById('main').inert,
  )
  assert.equal(await p.locator('html').getAttribute('lang'), lang)
  return p
}
const grab = async (p, id) => p.locator('#' + id).textContent()
const active = async (p, id) => p.locator('#' + id).getAttribute('aria-pressed')
const click = async (p, id) => p.locator('#' + id).click()
const choose = async (p, tag) => {
  await p.locator('#lang').selectOption(tag)
  await p.waitForFunction((tag) => document.documentElement.lang === tag, tag)
}
const save = async (p, id) => {
  const [file] = await Promise.all([p.waitForEvent('download'), click(p, id)])
  return { name: file.suggestedFilename(), bytes: await readFile(await file.path()) }
}
const report = async (p) => JSON.parse((await save(p, 'json')).bytes.toString())
const png = async (p) => {
  const { name, bytes } = await save(p, 'png')
  assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a')
  return { name, width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), bytes }
}
async function inspect(p, mode) {
  return p.evaluate((mode) => {
    const errors = []
    const width = document.documentElement.clientWidth
    const visible = (el) => el.offsetWidth && el.offsetHeight
    if (document.documentElement.scrollWidth > width + 1)
      errors.push(['document', document.documentElement.scrollWidth - width])
    for (const el of document.querySelectorAll(
      mode === 'help'
        ? 'dialog,dialog button,dialog p,dialog h2'
        : 'header,button,h1,h2,.params label,input,footer,.units,.meta,#grade,#scoreName,#directions,#caption',
    )) {
      if (!visible(el) || el.classList.contains('handle') || el.closest('dialog')?.open === false)
        continue
      const key = el.id || el.className || el.textContent.slice(0, 14)
      const r = el.getBoundingClientRect()
      if (r.left < -0.7 || r.right > width + 0.7)
        errors.push([key, 'outside', Math.round(r.right - width)])
      if (el.scrollWidth > el.clientWidth + 2)
        errors.push([key, 'wide', el.scrollWidth - el.clientWidth])
      if (el.scrollHeight > el.clientHeight + 2 && el.tagName !== 'DIALOG')
        errors.push([key, 'tall', el.scrollHeight - el.clientHeight])
      if (el.matches('input,button') && Math.min(r.width, r.height) < 23.5)
        errors.push([key, 'small'])
    }
    return errors
  }, mode)
}
async function layout() {
  const sizes = [
    [320, 568],
    [352, 600],
    [360, 740],
    [375, 667],
    [390, 844],
    [409, 860],
    [411, 730],
    [480, 900],
    [568, 320],
    [600, 720],
    [601, 780],
    [670, 374],
    [712, 534],
    [736, 430],
    [768, 1024],
    [890, 760],
    [940, 790],
    [941, 620],
    [960, 540],
    [1024, 735],
    [1131, 722],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
  ]
  const p = await create()
  const issues = []
  let count = 0
  for (const tag of tags) {
    await choose(p, tag)
    assert.equal(await grab(p, 'title'), books[tag].landing)
    assert.equal(await grab(p, 'directions'), books[tag].drag)
    const states = await p.evaluate(() =>
      [...document.querySelectorAll('[data-t],[data-label]')].map((e) => [
        e.dataset.t || e.dataset.label,
        e.dataset.t ? e.textContent : e.getAttribute('aria-label'),
      ]),
    )
    for (const [key, v] of states) assert.equal(v, books[tag][key], key)
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height })
      const errors = await inspect(p, 'main')
      if (errors.length) issues.push([tag, width, height, errors])
      count++
    }
    for (const [width, height] of [
      [320, 568],
      [568, 320],
      [1180, 720],
    ]) {
      await p.setViewportSize({ width, height })
      await click(p, 'help')
      const errors = await inspect(p, 'help')
      if (errors.length) issues.push([tag, width, height, 'help', errors])
      await p.keyboard.press('Escape')
      count++
    }
  }
  await p.close()
  if (issues.length) {
    console.log('issues', issues.length, JSON.stringify(issues.slice(0, 5)).slice(0, 645))
    const names = {}
    for (const row of issues)
      for (const [name, reason] of row.at(-1))
        names[name + ' ' + reason] = (names[name + ' ' + reason] || 0) + 1
    console.log(JSON.stringify(names).slice(0, 474))
  }
  assert.equal(issues.length, 0)
  console.log(engine, count, 'viewport and language combinations with measured controls and help')
}
async function interactive() {
  for (const url of [publicUrl, local]) {
    const p = await create(url, 'ko')
    assert.equal(await grab(p, 'gap'), '-11.41')
    assert.equal(await grab(p, 'grade'), books.ko.overlap)
    const original = await report(p)
    assert.equal(original.units, 'css-px')
    assert.equal(original.frames.length, 2)
    assert.deepEqual(original.layouts, demo.layouts)
    const file = await png(p)
    assert.equal(file.name, 'hud-check-1-A.png')
    assert.deepEqual([file.width, file.height], [1067, 600])
    await click(p, 'b')
    assert.equal(await grab(p, 'gap'), '+10.65')
    await p.locator('#frames button').nth(1).click()
    assert.equal(await grab(p, 'gap'), '+51.21')
    assert.equal(await active(p, 'b'), 'true')
    await click(p, 'a')
    assert.equal(await grab(p, 'gap'), '-4.88')
    await click(p, 'fit')
    const proposal = await report(p)
    assert.equal(await active(p, 'b'), 'true')
    assert.deepEqual(proposal.layouts[0], original.layouts[0])
    for (const row of proposal.frames) assert.ok(row.checks[1].gap > proposal.margin)
    await click(p, 'undoAction')
    assert.deepEqual(await report(p), original)
    await click(p, 'guides')
    assert.equal(await active(p, 'guides'), 'false')
    const hidden = await png(p)
    await click(p, 'guides')
    assert.notDeepEqual((await png(p)).bytes, hidden.bytes)
    await click(p, 'b')
    const b = p.locator('#hud')
    await b.focus()
    await p.keyboard.press('Shift+ArrowLeft')
    assert.equal((await report(p)).layouts[1].x, original.layouts[1].x - 10)
    await p.locator('#corner').focus()
    await p.keyboard.press('ArrowDown')
    assert.equal((await report(p)).layouts[1].height, original.layouts[1].height + 1)
    await p.locator('#point').focus()
    await p.keyboard.press('ArrowRight')
    const now = await report(p)
    assert.equal(now.frames[1].target.x, original.frames[1].target.x + 1)
    for (const tag of tags) {
      await choose(p, tag)
      assert.equal(await grab(p, 'title'), books[tag].flight)
      assert.equal(await active(p, 'b'), 'true')
      assert.equal(await grab(p, 'grade'), books[tag].clear)
      assert.ok(p.url().endsWith('#' + tag))
      assert.equal(await p.locator('#point').getAttribute('aria-label'), books[tag].spotGrab)
    }
    assert.deepEqual(await report(p), now)
    await click(p, 'resetAction')
    assert.deepEqual(await report(p), original)
    const area = await b.boundingBox()
    const k = area.width / original.layouts[0].width
    await p.mouse.move(area.x + 60, area.y + 20)
    await p.mouse.down()
    await p.mouse.move(area.x + 60 + 30 * k, area.y + 20 - 14 * k, { steps: 6 })
    await p.mouse.up()
    const drag = await report(p)
    assert.ok(Math.abs(drag.layouts[0].x - original.layouts[0].x - 30) < 2)
    assert.ok(Math.abs(drag.layouts[0].y - original.layouts[0].y + 14) < 2)
    await p.keyboard.press('Control+z')
    assert.deepEqual(await report(p), original)
    await p.mouse.move(area.x + 60, area.y + 20)
    await p.mouse.down()
    await p.mouse.move(area.x + 97, area.y + 30, { steps: 2 })
    await p.keyboard.press('Escape')
    await p.mouse.up()
    assert.deepEqual(await report(p), original)
    await p.close()
  }
  console.log(
    engine,
    'offline and hosted PNG / JSON, real sample geometry, drag, cancel, keyboard sizing, undo and all nine languages',
  )
}
async function number(p, id, n) {
  const field = p.locator('#' + id)
  await field.fill(String(n))
  await field.press('Enter')
}
async function touch() {
  const p = await create(local, 'en', {
    hasTouch: true,
    deviceScaleFactor: 2,
    viewport: { width: 360, height: 740 },
  })
  const surface = await p.locator('#surface').boundingBox()
  await p.touchscreen.tap(surface.x + surface.width * 0.2, surface.y + surface.height * 0.24)
  const r = await report(p)
  assert.ok(Math.abs(r.frames[0].target.x - 0.2 * r.width) < 4)
  assert.ok(Math.abs(r.frames[0].target.y - 0.24 * r.height) < 4)
  await p.locator('#b').tap()
  assert.equal(await active(p, 'b'), 'true')
  await p.locator('#frames button').nth(1).tap()
  assert.equal(await grab(p, 'title'), books.en.flight)
  await p.setViewportSize({ width: 740, height: 360 })
  assert.deepEqual(await report(p), r)
  await p.locator('#help').tap()
  await p.locator('#close').tap()
  await p.close()
  console.log(engine, 'touch target and frame switch, two orientations, local help')
}
async function custom() {
  const p = await create(local, 'de')
  const image = async (n, w, h, type = 'image/png') => {
    const data = await p.evaluate(
      ({ w, h, type }) => {
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const g = canvas.getContext('2d')
        if (w >= 240) {
          g.fillStyle = '#813b2c'
          g.fillRect(0, 0, w, h)
        }
        g.fillStyle = '#86eee4'
        g.fillRect(5, 5, w - 10, h - 10)
        return canvas.toDataURL(type).split(',')[1]
      },
      { w, h, type },
    )
    return { name: n, mimeType: type, buffer: Buffer.from(data, 'base64') }
  }
  const files = async (which, art = false) => {
    await p.locator(art ? '#sprite' : '#images').setInputFiles(which)
    await p.waitForFunction(() => !document.getElementById('main').inert)
  }
  const x = await image('private-001.png', 640, 360)
  const y = await image('private-002.jpg', 640, 360, 'image/jpeg')
  const z = await image('odd.png', 512, 360)
  const icon = await image('local-cue.png', 144, 48)
  const old = await report(p)
  await files([x, z])
  assert.equal(await grab(p, 'alert'), books.de.mismatch)
  assert.deepEqual(old, await report(p))
  await files([await image('short.png', 100, 12)])
  assert.equal(await grab(p, 'alert'), books.de.tooBig)
  await files([{ name: 'not-raster.png', mimeType: 'image/png', buffer: Buffer.from('<svg/>') }])
  assert.equal(await grab(p, 'alert'), books.de.formatError)
  await files(Array(9).fill(x))
  assert.equal(await grab(p, 'alert'), books.de.files)
  await files([x, y])
  const a = await report(p)
  assert.equal(a.units, 'image-px')
  assert.equal(a.frames.length, 2)
  assert.equal(a.width, 640)
  assert.equal(a.height, 360)
  assert.ok(!JSON.stringify(a).includes('private'))
  await number(p, 'layouts-width', 160)
  await number(p, 'layouts-height', 45)
  await number(p, 'layouts-x', 120)
  await number(p, 'layouts-y', 196)
  await number(p, 'poses-x', 110)
  await number(p, 'poses-y', 210)
  await number(p, 'poses-radius', 5)
  await number(p, 'margin-margin', 5)
  const test = await report(p)
  assert.equal(test.frames[0].checks[0].gap, 5)
  assert.equal(test.frames[0].checks[0].warning, true)
  assert.equal(await grab(p, 'grade'), books.de.near)
  await p.locator('#margin-margin').focus()
  await p.keyboard.press('ArrowDown')
  assert.equal(await grab(p, 'grade'), books.de.clear)
  await number(p, 'poses-x', 0)
  assert.equal(await grab(p, 'grade'), books.de.cropped)
  await number(p, 'poses-x', 200)
  assert.equal(await grab(p, 'grade'), books.de.overlap)
  await click(p, 'guides')
  const before = await png(p)
  await files(icon, true)
  assert.equal(await grab(p, 'skinText'), books.de.remove)
  const art = await png(p)
  assert.notDeepEqual(art.bytes, before.bytes)
  assert.deepEqual([art.width, art.height], [640, 360])
  await choose(p, 'ko')
  assert.equal(await grab(p, 'skinText'), books.ko.remove)
  await click(p, 'skin')
  assert.deepEqual((await png(p)).bytes, before.bytes)
  await number(p, 'layouts-width', 3000)
  await number(p, 'layouts-height', 1200)
  const full = await report(p)
  assert.deepEqual(full.layouts[0], { x: 0, y: 0, width: 640, height: 360 })
  await click(p, 'fit')
  assert.equal(await grab(p, 'alert'), books.ko.noFit)
  assert.deepEqual(full, await report(p))
  await click(p, 'demo')
  await p.waitForFunction(() => !document.getElementById('main').inert)
  assert.deepEqual(await report(p), old)
  await p.close()
  console.log(
    engine,
    'two local frames, separate HUD artwork, error recovery, tangency, margin, crop and impossible placement',
  )
}
async function zoomed() {
  const p = await create()
  const failed = []
  let cases = 0
  for (const pct of [133, 200]) {
    await p.evaluate((pct) => (document.documentElement.style.fontSize = pct + '%'), pct)
    for (const t of tags) {
      await choose(p, t)
      await click(p, 'b')
      for (const [width, height] of [
        [320, 568],
        [390, 844],
        [601, 405],
        [740, 390],
        [800, 910],
        [944, 712],
        [1024, 768],
        [1280, 810],
        [1512, 920],
      ]) {
        await p.setViewportSize({ width, height })
        const issues = await inspect(p, 'main')
        if (issues.length) failed.push([pct, t, width, height, issues])
        cases++
      }
    }
  }
  if (failed.length) {
    const counts = {}
    for (const row of failed)
      for (const [id, issue] of row.at(-1)) {
        const k = id + ' ' + issue
        counts[k] = (counts[k] || 0) + 1
      }
    console.log(
      'zoom',
      JSON.stringify(counts).slice(0, 461),
      JSON.stringify(failed.slice(0, 4)).slice(0, 640),
    )
  }
  await p.close()
  assert.equal(failed.length, 0)
  console.log(engine, cases, 'layouts with text enlarged to 133% and 200%')
}
async function reopen() {
  const p = await create(local, 'ko')
  const reportFile = (s) => ({
    name: 'bounds.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(s)),
  })
  const load = async (files) => {
    await p.locator('#images').setInputFiles(files)
    await p.waitForFunction(() => !document.getElementById('main').inert)
  }
  const original = await report(p)
  await number(p, 'layouts-x', 22)
  await number(p, 'poses-radius', 4)
  const edited = await report(p)
  await click(p, 'resetAction')
  await choose(p, 'fr')
  const poisoned = structuredClone(edited)
  poisoned.frames[0].checks[0].gap = 100000
  poisoned.layouts[0].filename = 'omit'
  await load([reportFile(poisoned)])
  assert.deepEqual(await report(p), edited)
  await click(p, 'undoAction')
  assert.deepEqual(await report(p), original)
  for (const doc of [
    { ...original, version: 2 },
    { ...original, frames: [] },
    { ...edited, margin: 2000 },
    { ...original, units: 'image-px' },
    { width: 1 },
    null,
  ]) {
    await load([reportFile(doc)])
    assert.equal(await grab(p, 'alert'), books.fr.wrongReport)
    assert.deepEqual(await report(p), original)
  }
  const photos = await Promise.all(
    ['flight', 'landing'].map(async (name) => ({
      name: name + '.webp',
      mimeType: 'image/webp',
      buffer: await readFile(file('studies/hud/' + name + '.webp')),
    })),
  )
  await load(photos)
  await number(p, 'layouts-width', 375)
  const photoReport = await report(p)
  assert.equal(photoReport.width, 1067)
  await click(p, 'demo')
  await p.waitForFunction(() => !document.getElementById('main').inert)
  await load([photos[0], reportFile(photoReport), photos[1]])
  assert.deepEqual(await report(p), photoReport)
  await load([photos[0], reportFile(photoReport)])
  assert.equal(await grab(p, 'alert'), books.fr.wrongReport)
  assert.deepEqual(await report(p), photoReport)
  await p.close()
  console.log(
    engine,
    'reports open on the same frames or with two WebPs, results recomputed, invalid files rejected without loss',
  )
}
async function sheets() {
  const p = await create(local, 'en')
  await p.evaluate(() => {
    const native = CanvasRenderingContext2D.prototype.fillText
    window.rows = []
    CanvasRenderingContext2D.prototype.fillText = function (t, x, y, ...rest) {
      if (this.canvas.width === 2160)
        window.rows.push([t, x, y, Math.min(rest[0], this.measureText(t).width), this.textAlign])
      return native.call(this, t, x, y, ...rest)
    }
  })
  for (const t of tags) {
    await choose(p, t)
    await p.evaluate(() => (window.rows = []))
    const { name, bytes } = await save(p, 'sheet')
    assert.equal(name, 'hud-check-AB.png')
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [2160, 1570])
    const rows = await p.evaluate(() => window.rows)
    const names = rows.map((r) => r[0])
    for (const key of ['initial', 'changed']) assert.ok(names.includes(books[t][key]))
    for (const key of ['landing', 'flight', 'overlap', 'clear'])
      assert.equal(names.filter((n) => n.startsWith(books[t][key] + ' ')).length, 2)
    const seen = []
    for (const [s, x, y, len, align] of rows) {
      const left = x - (align === 'right' ? len : align === 'center' ? len / 2 : 0)
      for (const [k, l, r, v] of seen)
        if (y === v) assert.ok(left > r + 5 || left + len < l - 5, t + ': ' + k + ' / ' + s)
      seen.push([s, left, left + len, y])
    }
  }
  const pngs = Array.from({ length: 8 }, (_, index) =>
    readFile(file('studies/hud/flight.webp')).then((buffer) => ({
      name: 'i' + index + '.webp',
      mimeType: 'image/webp',
      buffer,
    })),
  )
  await p.locator('#images').setInputFiles(await Promise.all(pngs))
  await p.waitForFunction(() => !document.getElementById('main').inert)
  const { bytes } = await save(p, 'sheet')
  assert.equal(bytes.readUInt32BE(16), 2160)
  assert.ok(bytes.readUInt32BE(20) > 4000 && bytes.readUInt32BE(20) <= 4096)
  assert.equal((await report(p)).frames.length, 8)
  await p.close()
  console.log(engine, 'nine comparison PNGs with two real shots each, plus the eight-frame limit')
}
try {
  const cases = [layout, interactive, touch, custom, zoomed, reopen, sheets]
  const select = process.argv.slice(2)
  for (const run of cases) if (!select.length || select.includes(run.name)) await run()
  assert.deepEqual(faults, [])
} finally {
  await browser.close()
}
