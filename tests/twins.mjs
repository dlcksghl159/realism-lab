/** Twin Lights. Check the offscreen pair and the change of controls in both builds. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const local = new URL('../skills/realism-lab/scripts/twins.html', import.meta.url).href
const remote = base + 'bearings/'
const tags = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'es', 'pt-BR', 'de', 'fr']
const browser = await openBrowser({ channel: 'chromium' })
const errors = []
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) errors.push(r.status() + ' ' + r.url())
  })
  page.setDefaultTimeout(20000)
  const id = (q) => page.locator('#' + q)
  const select = (q, v) => id(q).selectOption(String(v))
  const control = (name, value) => page.locator('[data-' + name + '="' + value + '"]')
  const fire = (name, value) => control(name, value).click()
  const click = (q) => id(q).click()
  const url = () => new URL(page.url())
  const scalar = (key) =>
    (url().protocol === 'file:' ? new URLSearchParams(url().hash.slice(1)) : url().searchParams).get(
      key,
    )
  const match = async (want) => {
    assert.equal(await id('status').getAttribute('data-answer'), want)
    assert.equal(await page.locator('[data-guess].correct').count(), want ? 1 : 0)
  }
  const guess = async (way, hit = true) => {
    await fire('guess', way)
    await match(hit ? 'hit' : 'miss')
  }
  for (const start of [local, remote]) {
    await page.setViewportSize({ width: 1412, height: 900 })
    await page.goto(start + (start === local ? '#' : '?') + 'lang=ko')
    assert.equal(await id('language').inputValue(), 'ko')
    assert.equal(await id('sweep').isChecked(), false)
    assert(await id('direction').isVisible())
    await page.evaluate(() => {
      const c = document.querySelector('canvas')
      window.capture = () =>
        new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer)
      window.frozen = window.capture()
    })
    await guess('L', false)
    await guess('R')
    const before = await id('pointer').textContent()
    await fire('r', 8)
    await match('')
    assert.equal(await id('pointer').textContent(), before)
    assert(
      await page.evaluate(() => {
        const later = window.capture()
        return window.frozen.every((v, i) => v === later[i])
      }),
    )
    await guess('L')
    await fire('r', 5)
    await guess('ahead')
    await click('look')
    assert(!(await id('direction').isVisible()))
    assert(
      await page.evaluate(() => {
        const after = window.capture()
        return window.frozen.some((v, i) => v !== after[i])
      }),
    )
    await fire('action', 'camera')
    await guess('ahead')
    await page.locator('#options summary').click()
    await select('pan', 2)
    await guess('R')
    await click('again')
    await fire('r', 5)
    await select('drift', -1)
    await guess('L')
    assert(await id('after').isVisible())
    await select('drift', 1)
    await guess('R')
    await select('mount', 0)
    await guess('L')
    await id('range').focus()
    await page.keyboard.press('ArrowRight')
    assert.equal(await id('range').inputValue(), '51')
    assert.equal(scalar('distance'), '51')
    assert.equal(scalar('mount'), '0')
    assert.equal(scalar('motion'), '1')
    await select('pan', 1)
    await page.reload()
    assert.equal(await id('range').inputValue(), '51')
    assert.equal(await id('pan').inputValue(), '1')
    assert.equal(await id('mount').inputValue(), '0')
    assert.equal(await id('drift').inputValue(), '1')
    assert.equal(await id('options').getAttribute('open'), '')
    await guess('L')
    const saved = await id('perma').inputValue()
    assert(
      saved.startsWith(
        start === local ? 'https://dlcksghl159.github.io/realism-lab/bearings/' : remote,
      ),
    )
    if (start === local) {
      await click('share')
      assert(await id('perma').isVisible())
    }
    for (const tag of tags) {
      await select('language', tag)
      assert.equal(await page.locator('html').getAttribute('lang'), tag)
      assert.equal(scalar('lang') || 'en', tag)
      assert.equal(await id('drift').inputValue(), '1')
      assert.equal(await id('range').inputValue(), '51')
      await match('hit')
      const region = { ko: 'kr', ja: 'jp', 'zh-Hans': 'sc', 'zh-Hant': 'tc' }[tag]
      for (const [width, zoom] of [
        [1366, 100],
        [875, 100],
        [675, 100],
        [390, 100],
        [320, 100],
        [320, 200],
        [780, 200],
      ]) {
        await page.setViewportSize({ width, height: 790 })
        const bad = await page.evaluate(
          async ({ zoom, region }) => {
            const html = document.documentElement
            const $ = (q) => document.querySelector(q)
            html.style.fontSize = zoom + '%'
            html.getBoundingClientRect()
            await document.fonts.ready
            const problems = []
            if (region)
              for (const n of ['Coast', 'Beacon']) {
                if (
                  ![...document.fonts].some(
                    (f) => f.status === 'loaded' && f.family.includes(n + region),
                  )
                )
                  problems.push('type ' + n)
              }
            if (html.scrollWidth > html.clientWidth + 1) problems.push('overflow ' + html.scrollWidth)
            for (const el of document.querySelectorAll(
              'fieldset,button,h1,header,label,p,aside,article,summary,legend,footer,h2',
            )) {
              if (!el.offsetWidth) continue
              if (el.scrollWidth > el.clientWidth + 3)
                problems.push([
                  el.id || el.tagName,
                  el.textContent.trim().slice(0, 22),
                  el.scrollWidth,
                  el.clientWidth,
                ])
            }
            const rect = (q) => $(q).getBoundingClientRect()
            const look = rect('#look'),
              area = rect('.land')
            if (
              look.top < area.top - 1 ||
              look.bottom > area.bottom + 1 ||
              look.left < area.left - 1 ||
              look.right > area.right + 1
            )
              problems.push('look')
            const map = rect('#plan')
            for (const label of document.querySelectorAll('#plan text')) {
              const r = label.getBoundingClientRect()
              if (
                r.left < map.left - 1 ||
                r.right > map.right + 1 ||
                r.top < map.top - 1 ||
                r.bottom > map.bottom + 1
              )
                problems.push('map ' + label.textContent)
            }
            if (/(?:undefined|NaN|\{\w+\})/.test(document.body.innerText)) problems.push('text')
            return problems
          },
          { zoom, region },
        )
        if (bad.length) errors.push([start === local ? 'file' : 'host', tag, width, zoom, ...bad])
      }
      await page.evaluate(() => (document.documentElement.style.fontSize = '100%'))
      await page.setViewportSize({ width: 1366, height: 830 })
    }
    await click('again')
    await match('')
    assert.equal(scalar('turn'), null)
    assert.equal(scalar('motion'), null)
    assert(await id('direction').isVisible())
    assert.equal(await id('language').inputValue(), 'fr')
    await page.goto(
      start +
        (start === local ? '#' : '?') +
        'lang=constructor&view=-2&distance=98&mount=evil&motion=2',
    )
    assert.equal(await id('language').inputValue(), 'en')
    assert.equal(await id('range').inputValue(), '20')
    assert.equal(await id('pan').inputValue(), '0')
    assert.equal(await id('drift').inputValue(), '0')
    assert.equal(await id('mount').inputValue(), '3')
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(remote + '?lang=ko')
  assert(await id('sweep').isChecked())
  await click('look')
  await click('again')
  await page.waitForTimeout(720)
  assert(await id('direction').isVisible())
  assert.equal(scalar('view'), null)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() => document.querySelector('#sweep').disabled)
  if (errors.length) {
    console.log(errors.length, 'issues')
    console.log(errors.slice(0, 5))
    assert.fail('UI checks')
  }
  console.log(
    engine,
    'Twin Lights, same image, opposite turns, recenter, drift and camera. Two editions × nine languages × seven layouts.',
  )
} finally {
  await browser.close()
}
