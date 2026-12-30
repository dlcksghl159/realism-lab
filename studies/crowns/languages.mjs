// Offline language and reflow checks. Run alongside test.mjs without --save.
import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const tags = ['en', 'ko', 'ja', 'zh-Hant', 'zh-Hans', 'fr', 'de', 'pt-BR', 'es']
const local = new URL('index.html', import.meta.url)
const browser = await chromium.launch({
  headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
})

function inspect (tag) {
  const byId = id => document.getElementById(id)
  const text = JSON.parse(byId('crowns-copy').textContent)[tag]
  const errors = []
  const check = (condition, name) => { if (!condition) errors.push(name) }
  check(document.documentElement.lang === tag && byId('language').value === tag, 'language')
  check(document.title === text.title + ' · ' + text.study, 'title')
  for (const el of document.querySelectorAll('[data-copy]')) {
    check(el.textContent === text[el.dataset.copy], el.dataset.copy)
  }
  for (const id of ['results', 'trace']) check(byId(id).textContent === text[id], id)
  for (const id of ['prev', 'next', 'rail']) {
    check(byId(id).getAttribute('aria-label') === text[id === 'rail' ? 'position' : id], id)
  }
  for (const [key, name] of [['left', 'a'], ['right', 'b']]) {
    const select = byId(key)
    const letter = name.toUpperCase()
    const canvas = byId(name)
    check(canvas.closest('section').getAttribute('aria-label') === text.view.replace('{id}', letter), 'view')
    check(select.getAttribute('aria-label') === text.method.replace('{id}', letter), 'method')
    for (const item of select.options) check(text[item.value] === item.text, item.value)
    check(select.previousElementSibling.textContent === text[select.value], 'selected ' + key)
    const view = canvas.getAttribute('aria-label')
    for (const label of [text.scene.replace('{id}', letter), text[select.value], text.width, text.row, text.triangles]) {
      check(view.includes(label), 'canvas ' + label)
    }
  }
  const leg = byId('leg').textContent
  const rail = byId('rail')
  const sample = text.sample.replace('{n}', rail.value).replace('{total}', rail.max)
  check(byId('frame').textContent === sample, 'sample')
  check(rail.getAttribute('aria-valuetext') === leg + ', ' + sample, 'slider')
  check(!document.body.innerText.includes('undefined') && !/\{\w+\}/.test(document.body.innerText), 'copy')
  check(document.documentElement.scrollWidth === innerWidth, 'page width')
  for (const el of document.querySelectorAll('main, main *:not(option)')) {
    if (!el.clientWidth || el.matches('.marker')) continue
    const box = el.getBoundingClientRect()
    check(box.left >= -1 && box.right <= innerWidth + 1 && el.scrollWidth <= el.clientWidth + 1,
      (el.id || el.className || el.tagName) + ' overflows ' + el.scrollWidth + '/' + el.clientWidth)
  }
  const pen = document.createElement('canvas').getContext('2d')
  for (const el of document.querySelectorAll('.setup select')) {
    const css = getComputedStyle(el)
    pen.font = css.fontWeight + ' ' + css.fontSize + ' ' + css.fontFamily
    const width = pen.measureText(el.selectedOptions[0].text).width +
      parseFloat(css.paddingLeft) + parseFloat(css.paddingRight) + 16
    check(width <= el.clientWidth + 1, el.id + ' clipped ' + width + '/' + el.clientWidth)
  }
  const top = id => byId(id).getBoundingClientRect().top
  check(top('prev') === top('next'), 'step buttons')
  if (innerWidth > 700) check(top('a') === top('b'), 'panel alignment')
  return errors
}

try {
  const page = await browser.newPage({ offline: true, hasTouch: true, viewport: { width: 320, height: 740 } })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', req => { if (!req.url().startsWith('file:')) errors.push(req.url()) })
  const rail = page.locator('#rail')
  const label = id => page.locator('#' + id).textContent()
  const verify = async (tag, detail) => {
    const failures = await page.evaluate(inspect, tag)
    assert.deepEqual(failures, [], [tag, detail, failures.join(', ')].join(' '))
  }
  for (const [i, tag] of tags.entries()) {
    await page.goto(local.href + '?lang=' + tag + '&other=keep')
    const words = await page.evaluate(tag => JSON.parse(document.getElementById('crowns-copy').textContent)[tag], tag)
    for (const key of ['language', 'stand', 'speed']) {
      const select = page.getByRole('combobox', { name: words[key], exact: true })
      assert.equal(await select.getAttribute('id'), key)
    }
    assert.equal(await page.locator('#warning').isHidden(), true)
    assert.equal(await rail.inputValue(), '19')
    assert.equal(await label('play'), words.play)
    assert.equal(await label('turn'), words.retreat)
    assert.equal(await page.locator('#left option').count(), 10)
    await page.tap('summary')
    await page.selectOption('#left', 'both')
    for (const scale of ['100%', '200%']) {
      await page.evaluate(size => { document.documentElement.style.fontSize = size }, scale)
      for (const width of [1160, 920, 701, 430, 375, 320]) {
        await page.setViewportSize({ width, height: 740 })
        await verify(tag, width + ' at ' + scale)
      }
    }
    await page.selectOption('#left', 'cut')
    await page.tap('#switch')
    await page.tap('#next')
    assert.equal(await rail.inputValue(), '20')
    const expectedWidth = new Intl.NumberFormat(tag).format(40.26)
    assert.equal(await page.locator('#data-a strong').first().textContent(), expectedWidth + ' px')
    await page.tap('#prev')
    await page.tap('#turn')
    assert.equal(await rail.inputValue(), '101')
    assert.equal(await label('turn'), words.approach)
    await page.selectOption('#speed', '3')
    assert.equal(await rail.inputValue(), '808')
    await page.selectOption('#stand', '802')
    assert.equal(await page.locator('#right option').count(), 3)
    await page.check('#track')
    await page.check('#mask')
    await verify(tag, 'on the return')
    // The same frame, both rendered masks and all choices survive an in-place language change.
    const other = tags[(i + 1) % tags.length]
    const state = () => page.evaluate(() => ({
      views: [...document.querySelectorAll('canvas')].map(c => c.toDataURL()),
      controls: [...document.querySelectorAll('input,select:not(#language)')].map(el => [el.value, el.checked]),
      markers: [...document.querySelectorAll('.marker')].map(el => [el.hidden, el.style.cssText])
    }))
    const before = await state()
    await page.selectOption('#language', other)
    assert.deepEqual(await state(), before)
    assert.equal(new URL(page.url()).searchParams.get('lang'), other)
    assert.equal(new URL(page.url()).searchParams.get('other'), 'keep')
    await verify(other, 'in-place change')
    await page.tap('#play')
    await page.selectOption('#language', tag)
    await page.waitForFunction(() => Number(document.getElementById('rail').value) > 809)
    assert.equal(await label('play'), words.pause)
    await page.tap('#play')
    assert.equal(await label('play'), words.play)
    await rail.press('End')
    assert.equal(await label('play'), words.replay)
    await verify(tag, 'replay')
    await rail.press('Home')
    await rail.press('ArrowRight')
    assert.equal(await rail.inputValue(), '1')
    console.log(tag, 'layout, masks, step, return, playback, keyboard')
  }
  // The preview must also be localized when a graphics context is unavailable.
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : get.call(this, kind, ...args)
    }
  })
  await page.goto(local.href + '?lang=constructor')
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  for (const tag of tags) {
    await page.selectOption('#language', tag)
    assert.equal(await page.locator('#warning').isVisible(), true)
    const method = page.locator('#left')
    await method.press('Home')
    const options = await page.locator('#left option').evaluateAll(items => items.map(o => o.value))
    for (const [i, key] of options.entries()) {
      if (i) await method.press('ArrowDown')
      assert.equal(await method.inputValue(), key)
      assert.equal(await rail.inputValue(), '19')
      await verify(tag, 'preview ' + key)
    }
  }
  const basic = await browser.newPage({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 740 } })
  await basic.goto(local.href)
  assert.equal(await basic.locator('main').isHidden(), true)
  for (const tag of tags) {
    const note = basic.locator('noscript p[lang="' + tag + '"]')
    assert.equal(await note.isVisible(), true)
    assert.equal(await note.locator('a[download]').count(), 2)
  }
  assert.deepEqual(errors, [])
  console.log(browser.version(), tags.length, 'languages, offline fallback and invalid query passed')
} finally {
  await browser.close()
}
