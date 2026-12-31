/** Interaction and layout checks for High or hollow?, including no-network file use. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { openBrowser, engine } from './engines.mjs'
const local = process.argv.includes('--file')
const entry = local
  ? new URL('../skills/realism-lab/scripts/raised.html', import.meta.url)
  : new URL('raised/', process.env.LAB_URL || 'http://127.0.0.1:4196/')
const expected = await readFile(new URL('../docs/raised/index.html', import.meta.url), 'utf8')
const languages = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'fr', 'de', 'es', 'pt-BR']
const sizes = [
  [280, 685],
  [320, 568],
  [390, 844],
  [535, 760],
  [768, 982],
  [786, 728],
  [983, 705],
  [1200, 812],
  [1536, 950],
]
const errors = [],
  requests = []
const browser = await openBrowser({ channel: 'chromium' })
const clean = (s) => s.replaceAll('\r\n', '\n')
async function open(tag, mobile = false) {
  const viewport = mobile ? { width: 390, height: 844 } : { width: 1320, height: 825 }
  const page = await browser.newPage({
    viewport,
    hasTouch: mobile,
    reducedMotion: 'reduce',
    offline: local && engine !== 'webkit',
  })
  page.setDefaultTimeout(18000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (r.method() !== 'GET' || (!r.url().startsWith('data:') && r.url().split('#')[0] !== entry.href))
      requests.push(r.url())
  })
  await page.route(/^https?:/i, (r) =>
    r.request().url().split('#')[0] === entry.href ? r.continue() : r.abort(),
  )
  const response = await page.goto(entry.href + '#' + tag, { waitUntil: 'domcontentloaded' })
  if (local) assert.ok(clean(await readFile(entry, 'utf8')) === clean(expected))
  else {
    assert.equal(response.status(), 200)
    assert.ok(clean((await response.body()).toString()) === clean(expected), 'served page differs')
  }
  await page.waitForSelector('body[data-ready]')
  return page
}
async function state(p) {
  return p.evaluate(() => {
    const $ = (id) => document.getElementById(id)
    return {
      lang: document.documentElement.lang,
      mode: document.body.dataset.mode,
      next: $('next').disabled,
      count: $('count').textContent,
      checks: [...document.querySelectorAll('#choices input:checked')].map((v) => v.value),
      angle: Number($('board').getAttribute('aria-valuenow')),
      tilt: $('tilt').valueAsNumber,
      cue: $('cue').checked,
      intro: $('prompt').textContent,
      description: $('words').textContent,
      typed: [...$('table').children].map((b) => b.textContent),
      steps: !$('path').hidden,
      outcome: $('outcome').textContent,
      choices: [...$('land').children]
        .filter((b) => b.hasAttribute('data-mark'))
        .map((b) => b.dataset.mark),
      motion: $('motion').checked,
      pair: $('different').value,
      visible: !$('pair').hidden,
    }
  })
}
const choose = (p, k, i) =>
  p
    .locator('#' + k + ' label')
    .nth(i)
    .click()
const lang = async (p, code) => {
  await p.locator('#lang').selectOption(code)
  await p.waitForFunction((x) => document.documentElement.lang === x, code)
}
async function remember(p) {
  await p.evaluate(() => {
    const c = document.getElementById('board')
    window.original = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
  })
}
const matches = (p) =>
  p.evaluate(() => {
    const c = document.getElementById('board')
    const photo = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    return photo.length === original.length && original.every((n, i) => n === photo[i])
  })
const relative = (a, b) => (a - b + 360) % 360
async function comparison() {
  const p = await open('constructor')
  let r = await state(p)
  assert.equal(r.lang, 'en')
  assert.equal(r.mode, 'trial')
  assert.ok(r.next && !r.visible && !r.motion)
  await remember(p)
  await choose(p, 'heights', 1)
  await lang(p, 'ko')
  assert.deepEqual((await state(p)).checks, ['lower'])
  await choose(p, 'finishes', 0)
  await p.locator('#next').click()
  assert.ok((await state(p)).next)
  await p.locator('#prev').click()
  assert.deepEqual((await state(p)).checks, ['lower', 'stone'])
  assert.ok(await matches(p))
  await lang(p, 'en')
  let same = []
  for (let i = 0; i < 5; i++) {
    if (await matches(p)) same.push(i)
    assert.equal((await state(p)).count, 'View ' + (i + 1) + ' of 5')
    await choose(p, 'heights', i % 3)
    await choose(p, 'finishes', (i + 1) % 3)
    await p.locator('#next').focus()
    await p.keyboard.press('Enter')
  }
  assert.equal(same.length, 2)
  assert.equal(same[0], 0)
  r = await state(p)
  const start = r.angle
  assert.ok(!r.motion && r.visible && r.mode === 'lab')
  assert.ok(await matches(p))
  assert.equal(r.typed.length, 5)
  assert.ok(r.typed[same[1]].includes('Repeat'))
  assert.ok(r.typed[2].includes('Unsure'))
  const phases = []
  for (let i = 0; i < 5; i++) {
    await p.locator('#table button').nth(i).click()
    phases.push(relative((await state(p)).angle, start))
    assert.equal(await matches(p), same.includes(i))
  }
  assert.deepEqual(
    phases.slice().sort((a, b) => a - b),
    [0, 0, 60, 180, 300],
  )
  await p.locator('#original').click()
  assert.ok(await matches(p))
  assert.ok(await p.locator('#tilt').isDisabled())
  await p.locator('#cw').click()
  assert.equal(relative((await state(p)).angle, start), 60)
  await p.locator('#ccw').click()
  assert.ok(await matches(p))
  await p.locator('#opposite').click()
  assert.equal(relative((await state(p)).angle, start), 180)
  await p.locator('#board').focus()
  await p.keyboard.press('Home')
  await p.keyboard.press('ArrowLeft')
  assert.equal((await state(p)).angle, 359)
  await p.keyboard.press('Shift+ArrowRight')
  assert.equal((await state(p)).angle, 14)
  await choose(p, 'lighting', 1)
  await p.locator('#tilt').focus()
  await p.keyboard.press('End')
  await p.locator('#cue').click()
  let a = await state(p)
  assert.ok(a.cue && a.tilt === 42)
  await p.locator('#swap').click()
  assert.notEqual(a.intro, (await state(p)).intro)
  await p.locator('#flip').click()
  assert.notEqual((await state(p)).intro.split(' · ')[1], a.intro.split(' · ')[1])
  await choose(p, 'lighting', 2)
  await p.locator('#plain').click()
  assert.ok(await p.locator('#step').isDisabled())
  await p.locator('#plain').click()
  await p.locator('#step').click()
  assert.ok((await state(p)).steps)
  for (let j of [2, 1]) {
    await p
      .locator('#land button')
      .nth(j - 1)
      .click()
    assert.deepEqual((await state(p)).choices, [j === 1 ? 'stone' : 'ice'])
  }
  await p.locator('#approach').click()
  assert.deepEqual((await state(p)).choices, [])
  assert.equal((await state(p)).angle, 74)
  await p.locator('#step').click()
  assert.ok(!(await state(p)).steps)
  await p.locator('#reset').click()
  assert.ok(await matches(p))
  await p.locator('#motion').click()
  await p.locator('#cw').click()
  await p.locator('#cw').click()
  await p.waitForFunction(
    (a) => Number(document.getElementById('board').getAttribute('aria-valuenow')) === a,
    (start + 120) % 360,
  )
  await p.locator('#motion').click()
  await p.locator('#reset').click()
  await p.locator('#dial').scrollIntoViewIfNeeded()
  const box = await p.locator('#board').boundingBox()
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2,
    d = box.width * 0.27
  await p.mouse.move(x + d, y)
  await p.mouse.down()
  await p.mouse.move(x, y + d, { steps: 7 })
  await p.mouse.up()
  assert.ok(Math.abs(relative((await state(p)).angle, start) - 90) <= 1)
  await p.mouse.down()
  await p.mouse.move(x - d, y, { steps: 5 })
  await p.keyboard.press('Escape')
  await p.mouse.up()
  assert.ok(Math.abs(relative((await state(p)).angle, start) - 90) <= 1)
  await p.locator('#reset').click()
  assert.ok(await matches(p))
  await comparePixels(p)
  await p.locator('#new').click()
  r = await state(p)
  assert.ok(r.mode === 'trial' && r.typed.length === 0 && r.next && !r.visible)
  await p.locator('#skip').click()
  assert.ok(!(await p.locator('#record').isVisible()))
  if (!local) assert.equal(await p.evaluate(() => sessionStorage.length + localStorage.length), 0)
  await p.close()
  console.log(engine, 'choice order, repeat, private answers, reset, pointer and keyboard passed')
}
async function comparePixels(p) {
  const read = async () =>
    p.evaluate(() => {
      const refs = ['hill', 'pit'].map(
        (id) => document.getElementById(id).getContext('2d').getImageData(0, 0, 800, 800).data,
      )
      const a = refs[0],
        b = refs[1]
      let d = 0,
        n = 0
      for (let i = 0; i < 800 * 800; i++) {
        let x = (i % 800) - 399.5,
          y = Math.floor(i / 800) - 399.5
        if (Math.hypot(x, y) >= 320) continue
        n++
        const k = i * 4
        if (a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2]) d++
      }
      return [d, n, document.getElementById('different').value]
    })
  const counts = []
  for (const id of ['', 'stairs', 'slant', 'stairs', 'slant']) {
    if (id) await p.locator('#' + id).click()
    const [d, n, t] = await read()
    assert.equal(n, 321696)
    assert.equal(t, d.toLocaleString('en-US') + ' of ' + n.toLocaleString('en-US') + ' pixels differ')
    counts.push(d)
  }
  assert.equal(counts[0], 0)
  assert.equal(counts[4], 0)
  assert.ok(counts[1] > 0 && counts[2] > 0 && counts[3] > 0)
  await p.locator('#mark').click()
  assert.ok((await state(p)).pair.startsWith('0 of'))
  await p.locator('#mark').click()
  console.log(engine, 'circle RGB differences', counts.join(' '))
}
async function touch() {
  const p = await open('ko', true)
  await p.locator('#skip').tap()
  await p.locator('#lighting label').nth(1).tap()
  await p.locator('#cue').tap()
  const visible = () =>
    p.locator('#board').evaluate((c) => {
      const r = c.getBoundingClientRect()
      return r.top >= 0 && r.bottom <= innerHeight
    })
  assert.ok(await visible(), 'pin the board while changing options')
  const a = (await state(p)).angle
  await p.locator('#cw').tap()
  assert.equal(relative((await state(p)).angle, a), 60)
  await p.locator('#step').tap()
  const b = p.locator('#land button')
  await b.nth(0).tap()
  assert.deepEqual((await state(p)).choices, ['stone'])
  await b.nth(5).tap()
  assert.deepEqual((await state(p)).choices, ['ice'])
  assert.ok(await visible())
  await p.close()
  console.log(engine, 'emulated phone tap and pinned comparison passed')
}
async function layouts() {
  const p = await open('en')
  let total = 0
  for (let phase of ['trial', 'lab']) {
    if (phase === 'lab') {
      await p.locator('#skip').click()
      await p.locator('#why summary').click()
      await p.locator('#step').click()
    }
    for (const code of languages) {
      await lang(p, code)
      for (let [width, height] of sizes) {
        await p.setViewportSize({ width, height })
        const checks = await p.evaluate(() => {
          document.getElementById('description').open = true
          const list = []
          const html = document.documentElement
          for (const zoom of ['', '200%']) {
            html.style.fontSize = zoom
            if (html.scrollWidth > html.clientWidth + 2)
              list.push([zoom, 'doc', html.clientWidth, html.scrollWidth])
            const dial = document.getElementById('dial').getBoundingClientRect()
            const pos = document.getElementById('board').getBoundingClientRect()
            if (Math.abs(dial.width - dial.height) > 1 || Math.abs(pos.width - pos.height) > 1)
              list.push([zoom, 'square'])
            for (const node of document.querySelectorAll(
              'legend,label, p,h1,h2,a,summary,button,figcaption,.choices span',
            )) {
              const rect = node.getBoundingClientRect()
              if (!rect.width || !rect.height) continue
              if (
                rect.left < -2 ||
                rect.right > html.clientWidth + 2 ||
                (node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 3)
              )
                list.push([
                  zoom,
                  node.id || node.textContent.trim().slice(0, 15),
                  Math.round(rect.left),
                  Math.round(rect.right),
                  node.scrollWidth,
                ])
            }
          }
          html.style.fontSize = ''
          return list
        })
        if (checks.length) errors.push([phase, code, width, checks.slice(0, 5)])
        total += 2
      }
    }
  }
  await p.close()
  console.log(engine, total, 'layouts checked, errors', errors.length)
  if (errors.length) console.log(JSON.stringify(errors.slice(0, 10)))
}
try {
  if (!process.argv.includes('--layout')) {
    await comparison()
    await touch()
  }
  if (!process.argv.includes('--review')) await layouts()
  assert.deepEqual(requests, [])
  assert.deepEqual(errors.slice(0, 1), [])
} finally {
  await browser.close()
}
