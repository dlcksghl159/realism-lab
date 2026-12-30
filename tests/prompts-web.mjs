/** Static and enhanced editions. Use the clipboard double only inside Playwright. */
import assert from 'node:assert/strict'
import { engine, openBrowser } from './engines.mjs'
import { fieldGuide } from '../web/prompts/field.mjs'
import { edition, htmlName, languages } from '../web/prompts/guide.mjs'

const base = new URL('prompts/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const tags = Object.keys(languages)
const entries = new Map()
for (const tag of tags) {
  const data = await edition(tag)
  const { routes, name } = await fieldGuide(data)
  entries.set(tag, { ...data, routes, name })
}
const browser = await openBrowser()
const errors = []
async function open(options = {}) {
  const page = await browser.newPage({ viewport: { width: 1270, height: 811 }, ...options })
  page.setDefaultTimeout(12000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.status(), r.url()])
  })
  await page.addInitScript(() => {
    window.testClipboard = ''
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText(value) {
          if (window.refuse) throw Error('Clipboard unavailable')
          if (window.pauseCopy)
            await new Promise((r) => {
              window.finishCopy = r
            })
          window.testClipboard = value
        },
      },
    })
  })
  return page
}
function target(tag, id = '') {
  return new URL(htmlName(tag) + (id ? '#' + id : ''), base).href
}
async function go(p, tag, id = '') {
  await p.goto(target(tag, id))
  await p.waitForSelector('body.ready')
  await p.evaluate(() => document.fonts.ready)
}
async function bare() {
  const p = await open({ javaScriptEnabled: false })
  for (const t of tags) {
    const { issues, routes } = entries.get(t)
    await p.goto(target(t, 'controls'))
    assert.equal(await p.locator('article:visible').count(), 90)
    assert.equal(await p.locator('.item:visible').count(), 90)
    assert.equal(await p.locator('button:visible').count(), 0)
    assert.equal(await p.locator('article .field:visible').count(), 90)
    assert.deepEqual(
      await p.locator('article .field').evaluateAll((as) => as.map((a) => a.hash)),
      Object.values(routes).map((v) => '#' + v),
    )
    assert.equal(await p.locator('#controls .body').textContent(), issues[18].command)
    assert.equal(await p.locator('#lang nav a').count(), tags.length)
    assert.equal(await p.locator('html').getAttribute('lang'), t)
  }
  await p.close()
  console.log(engine, tags.length, 'editions without JavaScript')
}
async function use() {
  const p = await open(),
    click = (s) => p.locator(s).click()
  await go(p, 'en', 'carriers')
  for (const tag of tags) {
    const { ui, issues, groups, routes, name } = entries.get(tag)
    if (tag !== 'en') {
      await click('#lang summary')
      await click('#lang nav [lang="' + tag + '"]')
      await p.waitForSelector('html[lang="' + tag + '"] body.ready')
    }
    assert.equal(p.url(), target(tag, 'carriers'))
    assert.equal(
      await p.locator('#source').getAttribute('href'),
      'https://github.com/dlcksghl159/realism-lab/blob/main/i18n/' + tag + '/PROMPTS.md#q-carriers',
    )
    await p.locator('#still').evaluate((el) => el.decode())
    const checked = await p.evaluate(
      async ({ issues, groups, tag, routes, name }) => {
        const get = (q) => document.querySelector(q)
        const active = () => get('article:not([hidden])')
        const must = (expr, where) => {
          if (!expr) throw Error(tag + ': ' + where)
        }
        const topic = get('#topic')
        for (const group of Object.keys(groups)) {
          topic.value = group
          topic.dispatchEvent(new Event('change'))
          must(document.querySelectorAll('#choices li:not([hidden])').length === 6, group)
        }
        topic.value = ''
        topic.dispatchEvent(new Event('change'))
        const commands = new Set()
        for (const item of issues) {
          const { id, n, label, command, destination, image } = item
          const el = get('a.item[href="#' + id + '"]')
          el.click()
          must(active().id === 'entry-' + id, id)
          must(active().querySelector('h2').textContent === n + ' ' + label, id + ' heading')
          must(el.hasAttribute('aria-current') && el.hash === '#' + id, id + ' link')
          must(get('#action a').getAttribute('href') === destination, id + ' reference')
          const guide = get('#field')
          must(guide.textContent.trim() === name, id + ' field guide name')
          must(
            guide.href ===
              'https://github.com/dlcksghl159/realism-lab/blob/main/i18n/' +
                tag +
                '/GUIDE.md#' +
                routes[id],
            id + ' field guide',
          )
          must(get('#source').hash === '#q-' + id, id + ' prompt')
          must(get('#still').getAttribute('src') === '../' + image, id + ' image')
          must(
            [...document.querySelectorAll('#lang nav a')].every((a) => a.hash === '#' + id),
            id + ' languages',
          )
          get('#copy').click()
          await Promise.resolve()
          must(window.testClipboard === command, id + ' copied text')
          commands.add(window.testClipboard)
          get('#share').click()
          await Promise.resolve()
          must(window.testClipboard === new URL('#' + id, location.href).href, id + ' share')
        }
        return commands.size
      },
      { issues, groups, tag, routes, name },
    )
    assert.equal(checked, 90)
    await p.waitForURL(target(tag, 'parry'))
    await p.locator('.item[href="#carriers"]').click()
    await p.waitForURL(target(tag, 'carriers'))
    assert.equal(await p.locator('#copy span').textContent(), ui.copy)
  }
  await p.close()
  console.log(
    engine,
    90 * tags.length,
    'commands, images, field checks, study targets, clipboard payloads, shared links and language changes',
  )
}
async function search() {
  const p = await open()
  const q = p.locator('#q'),
    now = () => p.locator('article:visible').getAttribute('id')
  await go(p, 'ko')
  await q.focus()
  await q.evaluate((el) => {
    el.dispatchEvent(new Event('compositionstart'))
    el.value = 'ㅋㅁㄹ 벽'
    el.dispatchEvent(new Event('input', { bubbles: true }))
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
  })
  assert.equal(await now(), 'entry-prototype')
  await q.evaluate((el) => el.dispatchEvent(new Event('compositionend')))
  assert.equal(await now(), 'entry-camera')
  assert.equal(await p.locator('.item:visible').count(), 1)
  await q.fill('용용용없는검색어')
  assert(await p.locator('#empty').isVisible())
  assert(await p.locator('#view').isHidden())
  for (const ref of ['#field', '#source'])
    assert.equal(await p.locator(ref).evaluate((a) => a.hash), '')
  await p.locator('#show').click()
  assert.equal(await p.locator('.item:visible').count(), 90)
  await q.press('ArrowDown')
  await p.keyboard.press('End')
  await p.keyboard.press('Enter')
  assert.equal(await now(), 'entry-parry')
  await p.waitForURL(target('ko', 'parry'))
  await p.locator('#prev').click()
  await p.waitForURL(target('ko', 'many'))
  await p.goBack()
  await p.waitForSelector('#entry-parry:visible')
  await p.evaluate(() => {
    window.refuse = true
  })
  await p.locator('#copy').click()
  assert.equal(
    await p.evaluate(() => getSelection().toString()),
    entries.get('ko').issues.at(-1).command,
  )
  await p.locator('#share').click()
  assert.equal(await p.locator('#url').inputValue(), p.url())
  await p.evaluate(() => {
    window.refuse = false
    window.pauseCopy = true
  })
  await p.locator('#copy').click()
  await p.locator('#prev').click()
  await p.evaluate(() => window.finishCopy())
  assert.equal(await p.locator('#note').textContent(), '')
  await p.locator('#lang summary').click()
  await p.keyboard.press('Escape')
  assert(
    await p
      .locator('#lang summary')
      .evaluate((el) => document.activeElement === el && !el.parentNode.open),
  )
  await p.close()
  console.log(
    engine,
    'composition, initials, keyboard, missing results, history, delayed and denied copy',
  )
}
const sizes = [
  [320, 568, 1],
  [320, 640, 1.5],
  [360, 780, 1],
  [390, 844, 1],
  [412, 860, 1.35],
  [460, 915, 1],
  [568, 320, 1],
  [667, 375, 1],
  [768, 1024, 1],
  [820, 1024, 1],
  [821, 820, 1],
  [960, 600, 1.25],
  [1080, 744, 1],
  [1280, 800, 1],
  [1440, 900, 1],
  [1280, 860, 2],
]
async function layouts() {
  const p = await open()
  const bad = []
  for (const tag of tags) {
    await go(p, tag, 'camera')
    for (const [width, height, scale] of sizes) {
      await p.setViewportSize({ width, height })
      const faults = await p.evaluate(async (scale) => {
        document.documentElement.style.fontSize = scale * 100 + '%'
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        const get = (s) => document.querySelector(s)
        const notes = []
        const inspect = (id) => {
          if (document.documentElement.scrollWidth > innerWidth + 1) notes.push('page ' + id)
          for (const el of document.querySelectorAll(
            'h1,h2,.body,.ribbon,.tools,.mast,.topics,.item,#lang nav,#lang a,#position,#category,.reading,#source,#field,.books',
          )) {
            if (!el.offsetWidth) continue
            const b = el.getBoundingClientRect()
            if (b.left < -1 || b.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1)
              notes.push([
                id,
                el.tagName,
                el.className || el.id,
                Math.round(b.left),
                Math.round(b.right),
                el.clientWidth,
                el.scrollWidth,
              ])
          }
        }
        inspect('page')
        get('#lang').open = true
        inspect('menu')
        get('#lang').open = false
        if (get('#choices').hidden) get('#jump').click()
        inspect('topics')
        if (!get('#choices').hidden && get('#jump').offsetWidth) get('#jump').click()
        return notes.slice(0, 3)
      }, scale)
      if (faults.length) bad.push([tag, width, scale, faults])
    }
  }
  await p.close()
  if (bad.length) throw Error(bad.length + ' layouts: ' + JSON.stringify(bad.slice(0, 6)))
  console.log(engine, sizes.length * tags.length, 'responsive checks including text zoom')
}
async function touch() {
  const p = await open({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  await go(p, 'ko', 'camera')
  const tap = (s) => p.locator(s).tap()
  await tap('#jump')
  await tap('.item[href="#fold"]')
  assert(await p.locator('#entry-fold').isVisible())
  assert(await p.locator('#choices').isHidden())
  await tap('#copy')
  assert.equal(await p.evaluate(() => window.testClipboard), entries.get('ko').issues[80].command)
  await tap('.browse')
  assert(await p.locator('#choices').isVisible())
  await p.setViewportSize({ width: 844, height: 390 })
  await p.waitForSelector('#choices:visible')
  await tap('#next')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForSelector('#choices', { state: 'hidden' })
  assert(await p.locator('#entry-joints').isVisible())
  await p.close()
  console.log(engine, 'touch at 2x, copy, reopen, landscape and portrait')
}
try {
  const choose = process.argv.slice(2)
  for (const test of [bare, use, search, layouts, touch]) {
    if (!choose.length || choose.includes(test.name)) await test()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
