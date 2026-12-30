/** Check the printed time, paused position, video transport and actual game separately. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { openBrowser, engine } from './engines.mjs'
import { position, link, stamp, starts, subtitles, slot } from '../web/glass/film/time.mjs'
const words = JSON.parse(await readFile(new URL('../web/glass/film/words.json', import.meta.url)))
const tags = Object.keys(words)
const site = new URL('glass/film.html', process.env.LAB_URL || 'http://127.0.0.1:4178/').href
const b = await openBrowser({
  channel: 'chromium',
  args: process.env.LAB_GPU
    ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu']
    : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
const errors = []
async function create() {
  const p = await b.newPage({ viewport: { width: 1184, height: 786 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(20000)
  p.on('pageerror', (e) => errors.push(e.message))
  return p
}
async function load(p, fragment) {
  await p.goto(site + fragment, { waitUntil: 'domcontentloaded' })
  await p.waitForSelector('body[data-ready]')
}
async function state(p) {
  return p.evaluate(() => {
    const el = (id) => document.getElementById(id),
      v = el('video')
    const active = (id) =>
      [...el(id).children].findIndex((a) => a.getAttribute('aria-current') === 'time')
    return {
      tag: document.documentElement.lang,
      hash: location.hash,
      frame: +el('seek').value,
      stamp: el('time').value,
      left: el('prev').disabled,
      right: el('next').disabled,
      media: v.readyState,
      time: v.currentTime,
      paused: v.paused,
      chapter: active('chapters'),
      sub: active('words'),
      cue: el('now').textContent,
      open: el('list').open,
      cover: !el('cover').hidden,
      actions: ['first', 'second', 'match']
        .filter((id) => el(id).getClientRects().length > 0)
        .map((id) => el(id).getAttribute('href')),
    }
  })
}
async function check(p, tag, k, missing = false) {
  try {
    await p.waitForFunction(
      ([tag, k, missing]) => {
        const v = document.getElementById('video')
        return (
          location.hash === '#' + tag + '/' + k &&
          v.paused &&
          (missing || (v.readyState >= 2 && !v.seeking && Math.abs(v.currentTime * 30 - k) < 1.8))
        )
      },
      [tag, k, missing],
    )
  } catch (e) {
    console.error('Expected', tag, k, await state(p))
    throw e
  }
  const s = await state(p)
  assert.deepEqual(
    [s.frame, s.tag, s.stamp, s.left, s.right, s.cover],
    [k, tag, stamp(k), k === 0, k === 779, false],
    JSON.stringify(s),
  )
  assert.equal(s.chapter, slot(starts, k))
  assert.equal(s.sub, slot(subtitles, k))
  assert.equal(s.cue, words[tag].cues[s.sub])
  assert.deepEqual(
    s.actions,
    position(k).map((a) => link(a, tag)),
  )
}
const click = (p, id) => p.locator('#' + id).click()
const change = (p, tag) => p.selectOption('#language', tag)
async function jump(p, k) {
  await p.locator('#seek').evaluate((el, k) => {
    el.value = k
    el.dispatchEvent(new Event('input'))
  }, k)
}
async function follow(p, id, f, j, lang) {
  const expected = position(f)[j]
  await click(p, id)
  await p.waitForFunction(() => typeof window.render_game_to_text === 'function')
  const actual = await p.evaluate(() => JSON.parse(render_game_to_text()))
  assert.equal(actual.lang, lang)
  assert.equal(actual.press, expected.press)
  assert.equal(actual.t, expected.t)
  assert.equal(actual.picture.view, expected.view)
  await p.goBack({ waitUntil: 'domcontentloaded' })
  await check(p, lang, f)
}
async function media(p) {
  await load(p, '#ko')
  await p.waitForFunction(() => document.getElementById('video').readyState >= 1)
  const s = await state(p)
  assert(s.paused && s.cover && !s.open && s.hash === '#ko', JSON.stringify(s))
  await click(p, 'sound')
  assert(await p.locator('#video').evaluate((v) => v.muted))
  await p.selectOption('#speed', '0.5')
  await click(p, 'cover')
  await p.waitForFunction(() => {
    const v = document.getElementById('video')
    return (
      !v.paused &&
      v.currentTime > 0.3 &&
      v.playbackRate === 0.5 &&
      !document.getElementById('stop').hidden
    )
  })
  await click(p, 'stop')
  const stopped = await state(p)
  assert(stopped.frame > 0 && stopped.frame < 276)
  await check(p, 'ko', stopped.frame)
  assert.equal(await p.evaluate(() => document.activeElement.id), 'match')
  await p.reload({ waitUntil: 'domcontentloaded' })
  await check(p, 'ko', stopped.frame)
  await click(p, 'sound')
  await click(p, 'toggle')
  await p.waitForFunction(() => !document.getElementById('video').paused)
  await change(p, 'ja')
  await p.waitForFunction(() => document.getElementById('video').paused)
  await check(p, 'ja', (await state(p)).frame)
  await jump(p, 371)
  await check(p, 'ja', 371)
  await click(p, 'next')
  await check(p, 'ja', 372)
  await p.evaluate(() => {
    const hit = (id) => document.getElementById(id).click()
    for (let i = 0; i < 9; i++) hit('next')
    for (let i = 0; i < 5; i++) hit('prev')
  })
  await check(p, 'ja', 376)
  await jump(p, 509)
  await check(p, 'ja', 509)
  await p.locator('#seek').press('ArrowRight')
  await check(p, 'ja', 510)
  await p.locator('#seek').press('End')
  await check(p, 'ja', 779)
  await p.locator('#seek').press('Home')
  await check(p, 'ja', 0)
  await p.reload({ waitUntil: 'domcontentloaded' })
  await check(p, 'ja', 0)
  await change(p, 'fr')
  await p.locator('#chapters button').nth(2).click()
  await check(p, 'fr', 276)
  await click(p, 'list summary')
  await p.locator('#words button').nth(3).click()
  await check(p, 'fr', 189)
  await follow(p, 'match', 189, 0, 'fr')
  await load(p, '#ko/452')
  await check(p, 'ko', 452)
  await follow(p, 'first', 452, 0, 'ko')
  await follow(p, 'second', 452, 1, 'ko')
  await p.evaluate(() => {
    location.hash = '#de/408'
  })
  await check(p, 'de', 408)
}
async function space(p) {
  await load(p, '#en/452')
  await check(p, 'en', 452)
  await p.evaluate(() => {
    document.getElementById('list').open = true
  })
  let n = 0
  for (const [width, height] of [
    [320, 698],
    [390, 844],
    [622, 320],
    [819, 1062],
    [1036, 644],
    [1262, 768],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height })
    for (const scale of [100, 200]) {
      await p.evaluate((size) => (document.documentElement.style.fontSize = size + '%'), scale)
      for (const tag of tags) {
        await change(p, tag)
        // Text tracks can be selected independently of the persistent cue.
        const issues = await p.evaluate(async (tag) => {
          await document.fonts.ready
          const issues = []
          const doc = document.documentElement
          if (doc.scrollWidth > doc.clientWidth + 1)
            issues.push('page ' + doc.scrollWidth + '/' + doc.clientWidth)
          const $ = (id) => document.getElementById(id)
          const tracks = [...$('video').textTracks]
          if (tracks.length !== 9 || !$('vtt').href.endsWith('/' + tag + '.vtt'))
            issues.push('track set')
          if ($('now').textContent !== $('words').children[6].lastElementChild.textContent)
            issues.push('cue')
          const controls = [...document.querySelectorAll('a,button,summary,label,input')].filter(
            (el) => el.getClientRects().length,
          )
          for (let [i, el] of controls.entries()) {
            const r = el.getBoundingClientRect()
            const name = el.id || el.className || el.textContent.slice(0, 18)
            if (r.left < -1 || r.right > doc.clientWidth + 1 || r.width < 23 || r.height < 23)
              issues.push([name, ...[r.left, r.right, r.width, r.height].map(Math.round)])
            if (
              !el.textContent.trim() &&
              !el.getAttribute('aria-label') &&
              !el.querySelector('[aria-label]')
            )
              issues.push('name ' + name)
            for (const peer of controls.slice(i + 1)) {
              const b = peer.getBoundingClientRect()
              if (
                Math.min(r.bottom, b.bottom) > Math.max(r.top, b.top) + 2 &&
                Math.min(r.right, b.right) > Math.max(r.left, b.left) + 2
              )
                issues.push(['overlap', name, peer.id || peer.className])
            }
          }
          return issues
        }, tag)
        if (issues.length) errors.push({ width, scale, tag, issues })
        n++
      }
    }
  }
  console.log(n, 'layouts', errors.length, 'issues', errors.slice(0, 3))
  assert.equal(errors.length, 0)
}

async function withSource(p, all) {
  // Keep the page, event handlers, text links and controls intact.
  await p.route(/\/glass\/film\.html(?:[?#].*)?$/, async (r) => {
    const source = await r.fetch()
    const html = (await source.text()).replace('type="video/mp4"', 'type="video/x-no-player"')
    await r.fulfill({
      response: source,
      body: all ? html.replace('type="video/webm"', 'type="video/x-no-second"') : html,
    })
  })
  await load(p, '#fr/452')
  await p.waitForFunction(() => {
    const v = document.getElementById('video')
    return v.readyState >= 1 || !document.getElementById('unavailable').hidden
  })
  const missing = await p.locator('#unavailable').isVisible()
  if (all || engine !== 'webkit') assert.equal(missing, all)
  if (missing) {
    assert(await p.locator('#list').evaluate((el) => el.open))
    assert(await p.locator('#toggle').isDisabled())
  } else assert.match(await p.locator('#video').evaluate((el) => el.currentSrc), /\.webm$/)
  await check(p, 'fr', 452, missing)
  await p
    .locator('#words button')
    .nth(6)
    .evaluate((el) => el.click())
  await check(p, 'fr', 420, missing)
  if (!all) console.log('Secondary source', missing ? 'text fallback' : 'WebM')
  await p.close()
}

try {
  if (!process.argv.includes('--layout')) {
    const main = await create()
    await media(main)
    await main.close()
    await withSource(await create(), true)
    await withSource(await create(), false)
    console.log(engine, b.version(), 'Transport, captions, sources and game links passed')
  }
  const page = await create()
  await space(page)
  await page.close()
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
