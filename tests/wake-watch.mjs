// Follow a paused print back to the actual experiment. Exercise stills separately.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
import { cue, frames, fps, cuts, scores } from '../studies/wake/film/timeline.mjs'
import { decode } from '../web/wake/deck.mjs'
import { index, timeAt } from '../web/wake/watch-time.mjs'
const listed = new URL('../web/wake/film.json', import.meta.url)
const copy = JSON.parse(await readFile(listed, 'utf8'))
const tags = Object.keys(copy)
const root = new URL('wake/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const pageUrl = new URL('watch.html', root).href
const table = scores()
for (let f = 0; f < frames; f++) {
  const q = cue(f, table),
    { deck, add, name } = table[index(f / fps)]
  assert.equal(name, q.title ? 'water' : q.name)
  const t = timeAt(
    { peak: deck.at + add, cut: cuts[q.i] / fps, speed: q.speed, rate: q.name === 'camera' ? 12 : 0 },
    f / fps,
  )
  const expected = deck.frame(q.time, true)
  assert.ok(Math.abs(expected.t - t) < 1e-10, 'Frame ' + f)
  if (!q.title) assert.deepEqual(deck.frame(t, true).errors, expected.errors)
}
const browser = await openBrowser({ channel: 'chromium' })
const errors = []
let layouts = 0,
  jumps = 0
const timeout = { timeout: 14000 }
async function ready(p, still = false) {
  await p.waitForFunction(
    (only) => {
      const v = document.querySelector('video')
      return (
        !document.querySelector('#still').hidden ||
        (!only &&
          v.readyState >= 1 &&
          !v.hasAttribute('aria-busy') &&
          !v.seeking &&
          !document.querySelector('#transport').hidden)
      )
    },
    still,
    timeout,
  )
}
const which = (p) => p.locator('#still').isVisible()
const watch = (p) => {
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('dialog', async (d) => {
    errors.push(d.message())
    await d.dismiss()
  })
}
async function trial(p, key, lang, T) {
  for (const [j, id] of ['a', 'b'].entries()) {
    const link = await p.locator('#' + id).getAttribute('href')
    assert.equal(new URL(link, p.url()).pathname, root.pathname)
    const state = decode(new URL(link, p.url()).hash, tags)
    assert.equal(state.language, lang)
    assert.equal(state.opts.trial, key)
    assert.equal(state.opts.fixed, !!j)
    if (key === 'camera') assert.equal(state.opts.rate, 12)
    assert.ok(Math.abs(state.time - T) < 1e-10, JSON.stringify({ link, T }))
  }
  jumps++
}
async function layoutsAt(p) {
  for (const [w, h] of [
    [320, 568],
    [365, 732],
    [390, 844],
    [465, 789],
    [466, 720],
    [720, 880],
    [721, 740],
    [920, 672],
    [921, 692],
    [1366, 768],
    [1755, 870],
  ]) {
    await p.setViewportSize({ width: w, height: h })
    // Wait for the resize notification and the next rendered opportunity.
    await p.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
    const issues = await p.evaluate(() => {
      const list = []
      const $ = (s) => document.querySelector(s)
      if (document.documentElement.scrollWidth > innerWidth + 1) list.push('horizontal scroll')
      for (const el of document.querySelectorAll(
        'button,a,.tag-line,#silent,summary,#moment,label,nav,select,#position',
      )) {
        const rect = el.getBoundingClientRect()
        if (!rect.height || !rect.width) continue
        if (rect.left < -1 || rect.right > innerWidth + 1) list.push(el.id + ' outside')
        if (el.scrollWidth > el.clientWidth + 3 && el.tagName !== 'SELECT' && el.tagName !== 'INPUT')
          list.push((el.id || el.tagName) + ' overflows ' + el.textContent.slice(0, 32))
      }
      if (
        !$('#transport').hidden &&
        $('video').getBoundingClientRect().bottom > $('#transport').getBoundingClientRect().top + 1
      )
        list.push('overlaid controls')
      if (!$('#transport').hidden) {
        const box = $('.screen').getBoundingClientRect()
        const media = $('video').getBoundingClientRect()
        if (Math.abs(media.width - box.width) > 1 || Math.abs(media.height - box.height) > 1)
          list.push('film size after fit')
      }
      return list
    })
    assert.deepEqual(issues, [], p.url() + ' ' + w + ' ' + JSON.stringify(issues))
    layouts++
  }
}
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  watch(p)
  await p.goto(pageUrl + '#ko/cloth', { waitUntil: 'domcontentloaded' })
  await ready(p)
  const supported = !(await which(p))
  if (supported) {
    await p.waitForFunction(
      () => document.querySelector('video').readyState >= 2 && !document.querySelector('video').seeking,
      null,
      timeout,
    )
    await p.locator('#toggle').click()
    await p.waitForFunction(() => document.querySelector('video').currentTime > 10.1, null, timeout)
    await p.locator('#toggle').click()
    await p.waitForFunction(() => document.querySelector('video').paused, null, timeout)
    await p.locator('#language').selectOption('en')
    await ready(p)
    assert.equal(await which(p), false)
    assert.ok((await p.locator('video').evaluate((v) => v.currentTime)) >= 10)
    for (const [k, entry] of table.entries()) {
      await p.locator('#cuts button').nth(k).click()
      await ready(p)
      const at = cuts[k + 1]
      await trial(p, entry.name, 'en', entry.deck.frame(cue(at, table).time, true).t)
      for (const frame of [at + 43, at + 270]) {
        await p.locator('#position').evaluate((v, n) => {
          v.value = n
          v.dispatchEvent(new Event('input'))
        }, frame)
        await ready(p)
        await trial(p, entry.name, 'en', entry.deck.frame(cue(frame, table).time, true).t)
        if (frame === at + 43) {
          await p.locator('#forward').click()
          await ready(p)
          await trial(p, entry.name, 'en', entry.deck.frame(cue(frame + 1, table).time, true).t)
          await p.locator('#previous').click()
          await ready(p)
          await trial(p, entry.name, 'en', entry.deck.frame(cue(frame, table).time, true).t)
        }
      }
    }
    await layoutsAt(p)
    await p.locator('#a').click()
    await p.waitForFunction(() => document.body.dataset.page === 'wake')
    const replay = await p.evaluate(() => JSON.parse(window.render_game_to_text()))
    assert.equal(replay.language, 'en')
    await p.locator('#help').click()
    assert.match(await p.locator('#watch').getAttribute('href'), /watch\.html#en\/marker$/)
  }
  const r = await browser.newPage()
  watch(r)
  // Some ports do not route native video through the page network stack.
  // Give the actual element an invalid local MP4 to exercise decode failure.
  const brokenMovie = () =>
    r.evaluate(() => {
      const v = document.getElementById('film')
      if (document.getElementById('still').hidden) {
        v.src = 'data:video/mp4;base64,AAECAwQ='
        v.load()
      }
    })
  await r.goto(pageUrl + '#en/marker', { waitUntil: 'domcontentloaded' })
  await brokenMovie()
  await ready(r, true)
  await r.locator('summary').click()
  for (const tag of tags) {
    await r.locator('#language').selectOption(tag)
    await brokenMovie()
    await ready(r, true)
    assert.equal(await r.locator('html').getAttribute('lang'), tag)
    const file = await r.locator('#mp4').getAttribute('href')
    assert.equal(file, '../media/wake/wake' + (tag === 'ko' ? '.ko' : '') + '.mp4')
    await r.evaluate(() => document.fonts.ready)
    assert.equal(await r.locator('#script article').count(), 4)
    for (const [k, entry] of table.entries()) {
      await r.locator('#cuts button').nth(k).click()
      await r.waitForFunction(
        (key) => {
          const img = document.querySelector('#still')
          return img.src.endsWith('/' + key + '.webp') && img.complete && img.naturalWidth === 1600
        },
        entry.name,
        timeout,
      )
      await trial(r, entry.name, tag, entry.deck.at + entry.add)
      assert.equal(await r.locator('#caption').textContent(), copy[tag].descriptions[k])
    }
    await layoutsAt(r)
  }
  assert.deepEqual(errors, [])
  console.log(engine, { supported, frames, jumps, layouts })
} finally {
  await browser.close()
}
