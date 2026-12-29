/** Check the English front page, game link, guide controls, video, navigation and deep links. */
import { strict as assert } from 'node:assert'
import { engine, openBrowser } from './engines.mjs'
import { mkdir } from 'node:fs/promises'
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const path = new URL('../.local/qa/front/', import.meta.url)
await mkdir(path, { recursive: true })
const b = await openBrowser({ args: ['--disable-accelerated-2d-canvas'] })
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
    new URL('reed/', base).pathname,
  )
  const shot = async (name, fullPage = false) =>
    p.screenshot({
      path: decodeURIComponent(
        new URL(engine + '-' + name + '.jpg', path).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
      ),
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
  const clay = await q('.room').screenshot()
  await q('[data-look=paint]').click()
  await p.waitForFunction(() => document.getElementById('showcase').dataset.mode === 'paint')
  const paint = await q('.room').screenshot()
  assert.notDeepEqual(paint, clay)
  assert.notDeepEqual(paint, a)
  await q('[data-look=studio]').click()
  await p.waitForFunction(() => document.getElementById('showcase').dataset.mode === 'studio')
  assert.deepEqual(await q('.room').screenshot(), a)
  await q('.watch').click()
  await p.waitForFunction(() => document.querySelector('video').currentTime > 0)
  assert.ok(Math.abs((await q('video').evaluate((e) => e.duration)) - 24) < 0.12)
  assert.equal(await q('video track[kind=captions]').count(), 1)
  if ((await q('#cc').getAttribute('aria-pressed')) !== 'true') await q('#cc').click()
  await p.waitForFunction(() => document.querySelector('video').textTracks[0]?.cues?.length === 10)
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
  assert.equal(await q('#cc').getAttribute('aria-pressed'), 'true')
  await q('#cc').click()
  assert.equal(await q('video').evaluate((e) => e.textTracks[0].mode), 'disabled')
  await q('#cc').click()
  assert.equal(await q('video').evaluate((e) => e.textTracks[0].mode), 'showing')
  assert.equal(await q('dialog a[href="reed/"]').count(), 1)
  assert.equal(await q('dialog a[href="reed/film.html#cuts"]').count(), 1)
  await p.keyboard.press('Escape')
  await q('dialog').waitFor({ state: 'hidden' })
  assert.deepEqual(await q('.game').evaluateAll((a) => a.map((e) => e.getAttribute('href'))), [
    'reed/',
    'tea/',
    'line/',
    'pixel/',
    'court/',
    'moon/',
    'harbor/',
    'route/',
    'play/',
  ])
  for (const width of [320, 810, 1500]) {
    await p.setViewportSize({ width, height: 785 })
    await q('#rail').evaluate((e) => (e.scrollLeft = 0))
    await p.evaluate(
      () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))),
    )
    for (const [button, dir] of [
      ['forward', 1],
      ['back', -1],
    ]) {
      let turns = 0
      const node = q('#' + button)
      while ((await node.getAttribute('aria-disabled')) === 'false') {
        const before = await q('#rail').evaluate((e) => e.scrollLeft)
        await node.click()
        await p.evaluate(
          () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))),
        )
        const d = (await q('#rail').evaluate((e) => e.scrollLeft)) - before
        assert.ok(d * dir > 0, button + ' did not advance at ' + width)
        assert.ok(++turns < 10)
      }
      assert.ok(turns > 0)
    }
  }
  await p.setViewportSize({ width: 1280, height: 800 })
  const prompts = new Set()
  assert.equal(await q('[data-topic]').count(), 15)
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
  assert.equal(prompts.size, 90)
  await p.reload()
  await p.waitForFunction(
    () => document.querySelector('[data-page=parry]').getAttribute('aria-pressed') === 'true',
  )
  assert.equal(await q('#place').innerText(), '90 / 90')
  for (const url of ['reed/film.html', 'reed/film.html#cuts', 'reed/bench.html#water'])
    assert.equal(await q('.reed-callout a[href="' + url + '"]').count(), 1)
  for (const url of ['teahouse/', 'teahouse/#order', 'tea/?inspect&compare'])
    assert.equal(await q('.tea-callout a[href=\"' + url + '\"]').count(), 1)
  for (const n of ['frame/', 'look/']) assert.equal(await q('#install a[href="' + n + '"]').count(), 1)
  assert.equal(await q('.cases > a').count(), 24)
  for (const url of ['bench/', 'bench/?camera=piston', 'bench/#kit'])
    assert.equal(await q('.bench-callout a[href="' + url + '"]').count(), 1)
  for (const k of [
    'frame/',
    'pick/',
    'orchard/',
    'pixel/#study',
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
  await q('[data-install=terminal]').click()
  assert.equal(
    await q('#command').textContent(),
    'npx skills add https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab --agent codex',
  )
  await q('[data-copy=command]').click()
  await p.waitForFunction(
    () => document.querySelector('[data-copy=command] span').textContent === 'Copied',
  )
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), await q('#command').textContent())
  await q('[data-install=codex]').click()
  assert.equal(
    await q('#command').textContent(),
    '$skill-installer install https://github.com/dlcksghl159/realism-lab/tree/install/skills/realism-lab',
  )
  await q('#search').fill('art direction')
  await q('#search').press('Enter')
  await p.waitForURL('**/library/**')
  assert.equal(new URL(p.url()).searchParams.get('q'), 'art direction')
  await p.goto(base + '?scene=desk#compare')
  await q('#imageB').waitFor()
  assert.equal(new URL(p.url()).pathname, new URL('lab.html', base).pathname)
  assert.deepEqual(errors, [])
  console.log(
    engine +
      ' 14 widths, 9 games, three rendering passes, 90 prompts, film and captions, both installs and library search',
  )
} finally {
  await b.close()
}
