/** Nine hand-authored editions, sharing, input and a decoder-free fallback. */
import { engine, openBrowser } from './engines.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const words = JSON.parse(readFileSync(new URL('../web/reed/words/transfer.json', import.meta.url)))
const desk = JSON.parse(readFileSync(new URL('../web/reed/words/desk.json', import.meta.url)))
const tags = Object.keys(words)
const base = new URL('reed/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const link = (tag, hash = '', page = 'transfer') =>
  new URL(page + (tag === 'en' ? '' : '.' + tag) + '.html' + hash, base).href
const browser = await openBrowser({ channel: 'chromium' })
const errors = []
async function open(opts = {}) {
  const p = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    reducedMotion: 'reduce',
    ...opts,
  })
  p.setDefaultTimeout(17500)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errors.push([r.status(), r.url()])
  })
  await p.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        async writeText(value) {
          if (window.rejectCopy) throw Error('clipboard denied')
          if (window.waitForCopy)
            await new Promise((resolve) => {
              window.completeCopy = resolve
            })
          window.copied = value
        },
      },
    })
  })
  return p
}
const at = (p, id, n) => p.waitForSelector('#' + id + '[data-still="' + n + '"][aria-busy="false"]')
async function inspect(p, tag) {
  // Firefox does not settle the document fonts promise with scripting off.
  if (await p.locator('body.ready').count()) await p.evaluate(() => document.fonts.ready)
  const data = await p.evaluate(() => {
    const all = (s) => [...document.querySelectorAll(s)]
    return {
      lang: document.documentElement.lang,
      head: document.querySelector('h1').textContent,
      current: document.querySelector('#languages [aria-current]').lang,
      editions: all('link[rel=alternate]').map((a) => a.href),
      names: all('#languages a').map((a) => a.lang),
      media: all('.save').map((a) => a.href),
      demo: document.querySelector('#tour').href,
      uiLanguage: document.querySelector('#tour').hreflang,
      project: document.querySelector('#godot').href,
      label: document.querySelector('#godot [data-word]').textContent,
      source: document.querySelector('#project').href,
      model: document.querySelector('header nav a:last-child').href,
      texts: all('[data-word]').map((s) => [s.dataset.word, s.textContent]),
      missing: all('img')
        .filter((node) => !node.complete || !node.naturalWidth)
        .map((el) => el.src),
      overflow: document.documentElement.scrollWidth - innerWidth,
    }
  })
  assert.equal(data.lang, tag)
  const tour = tag === 'ko' ? 'desk.ko.mp4' : 'desk.mp4'
  assert.equal(data.demo, new URL(tour, base).href)
  assert.equal(data.uiLanguage, tag === 'ko' ? 'ko' : 'en')
  assert.equal(
    data.project,
    'https://github.com/dlcksghl159/realism-lab/releases/download/v0.17.0/reedlight-godot.zip',
  )
  assert.equal(data.label, desk[tag].zip)
  assert.ok(data.source.endsWith('/studies/reed/transfer/desk'))
  assert.equal(data.head, words[tag].title)
  assert.equal(data.current, tag)
  assert.equal(data.model, link(tag, '', 'model'))
  assert.deepEqual(
    data.editions,
    tags.map((t) => link(t)),
  )
  assert.deepEqual(data.names, tags)
  assert.deepEqual(
    data.media,
    ['flight-clock.mp4', 'flight-light.mp4', 'stills/flight-tuck.webp'].map(
      (t) => new URL(t, base).href,
    ),
  )
  assert.deepEqual(data.missing, [])
  assert.ok(data.overflow <= 1, tag + ' horizontal overflow')
  for (const [id, s] of data.texts)
    if (id in words[tag]) assert.equal(s, words[tag][id], tag + '/' + id)
}
async function staticCheck() {
  const p = await open({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } })
  for (const tag of tags) {
    await p.goto(link(tag))
    await inspect(p, tag)
    assert.equal(await p.locator('video[controls]:visible').count(), 2)
    assert.equal(await p.locator('.save:visible').count(), 3)
    assert.equal(await p.locator('#tools').isVisible(), false)
    assert.equal(await p.locator('#tuck .plain img').isVisible(), true)
  }
  await p.close()
  console.log(engine, '9 editions with scripts disabled, 2 native clips and a still')
}
async function layout() {
  const p = await open()
  const movies = []
  p.on('request', (r) => {
    if (r.url().includes('.mp4')) movies.push(r.url())
  })
  const sizes = [
    [320, 620],
    [360, 730],
    [390, 844],
    [414, 896],
    [476, 854],
    [590, 720],
    [591, 600],
    [640, 416],
    [700, 432],
    [701, 432],
    [768, 1024],
    [851, 780],
    [1024, 750],
    [1151, 675],
    [1366, 768],
    [1536, 930],
  ]
  let n = 0
  for (const tag of tags) {
    await p.goto(link(tag))
    await at(p, 'clock', 81)
    await inspect(p, tag)
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height })
      const trouble = await p.evaluate(() => {
        const all = (s) => [...document.querySelectorAll(s)]
        const issues = []
        for (const key of ['clock', 'light', 'tuck']) {
          document.getElementById('tab-' + key).click()
          if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('overflow ' + key)
          const active = all(
            '#tools button,#scrub,#count,header .mark,#languages summary,.source,#tabs a',
          ).filter((el) => el.offsetWidth)
          const rectangles = []
          for (const el of active) {
            const a = el.getBoundingClientRect()
            const label = el.id || el.textContent.trim() || el.className
            if (a.left < -0.5 || a.right > innerWidth + 0.5 || el.scrollWidth > el.clientWidth + 2)
              issues.push(label + ' frame')
            if (el.tagName === 'BUTTON' && (a.width < 35 || a.height < 35))
              issues.push(label + ' tiny')
            for (const [name, b] of rectangles)
              if (
                a.left < b.right - 1 &&
                a.right > b.left + 1 &&
                a.top < b.bottom - 1 &&
                a.bottom > b.top + 1
              )
                issues.push(label + ' over ' + name)
            rectangles.push([label, a])
          }
          const [a, b] = all('#' + key + ' .take .screen').map((s) => s.getBoundingClientRect())
          if (
            a.width < 240 ||
            Math.abs(a.width / b.width - 1) > 0.01 ||
            Math.abs(a.width / a.height - 1.25) > 0.01
          )
            issues.push(key + ' aspect ' + a.width)
          if ((a.y === b.y) !== innerWidth > 590) issues.push(key + ' stack')
        }
        document.getElementById('tab-clock').click()
        const menu = document.getElementById('languages')
        menu.open = true
        const rect = menu.lastElementChild.getBoundingClientRect()
        if (rect.left < 0 || rect.right > innerWidth + 1) issues.push('menu')
        menu.open = false
        return [...new Set(issues)]
      })
      assert.deepEqual(trouble, [], tag + ' ' + width + ' ' + trouble)
      n++
    }
    await p.click('#tab-tuck')
    await p.click('[data-view=b]')
    await p.click('#copy')
    assert.equal(await p.evaluate(() => window.copied), link(tag, '#tuck/b'))
    assert.equal(await p.textContent('#message'), words[tag].shared)
  }
  assert.deepEqual(movies, [])
  await p.close()
  console.log(engine, n, 'viewports in all 3 modes. No MP4 requests before play')
}
async function input() {
  const p = await open({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  await p.goto(link('ko', '#clock/999'))
  await at(p, 'clock', 144)
  assert.equal(await p.isDisabled('#next'), true)
  await p.tap('#key')
  await at(p, 'clock', 81)
  await p.tap('#next')
  await at(p, 'clock', 82)
  await p.focus('#scrub')
  await p.keyboard.press('ArrowLeft')
  await at(p, 'clock', 81)
  await p.keyboard.press('Home')
  await at(p, 'clock', 1)
  assert.equal(await p.isDisabled('#prev'), true)
  await p.focus('#tab-clock')
  await p.keyboard.press('ArrowRight')
  await at(p, 'light', 1)
  assert.equal(await p.evaluate(() => document.activeElement.id), 'tab-light')
  await p.focus('#light')
  await p.keyboard.press('End')
  await at(p, 'light', 120)
  await p.keyboard.press('ArrowLeft')
  await at(p, 'light', 119)
  await p.tap('[data-view=b]')
  assert.equal(await p.locator('#light .take:visible').count(), 1)
  await p.tap('#copy')
  assert.equal(await p.evaluate(() => window.copied), link('ko', '#light/119/b'))
  await p.tap('summary')
  assert.deepEqual(
    await p.locator('#languages a').evaluateAll((nodes) => nodes.map((a) => a.href)),
    tags.map((t) => link(t, '#light/119/b')),
  )
  await p.tap('#languages [lang=ja]')
  await at(p, 'light', 119)
  await inspect(p, 'ja')
  assert.equal(await p.getAttribute('[data-view=b]', 'aria-pressed'), 'true')
  await p.tap('summary')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#languages[open]').count(), 0)
  await p.evaluate(() => {
    window.rejectCopy = true
  })
  await p.tap('#copy')
  assert.equal(await p.inputValue('#address input'), link('ja', '#light/119/b'))
  await p.tap('#prev')
  await at(p, 'light', 118)
  assert.equal(await p.isVisible('#address'), false)
  await p.evaluate(() => {
    window.rejectCopy = false
    window.waitForCopy = true
  })
  await p.tap('#copy')
  await p.tap('#tab-clock')
  await p.evaluate(() => window.completeCopy())
  assert.equal(await p.textContent('#message'), '')
  await p.evaluate(() => {
    const slider = document.getElementById('scrub')
    for (let i = 1; i <= 62; i++) {
      slider.value = String(i)
      slider.dispatchEvent(new Event('input'))
    }
  })
  await at(p, 'clock', 62)
  await p.tap('[data-view=both]')
  await p.setViewportSize({ width: 844, height: 390 })
  assert.equal(await p.locator('#clock .take:visible').count(), 2)
  await p.close()
  console.log(
    engine,
    'Keyboard, 2x touch, rapid scrubbing, language switch, blocked and late clipboard',
  )
}
async function watch() {
  const p = await open()
  await p.goto(link('pt-BR'))
  for (const [id, n] of [
    ['clock', 81],
    ['light', 1],
  ]) {
    await p.click('#tab-' + id)
    await at(p, id, n)
    await p.click('#run')
    await p.waitForFunction(
      ([id, n]) => {
        const el = document.getElementById(id),
          v = el.querySelector('video')
        return (
          el.classList.contains('painted') &&
          !v.paused &&
          v.videoWidth === 1920 &&
          Number(document.getElementById('scrub').value) >= n + 3
        )
      },
      [id, n],
    )
    await p.click('#copy')
    const position = await p.inputValue('#scrub')
    await at(p, id, position)
    assert.equal(await p.evaluate(() => window.copied), link('pt-BR', '#' + id + '/' + position))
    assert.equal(await p.locator('#' + id + ' video').evaluate((v) => v.paused), true)
    // Begin near the end to cover a repeat without waiting for a full cycle.
    await p.focus('#scrub')
    await p.keyboard.press('End')
    for (let k = 0; k < 5; k++) await p.keyboard.press('ArrowLeft')
    await p.click('#run')
    await p.waitForFunction(() => {
      const v = document.querySelector('section:not([hidden]) video')
      const index = +document.getElementById('scrub').value
      return !v.paused && v.currentTime < 2 && index > 3 && index < 49
    })
    await p.click('#tab-tuck')
    await at(p, 'tuck', 1)
    assert(await p.locator('video').evaluateAll((vs) => vs.every((v) => v.paused)))
  }
  await p.close()
  console.log(engine, 'Play, share the paused frame, resume and switch during both films')
}
async function denied() {
  const p = await open()
  await p.route('**/frames/clock-20.webp', (r) => r.abort())
  await p.goto(link('en'))
  // Some native media backends bypass Playwright's route interception.
  await p.locator('#clock .save').evaluate((a) => {
    a.href = 'data:video/mp4;base64,Qg=='
  })
  await p.click('#run')
  await p.waitForSelector('#notice:visible')
  assert(await p.isDisabled('#run'))
  await p.click('#next')
  await p.waitForFunction(() => document.getElementById('message').textContent)
  await at(p, 'clock', 81)
  assert(await p.locator('#clock .take img').first().isVisible())
  await p.click('#prev')
  await at(p, 'clock', 80)
  await p.close()
  console.log(engine, 'Unavailable video and sheet, recovery on a different frame')
}
try {
  const parts = { staticCheck, layout, input, watch, denied }
  for (const [name, run] of Object.entries(parts)) {
    if (process.argv.length === 2 || process.argv.slice(2).includes(name)) await run()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
