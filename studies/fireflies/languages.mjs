// MIT · Realism Lab contributors. Optional offline checks with Playwright and Chromium.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const site = new URL('./index.html', import.meta.url)
const tags = ['en', 'ko', 'ja', 'zh-Hant', 'zh-Hans', 'fr', 'de', 'pt-BR', 'es']
const failures = []
const browser = await chromium.launch({args: ['--use-angle=swiftshader']})
let states = 0, controls = 0, canvasChecks = 0
const options = {viewport: {width: 320, height: 790}, hasTouch: true, isMobile: true}

async function open() {
  const page = await browser.newPage(options)
  page.setDefaultTimeout(8000)
  page.on('pageerror', e => failures.push(e.message))
  page.on('request', r => {
    if (!r.url().startsWith(new URL('./', site).href)) failures.push(r.url())
  })
  return page
}

async function load(page, tag, width = 320) {
  await page.setViewportSize({width, height: 790})
  await page.goto(site.href + '?lang=' + tag + '&view=pond&w=' + width + '#study')
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
}

async function switchTo(page, tag) {
  await page.locator('#locale').selectOption(tag)
  const link = new URL(page.url())
  assert.equal(link.searchParams.get('lang'), tag)
  assert.equal(link.searchParams.get('view'), 'pond')
  assert.equal(link.hash, '#study')
}

async function audit(page, tag, phase, scene) {
  // Wait for the input event, drawing and resulting layout to settle.
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
  const result = await page.evaluate(({tag, phase, scene}) => {
    const broken = []
    const root = document.documentElement
    const el = name => document.getElementById(name)
    const text = name => el(name).textContent
    const all = JSON.parse(text('words'))
    const t = all[tag]
    const check = (condition, description) => { if (!condition) broken.push(description) }
    const format = n => n.toLocaleString(tag)
    const distance = n => (n < 0 ? '−' : n > 0 ? '+' : '') +
      Math.abs(n).toLocaleString(tag, {minimumFractionDigits: 1}) + ' m'
    const fill = (s, args) => s.replace(/\{(\w+)\}/g, (_, k) => args[k])
    const labels = {...t, positive: distance(1.6), negative: distance(-1.6), drop: '49 cm'}
    check(root.lang === tag && el('locale').value === tag && el('locale').getAttribute('aria-label') === t.language, 'language')
    check(document.title === t.title + ' · Realism Lab', 'page title')
    check(getComputedStyle(root).fontSize === '32px' && root.scrollWidth <= innerWidth, ['page width', root.scrollWidth, innerWidth])
    check(!/\{\w+\}|undefined|\[object Object\]/.test(document.body.innerText), 'unresolved labels')
    for (const node of document.querySelectorAll('[data-msg]')) {
      check(node.textContent === t[node.dataset.msg], node.dataset.msg)
    }
    for (const node of document.querySelectorAll('[data-rich]')) {
      check(node.textContent === fill(t[node.dataset.rich], labels), node.dataset.rich)
    }
    check(el('still').querySelector('img').alt === t.poster, 'poster description')
    if (scene) {
      const [mode, wrong, blocked, total, angle, post, lowered, previous] = scene
      check(!el('controls').hidden && el('still').hidden && document.querySelector('details').open, 'view')
      check(el('controls').elements.mode.value === mode && +el('angle').value === angle &&
        +el('post').value === post && el('lower').checked === lowered, 'camera, stone, swarms and mode')
      check(text('errors') === format(wrong) && text('covered') === format(blocked) && text('samples') === format(total),
        ['readings', text('errors'), text('covered'), text('samples')])
      check(el('errors').classList.contains('exact') === (wrong === 0), 'zero-error indicator')
      check(el('degrees').value === angle + '°' && el('metres').value === distance(post), 'axes')
      const a = fill(t.angleText, {value: format(angle)}), x = fill(t.postText, {value: format(post)})
      check(el('angle').getAttribute('aria-valuetext') === a && el('post').getAttribute('aria-valuetext') === x, 'spoken axes')
      const picture = fill(lowered ? t.sceneLow : t.sceneHigh, {angle: a, post: x})
      check(document.querySelector('canvas').getAttribute('aria-label') === picture, 'canvas description')
      const compare = previous ? fill(t.back, {name: t[previous]}) : t.compare
      check(text('compare') === compare, ['comparison history', text('compare'), compare])
      check(text('note') === fill(t[phase], labels), ['explanation', text('note')])
    } else {
      check(el('controls').hidden && !el('still').hidden && el('still').querySelector('img').naturalWidth === 1280, 'static view')
      check(text('fallback') === t[phase], 'static view explanation')
    }
    const selector = 'select, button, input, label, output, summary, a, h1, p, .scale, .metric, legend, [data-msg]'
    const visible = [...document.querySelectorAll(selector)].filter(n => n.getClientRects().length)
    for (const item of visible) {
      const box = item.getBoundingClientRect()
      if (box.left < -.5 || box.right > innerWidth + .5 || item.scrollWidth > item.clientWidth + 1 ||
          item.scrollHeight > item.clientHeight + 1 ||
          (item.matches('button,select,input[type=range],#methods label,.lower,summary') && (box.width < 40 || box.height < 40))) {
        broken.push([item.outerHTML.slice(0, 95), box.x, box.width, item.scrollWidth, item.scrollHeight])
      }
      if (item.matches('select')) {
        const style = getComputedStyle(item)
        const gc = document.createElement('canvas').getContext('2d')
        gc.font = style.font
        const available = item.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 17
        check(gc.measureText(item.selectedOptions[0].textContent).width <= available + .5, 'picker width')
      }
    }
    return {broken, count: visible.length}
  }, {tag, phase, scene})
  assert.deepEqual(result.broken, [], [tag, phase, page.viewportSize().width].join(' · '))
  controls += result.count
  states++
}

async function samePixels(page) {
  const equal = await page.evaluate(async () => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
    return window.originalPixels === document.querySelector('canvas').toDataURL()
  })
  assert.ok(equal, 'Changing language altered the canvas pixels')
  canvasChecks++
}

async function walk(page, tag, next, width) {
  await load(page, tag, width)
  const tap = selector => page.locator(selector).tap()
  const mode = id => tap('input[value="' + id + '"]')
  const see = (phase, ...scene) => audit(page, tag, phase, scene)
  await tap('summary')
  await see('rangeHigh', 'range', 829, 0, 2113, 30, 0, false)
  await mode('overlay')
  await see('overlayOff', 'overlay', 0, 0, 2113, 30, 0, false)
  await page.locator('#post').press('End')
  await see('overlayOn', 'overlay', 551, 551, 2113, 30, 1.6, false)
  await mode('late')
  await see('lateHigh', 'late', 0, 551, 2113, 30, 1.6, false)
  await page.locator('#angle').press('End')
  await page.locator('#post').press('Home')
  await mode('write')
  await see('writeHigh', 'write', 0, 495, 2153, 210, -1.6, false)
  await mode('center')
  await see('centerHigh', 'center', 0, 495, 2153, 210, -1.6, false)
  await tap('#compare')
  await see('clipHigh', 'clip', 0, 495, 2153, 210, -1.6, false, 'center')
  await tap('#lower')
  const split = ['clip', 0, 485, 2102, 210, -1.6, true, 'center']
  await see('clipLow', ...split)
  await page.evaluate(() => { window.originalPixels = document.querySelector('canvas').toDataURL() })
  await switchTo(page, next)
  await audit(page, next, 'clipLow', split)
  await samePixels(page)
  await switchTo(page, tag)
  await samePixels(page)
  await page.locator('#compare').press('Space')
  await see('centerLow', 'center', 274, 485, 2102, 210, -1.6, true)
  await mode('range')
  await see('rangeLow', 'range', 740, 485, 2102, 210, -1.6, true)
  await mode('late')
  await see('lateLow', 'late', 670, 485, 2102, 210, -1.6, true)
  await mode('write')
  await see('writeLow', 'write', 670, 485, 2102, 210, -1.6, true)
  await mode('overlay')
  await see('overlayOn', 'overlay', 1155, 485, 2102, 210, -1.6, true)
  await tap('#restore')
  await see('rangeHigh', 'range', 829, 0, 2113, 30, 0, false)
}

try {
  const page = await open()
  await load(page, 'unknown')
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  const books = await page.evaluate(() => JSON.parse(document.getElementById('words').textContent))
  assert.deepEqual(Object.keys(books).sort(), [...tags].sort())
  const vars = value => (value.match(/\{\w+\}/g) ?? []).sort()
  for (const [i, tag] of tags.entries()) {
    assert.deepEqual(Object.keys(books[tag]).sort(), Object.keys(books.en).sort())
    for (const [key, value] of Object.entries(books[tag])) {
      assert.ok(value.trim())
      assert.deepEqual(vars(value), vars(books.en[key]))
    }
    for (const width of [320, 375]) await walk(page, tag, tags[(i + 1) % tags.length], width)
  }
  // A lost context shows the poster. Restore the exact split and prior method.
  await load(page, 'ko')
  await page.locator('summary').tap()
  await page.locator('input[value=write]').tap()
  await page.locator('#lower').tap()
  await page.locator('#compare').tap()
  const final = ['clip', 0, 0, 2042, 30, 0, true, 'write']
  await audit(page, 'ko', 'clipLow', final)
  await page.evaluate(() => {
    window.loss = painter.gl.getExtension('WEBGL_lose_context')
    window.loss.loseContext()
  })
  await page.locator('#still').waitFor()
  for (const tag of tags) {
    await switchTo(page, tag)
    await audit(page, tag, 'lost')
  }
  await page.evaluate(() => window.loss.restoreContext())
  await page.locator('canvas').waitFor()
  await audit(page, 'es', 'clipLow', final)
  await page.close()

  const unavailable = await open()
  await unavailable.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : get.call(this, kind, ...args)
    }
  })
  await load(unavailable, 'fr')
  await unavailable.locator('summary').tap()
  for (const tag of tags) {
    await switchTo(unavailable, tag)
    await audit(unavailable, tag, 'unavailable')
  }
  assert.deepEqual(failures, [])
  console.log('Firefly crossing OK.', tags.length, 'languages,', states, 'screens,', controls,
    'element checks and', canvasChecks, 'unchanged canvases at 320/375 CSS px with 200% root text.')
} finally {
  await browser.close()
}
