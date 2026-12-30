/** Compare the two 320 px previews with the actual homepage at that size. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
import { languages, read } from '../web/prompts/guide.mjs'
import { readCover } from '../studies/reed/cover/crop.mjs'
import { measureHud } from '../skills/realism-lab/scripts/landmarks.mjs'

const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const tags = Object.keys(languages)
const copy = JSON.parse(await read('web/home/cover.json'))
const url = (tag) => new URL(tag === 'en' ? './' : 'index.' + tag + '.html', base).href
const example = new URL('cover/', base).href
const browser = await openBrowser()
const viewport = { width: 320, height: 844 }
const prefs = { reducedMotion: 'reduce', viewport }
const errors = []
const failures = []
const pixel = 0.1
const layout = async (p) =>
  p.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
const close = (a, b, id) => assert(Math.abs(a - b) < pixel, [id, a, b].join(' '))

function probe() {
  const one = (q) => document.querySelector(q)
  const width = document.documentElement.clientWidth
  const issues = []
  const narrow = matchMedia('(max-width:700px)').matches
  if (narrow === one('.selection').hidden) issues.push('breakpoint')
  if (width + 1 < document.documentElement.scrollWidth) issues.push('body')
  for (const el of document.querySelectorAll(
    'button, select, header, h1, h2, aside, .links a, .panels, .reading, legend, #visibility, fieldset, #intro, #compare, .controls, #size, .lead',
  )) {
    if (!el.getClientRects().length) continue
    const r = el.getBoundingClientRect()
    if (r.left < -1 || r.right > width + 1 || (el.clientWidth && el.scrollWidth > el.clientWidth + 2))
      issues.push(el.id || el.className || el.tagName)
  }
  const boxes = Array.from(document.querySelectorAll('.shot iframe'), (el) => el.getBoundingClientRect())
  if (!narrow && boxes.some((b) => Math.abs(b.width - 320) > 0.01 || Math.abs(b.y - boxes[0].y) > 0.01))
    issues.push('image registration')
  for (const el of document.querySelectorAll('article')) {
    const q = (s) => el.querySelector(s).getBoundingClientRect()
    const img = q('iframe'),
      marks = q('.marks'),
      slot = q('.shot'),
      control = q('rect.guide')
    if (
      Math.abs(img.width - slot.width) > 1 ||
      Math.abs(img.left - marks.left) > 0.5 ||
      Math.abs(img.top - marks.top) > 0.5 ||
      control.bottom > slot.bottom + 1
    )
      issues.push('framing ' + el.id)
  }
  return issues
}

async function wait(p, tag) {
  await p.waitForFunction(
    (t) =>
      document.documentElement.lang === t &&
      document.querySelector('#pair').getAttribute('aria-busy') === 'false',
    tag,
  )
  assert(await p.locator('#failure').isHidden(), tag)
  await p.evaluate(() => document.fonts.ready)
  await layout(p)
}

async function reference(first) {
  const p = await browser.newPage(prefs)
  if (first)
    await p.route('**/front.css*', async (route) => {
      const response = await route.fetch()
      const [body, tail] = (await response.text()).split('/* Cover framing */')
      assert(tail)
      await route.fulfill({ response, body })
    })
  return p
}

async function checkGap(p, page, tag, index, pct, point = 'eye') {
  const article = p.locator(index ? '#panel-b' : '#panel-a')
  const frame = await article.locator('iframe').elementHandle()
  const preview = await frame.contentFrame()
  const actual = await page.evaluate(readCover)
  const sample = await preview.evaluate(readCover)
  const control = (data) => data.overlays.find((m) => m.id === '.switch div')
  const obj = sample.marks.find((m) => m.id === point)
  const group = control(sample)
  const id = [tag, index, pct, point].join(' ')
  // The previews begin below the site navigation. Compare relative screen coordinates.
  const dy = actual.view[1] - sample.view[1]
  for (const [j, v] of control(actual).rect.entries())
    close(v, group.rect[j] + (j % 2 ? dy : 0), id + ' edge ' + j)
  for (const [j, row] of actual.marks.entries()) {
    const test = sample.marks[j]
    close(row.x, test.x, id + ' x')
    close(row.y, test.y + dy, id + ' y')
    close(row.radius, test.radius, id + ' radius')
  }
  const circle = article.locator('circle.guide')
  for (const [attr, expect] of [
    ['cx', obj.x],
    ['cy', obj.y],
    ['r', obj.radius],
  ])
    close(Number(await circle.getAttribute(attr)), expect, id + ' ' + attr)
  const gap = measureHud([0, 0, 320, 844], [obj], [group]).closest.gap
  const display =
    new Intl.NumberFormat(tag, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
      signDisplay: 'exceptZero',
    }).format(gap) + ' px'
  assert.equal(await article.locator('.reading strong').innerText(), display, id)
  assert.equal(await article.getAttribute('data-state'), gap > 0 ? 'clear' : gap === 0 ? 'touch' : 'hidden')
  assert.equal(await p.locator('.selection button strong').nth(index).innerText(), display, id)
  return gap
}

try {
  const pages = [await reference(true), await reference(false)]
  const p = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 890 } })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  const q = (s) => p.locator(s)
  await p.goto(example + '#constructor/501/__proto__')
  await wait(p, 'en')
  assert.equal(await q('#size').inputValue(), '200')
  assert.equal(await q('[data-point=eye]').getAttribute('aria-pressed'), 'true')
  let cases = 0
  for (const tag of tags) {
    await p.setViewportSize({ width: 1376, height: 860 })
    await p.evaluate(() => (document.documentElement.style.fontSize = ''))
    await q('#language').selectOption(tag)
    await wait(p, tag)
    assert.equal(await q('h1').innerText(), copy[tag].title)
    assert.equal(await q('#home').evaluate((e) => e.href), url(tag))
    assert.equal(await q('#hud').evaluate((e) => e.hash), '#' + tag)
    assert.equal(await q('iframe').count(), 2)
    assert.equal(await q('iframe[sandbox="allow-same-origin"][tabindex="-1"]').count(), 2)
    await Promise.all(
      pages.map(async (page) => {
        await page.goto(url(tag))
        await page.evaluate(async () => {
          await document.querySelector('#studio').decode()
          await document.fonts.ready
        })
      }),
    )
    for (const pct of [100, 133, 200]) {
      await q('[data-size="' + pct + '"]').click()
      await Promise.all(
        pages.map((page) => page.evaluate((x) => (document.documentElement.style.fontSize = x + '%'), pct)),
      )
      await layout(p)
      const gaps = await Promise.all(pages.map((pg, i) => checkGap(p, pg, tag, i, pct)))
      if (pct === 100) close(gaps[0], gaps[1], tag)
      if (pct === 200) assert(gaps[0] < 0 && gaps[1] > 150, tag + ' ' + gaps)
      cases += 2
    }
    for (const key of ['crown', 'tip', 'eye']) {
      await q('[data-point="' + key + '"]').click()
      await layout(p)
      await Promise.all(pages.map((pg, i) => checkGap(p, pg, tag, i, 200, key)))
    }

    for (const zoom of [100, 200]) {
      await p.evaluate((x) => (document.documentElement.style.fontSize = x + '%'), zoom)
      for (const width of [1440, 1151, 1150, 922, 820, 701, 700, 414, 390, 320]) {
        await p.setViewportSize({ width, height: 844 })
        await layout(p)
        const found = await p.evaluate(probe)
        if (found.length) failures.push({ tag, width, zoom, found })
      }
    }
    for (const id of ['b', 'a']) {
      await q('button[data-view=' + id + ']').click()
      assert(await q('#panel-' + id).isVisible())
      assert(await q('#panel-' + (id === 'a' ? 'b' : 'a')).isHidden())
    }
  }
  await p.evaluate(() => (document.documentElement.style.fontSize = ''))
  await q('#outlines').focus()
  await p.keyboard.press('Space')
  assert(await q('#panel-a .marks').isHidden())
  await p.keyboard.press('Space')
  assert(await q('#panel-a .marks').isVisible())
  await q('#size').focus()
  await p.keyboard.press('Home')
  await p.keyboard.press('ArrowRight')
  assert.equal(await q('#amount').innerText(), '101%')
  await q('[data-point=crown]').click()
  await p.evaluate(() => {
    const select = document.querySelector('select')
    for (const value of ['de', 'ko', 'es', 'zh-Hant', 'ja', 'ko']) {
      select.value = value
      select.dispatchEvent(new Event('change'))
    }
  })
  await wait(p, 'ko')
  await p.waitForFunction(() => location.hash === '#ko/101/crown')
  await p.reload()
  await wait(p, 'ko')
  assert.equal(await q('#size').inputValue(), '101')
  assert.equal(await q('[data-point=crown]').getAttribute('aria-pressed'), 'true')
  await p.route('**/lens.webp', (r) => r.abort())
  await p.goto(example + '?offline=1#ko/200/eye')
  await q('#failure').waitFor()
  await p.unroute('**/lens.webp')
  await q('#retry').click()
  await wait(p, 'ko')
  assert.equal(await q('#panel-a').getAttribute('data-state'), 'hidden')
  assert.deepEqual(errors, [])
  if (failures.length) console.log('Layout', failures.length, failures.slice(0, 6))
  assert.equal(failures.length, 0)
  console.log(
    engine,
    cases,
    'homepage comparisons,',
    tags.length * 20,
    'viewer layouts, restorable links and retry',
  )
} finally {
  await browser.close()
}
