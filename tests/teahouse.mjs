/** Test the exhibit's claims against the playable game. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
import { days, visitors, leaves, paths, names } from '../web/tea/orders.mjs'
const { equal: eq, deepEqual: same, ok } = assert
const url = new URL('teahouse/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const bytes = (path) => readFile(new URL('../' + path, import.meta.url))
same(await bytes('docs/teahouse/guests.svg'), await bytes('web/tea/guests.svg'))
const cues = String(await bytes('docs/teahouse/yuja.vtt')).matchAll(
  /(\d\d:\d\d:\d\d\.\d{3}) --> (\d\d:\d\d:\d\d\.\d{3})/g,
)
let end = '00:00:00.000',
  count = 0
for (const [, start, next] of cues) {
  eq(start, end)
  ok(next > end)
  end = next
  count++
}
eq(count, 5)
eq(end, '00:00:14.000')
const browser = await openBrowser({ args: ['--mute-audio'] })
const errors = []
try {
  const p = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 768 } })
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(13500)
  await p.goto(url.href)
  await p.evaluate(() => document.fonts.ready)
  const q = (selector) => p.locator(selector)
  const text = (selector) => q(selector).textContent()
  const click = (selector) => q(selector).click()
  const checkFilm = async () => {
    if (await q('#movie').evaluate((el) => el.tagName === 'IMG')) {
      ok(await q('.file').isVisible())
      return 'poster'
    }
    const read = () => q('#movie').evaluate((v) => [v.paused, v.currentTime])
    same(await read(), [true, 0])
    await click('#run')
    await p.waitForFunction(
      () => document.querySelector('#movie').currentTime > 0.12 || !document.querySelector('video'),
    )
    if (!(await q('video').count())) return 'file fallback'
    await click('#run')
    ok((await read())[0])
    eq(await q('#movie').evaluate((v) => v.duration), 14)
    await q('#seek').focus()
    // Simulate a first timeupdate that has not arrived yet.
    await q('#seek').evaluate((el) => {
      el.value = '0'
    })
    await p.keyboard.press('Home')
    await p.waitForFunction(
      () =>
        document.querySelector('video').currentTime < 0.03 && !document.querySelector('video').seeking,
    )
    await q('#seek').evaluate((v) => {
      v.value = '5.2'
      v.dispatchEvent(new Event('input'))
    })
    await p.waitForFunction(() => !document.querySelector('video').seeking)
    ok(Math.abs((await read())[1] - 5.2) < 0.05, engine + ' seek ' + (await read())[1])
    eq(await text('#reel'), 'Mint')
    if (await q('#caption').isVisible()) {
      await click('#caption')
      await p.waitForFunction(() => document.querySelector('.subtitle').textContent.includes('mint'))
      ok(await q('.subtitle').isVisible())
      await click('#caption')
      ok(!(await q('.subtitle').isVisible()))
    }
    await click('#expand')
    ok(await q('#cinema.wide').isVisible())
    await p.keyboard.press('Escape')
    eq(await q('#cinema.wide').count(), 0)
    await p.reload()
    await q('#seek').evaluate((el) => {
      for (const t of ['2', '8.5']) {
        el.value = t
        el.dispatchEvent(new Event('input'))
      }
    })
    await p.waitForFunction(() => {
      const v = document.querySelector('video')
      return v?.readyState >= 2 && !v.seeking && Math.abs(v.currentTime - 8.5) < 0.05
    })
    ok((await read())[0])
    eq(await text('#reel'), 'Chrysanthemum')
    await q('#seek').focus()
    await p.keyboard.press('End')
    await p.waitForFunction(() => {
      const v = document.querySelector('video')
      return !v.seeking && v.currentTime >= 13.95
    })
    ok((await read())[0])
    return 'play, scrub before play, Home, End and expand'
  }
  const mode = await checkFilm()
  eq(await text('#ticket'), 'Covered')
  eq(await text('#page'), 'Day 01')
  await click('#swap')
  for (const [i, d] of days.slice(0, 2).entries()) {
    if (i) await click('#swap')
    same(
      await q('.line b').allTextContents(),
      d.guests.map((k) => visitors[k][1]),
    )
    same(await q('.line span').allTextContents(), d.queue.map(names))
    for (const first of d.queue[0]) {
      const id = '#' + leaves[first].toLowerCase()
      await click(id)
      eq(
        await q('.status').getAttribute('data-verdict'),
        paths(d).some((w) => w[0] === first) ? 'yes' : 'no',
      )
      eq(await q(id).getAttribute('aria-pressed'), 'true')
    }
  }
  await click('#swap')
  eq(await q('.status').getAttribute('data-verdict'), 'no')
  await click('#reset')
  eq(await text('#ticket'), 'Covered')
  await click('#yuja')
  eq(await text('#ticket'), names(days[0].queue.at(-1)))
  eq(await q('.status').getAttribute('data-verdict'), 'yes')
  await click('#swap')
  eq(await q('.status').getAttribute('data-verdict'), 'no')
  await click('[data-show="100"]')
  eq(await q('#wipe').inputValue(), '100')
  await q('#wipe').focus()
  await p.keyboard.press('Home')
  eq(await q('[data-show="0"]').getAttribute('aria-pressed'), 'true')
  await click('[data-show="54"]')
  await click('#magnify')
  eq(await q('#comparison.zoom').count(), 1)
  await q('#comparison img')
    .last()
    .evaluate((el) => el.decode())
  await click('[data-ink="before"]')
  ok(await q('#early').isVisible())
  ok(!(await q('.phone img').first().isVisible()))
  await click('[data-ink="after"]')
  ok(await q('.phone img').first().isVisible())
  eq(await p.evaluate(() => localStorage.getItem('yuja-house-v1')), null)
  const sizes = [
    [320, 568],
    [360, 740],
    [375, 812],
    [390, 844],
    [430, 940],
    [476, 790],
    [582, 850],
    [641, 360],
    [730, 1000],
    [731, 1000],
    [768, 1024],
    [812, 375],
    [930, 1120],
    [931, 800],
    [1024, 1366],
    [1170, 820],
    [1171, 716],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1920, 1080],
    [2048, 1536],
    [2400, 980],
  ]
  const issues = []
  for (const big of [100, 150, 200]) {
    await p.addStyleTag({ content: 'html{font-size:' + big + '%!important}' })
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height })
      const found = await p.evaluate(() => {
        const output = []
        const check = (n, tag) => {
          const r = n.getBoundingClientRect()
          if (r.width && (r.left < -1 || r.right > innerWidth + 1))
            output.push([tag, Math.round(r.left), Math.round(r.right)])
        }
        if (document.documentElement.scrollWidth > innerWidth + 1)
          output.push(['page', document.documentElement.scrollWidth])
        for (const el of document.querySelectorAll(
          'button,a,input,h1,h2,h3,p,.tickethead,.status,.line li,.chart,nav',
        )) {
          if (el.matches('.skip,.sr')) continue
          check(el, el.id || el.textContent.slice(0, 19).trim())
          if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 3)
            output.push(['text', el.textContent.slice(0, 19).trim(), el.scrollWidth - el.clientWidth])
        }
        return output
      })
      if (found.length) issues.push({ big, width, found })
    }
  }
  if (issues.length)
    console.log(engine, JSON.stringify(issues.map((x) => [x.width, x.found.slice(0, 2)])))
  eq(issues.length, 0)
  same(errors, [])
  console.log(
    engine,
    'Yuja House exhibit',
    mode,
    'both orders, both choices, three comparisons,',
    sizes.length * 3,
    'layouts',
  )
} finally {
  await browser.close()
}
