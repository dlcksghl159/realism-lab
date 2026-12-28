/** Check the English front page, game link, guide controls, video, navigation and deep links. */
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const path = new URL('../.local/qa/front/', import.meta.url)
await mkdir(path, { recursive: true })
const b = await chromium.launch({ args: ['--disable-accelerated-2d-canvas'] })
const errors = []
try {
  const ctx = await b.newContext({
    locale: 'ko-KR',
    reducedMotion: 'reduce',
  })
  await ctx.addInitScript(() => {
    let value = ''
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (s) => {
          value = String(s)
        },
        readText: async () => value,
      },
    })
  })
  const p = await ctx.newPage()
  const q = (s) => p.locator(s)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-124))
  })
  await p.goto(base)
  await p.evaluate(async () => {
    // Full-page captures need offscreen thumbnails, which otherwise load on scroll.
    for (const image of document.images) image.loading = 'eager'
    await Promise.all([...document.images].map((x) => x.decode()))
    await document.fonts.ready
  })
  assert.equal(await q('html').getAttribute('lang'), 'en')
  assert.equal(
    new URL(await q('.primary').getAttribute('href'), base).pathname,
    new URL('court/', base).pathname,
  )
  const shot = async (name, fullPage = false) =>
    p.screenshot({
      path: decodeURIComponent(new URL(name + '.jpg', path).pathname.replace(/^\/([A-Za-z]:)/, '$1')),
      quality: 91,
      fullPage,
    })
  for (const [width, height] of [
    [1440, 910],
    [1250, 776],
    [1090, 740],
    [970, 800],
    [881, 850],
    [800, 540],
    [701, 1024],
    [700, 920],
    [428, 850],
    [391, 844],
    [390, 844],
    [346, 740],
    [360, 780],
    [320, 680],
  ]) {
    await p.setViewportSize({ width, height })
    await p.evaluate(() => window.scrollTo(0, 0))
    const state = await p.evaluate(() => {
      const doc = document.documentElement
      const boxes = ['.wordmark', '.git', '.install', '.primary', '.watch', '.switch', 'h1'].map((s) =>
        document.querySelector(s).getBoundingClientRect(),
      )
      return {
        overflow: doc.scrollWidth - doc.clientWidth,
        positions: boxes.map((r) => [r.left, r.right]),
        errors: boxes.flatMap((a, i) =>
          boxes
            .slice(i + 1)
            .filter(
              (b) =>
                Math.min(a.right, b.right) > Math.max(a.left, b.left) + 1 &&
                Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) + 1,
            )
            .map((b) => [i, boxes.indexOf(b)]),
        ),
      }
    })
    assert(state.overflow <= 1, width + ' overflow ' + state.overflow)
    assert.deepEqual(state.errors, [], width + ' overlapping targets ' + JSON.stringify(state))
    if (width <= 390) assert(state.positions[4][1] < width - 10)
    if ([1440, 881, 701, 390, 320].includes(width)) await shot(width + '-screen')
    if ([1440, 390].includes(width)) await shot(width + '-full', true)
  }
  await p.setViewportSize({ width: 1280, height: 800 })
  assert.equal(await q('[data-look=studio]').getAttribute('aria-pressed'), 'true')
  const a = await q('.room').screenshot()
  await q('[data-look=basic]').click()
  await p.waitForFunction(() => document.getElementById('showcase').dataset.mode === 'basic')
  assert.notDeepEqual(await q('.room').screenshot(), a)
  await q('[data-look=studio]').click()
  await q('.watch').click()
  await p.waitForFunction(() => document.querySelector('video').currentTime > 0)
  assert.equal(await q('video').evaluate((e) => e.duration), 37.3)
  assert.equal(await q('video track[kind=captions]').count(), 1)
  await p.waitForFunction(() => document.querySelector('video').textTracks[0]?.cues?.length === 15)
  assert(
    await q('video').evaluate((v) =>
      Array.from(v.textTracks[0].cues).every(
        (c, i, all) =>
          c.endTime <= v.duration &&
          c.endTime > c.startTime &&
          (i === 0 || c.startTime >= all[i - 1].endTime),
      ),
    ),
  )
  assert.equal(await q('dialog a[href="court/"]').count(), 1)
  assert.equal(await q('dialog a[href="duel/"]').count(), 1)
  await p.keyboard.press('Escape')
  await q('dialog').waitFor({ state: 'hidden' })
  const prompts = new Set()
  assert.equal(await q('[data-topic]').count(), 6)
  for (const button of await q('[data-page]').all()) {
    const group = await button.getAttribute('data-group')
    if (await button.isHidden()) await q('[data-topic=' + group + ']').click()
    await button.click()
    assert.equal(await q('[data-page]:visible').count(), 6)
    assert.equal(await q('[data-topic][aria-pressed=true]').getAttribute('data-topic'), group)
    await q('#lesson-frame').evaluate((e) => e.decode())
    assert(
      (await q('#lesson-frame').getAttribute('src')).includes(await button.getAttribute('data-still')),
    )
    const prompt = await q('#prompt').innerText()
    assert(prompt.startsWith('$realism-lab '))
    prompts.add(prompt)
    assert.equal(new URL(p.url()).searchParams.get('guide'), await button.getAttribute('data-page'))
    await q('[data-copy=prompt]').click()
    await p.waitForFunction(
      () => document.querySelector('[data-copy=prompt] span').innerText === 'Copied',
    )
    assert.equal(await p.evaluate(() => navigator.clipboard.readText()), prompt)
  }
  assert.equal(prompts.size, 36)
  await p.reload()
  await p.waitForFunction(
    () => document.querySelector('[data-page=parry]').getAttribute('aria-pressed') === 'true',
  )
  assert.equal(await q('#place').innerText(), '36 / 36')
  assert.equal(await q('.cases > a').count(), 20)
  for (const k of [
    'duel/',
    'studio/',
    'arc/',
    'timing/',
    'mesh.html',
    'lens.html',
    'dispatch.html',
    'play/',
    'farwater.html',
    'moonwinder.html',
    'sight.html',
    'echo.html',
  ])
    assert.equal(await q('.cases a[href="' + k + '"]').count(), 1)
  await q('[data-copy=command]').click()
  await p.waitForFunction(
    () => document.querySelector('[data-copy=command] span').innerText === 'Copied',
  )
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), await q('#command').innerText())
  await p.goto(base + '?scene=desk#compare')
  await q('#imageB').waitFor()
  assert.equal(new URL(p.url()).pathname, new URL('lab.html', base).pathname)
  assert.deepEqual(errors, [])
  console.log(
    'Checked 14 widths, both grip poses, 36 prompts, video playback, install and archive links',
  )
} finally {
  await b.close()
}
