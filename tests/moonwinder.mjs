/** Check the public film, game diagram, comparisons and offline alternatives. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { engine, openBrowser } from './engines.mjs'
const base = new URL('moonwinder.html', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const browser = await openBrowser(engine === 'chromium' ? { channel: 'chromium' } : {})
const errors = []
const sizes = [
  [2160, 1030],
  [1512, 960],
  [1366, 768],
  [1180, 720],
  [1100, 787],
  [980, 540],
  [960, 570],
  [820, 1024],
  [801, 656],
  [800, 1280],
  [768, 1024],
  [668, 390],
  [568, 320],
  [510, 912],
  [412, 915],
  [390, 844],
  [375, 667],
  [350, 705],
  [320, 565],
]
const board = JSON.parse(readFileSync(new URL('../docs/media/moon/drops.json', import.meta.url)))
const verbose = process.env.LAB_VERBOSE
async function tab(options = {}, failures = false) {
  const p = await browser.newPage({
    viewport: { width: 1366, height: 768 },
    reducedMotion: 'reduce',
    ...options,
  })
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (verbose) console.log(m.text().slice(0, 155))
    if (!failures && m.type() === 'error') errors.push(m.text().slice(0, 160))
  })
  if (!failures)
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
    })
  if (verbose) p.setDefaultTimeout(8500)
  if (verbose)
    await p.addInitScript(() => {
      for (const e of ['play', 'loadedmetadata', 'seeked', 'pause', 'error', 'canplay', 'ended']) {
        document.addEventListener(
          e,
          (ev) => {
            const el = ev.target
            if (el.tagName === 'VIDEO')
              console.log(
                e,
                el.readyState,
                el.currentTime,
                el.paused,
                el.textTracks[0]?.mode,
                el.textTracks[0]?.cues?.length,
                el.getAttribute('src'),
              )
          },
          true,
        )
      }
    })
  return p
}
async function movies() {
  const p = await tab()
  const q = (s) => p.locator(s)
  const v = q('#player')
  await p.goto(base.href, { waitUntil: 'domcontentloaded' })
  await v.evaluate((el) => {
    el.muted = true
    el.textTracks[0].mode = 'showing'
  })
  const active = async (start = 0) =>
    p.waitForFunction((t) => {
      const el = document.querySelector('#player')
      return !el.seeking && !el.paused && el.readyState >= 2 && el.currentTime > t
    }, start)
  const snap = () =>
    v.evaluate((el) => [
      el.currentTime,
      el.paused,
      el.textTracks[0].mode,
      el.videoWidth,
      el.videoHeight,
      el.duration,
    ])
  const jump = async (t) => {
    await v.evaluate((el, t) => {
      el.pause()
      el.currentTime = t
    }, t)
    await settled(t)
  }
  const settled = async (t) =>
    p.waitForFunction((t) => {
      const el = document.querySelector('#player')
      return !el.seeking && el.paused && el.readyState >= 2 && Math.abs(el.currentTime - t) < 0.1
    }, t)
  const check = async (cut, mode = 'showing') => {
    const run = cut === 'run',
      name = run ? 'run' : 'moonwinder'
    assert.equal(await q('[data-cut][aria-pressed=true]').getAttribute('data-cut'), cut)
    assert.equal(await q('#downloadFilm').getAttribute('href'), 'media/moon/' + name + '.mp4')
    assert.equal(
      await q('#originalFilm').getAttribute('href'),
      'https://raw.githubusercontent.com/dlcksghl159/realism-lab/75e90c373e60fe988780a0ccdd86c3f990fe6fc5/docs/media/moon/' +
        name +
        '.mp4',
    )
    assert.equal(await v.getAttribute('src'), 'media/moon/' + name + '.mp4')
    assert.equal(await q('track').getAttribute('src'), 'media/moon/' + name + '.vtt')
    const [, , cc, w, h, duration] = await snap()
    assert.equal(cc, mode)
    if (engine === 'webkit') assert(w >= 320 && Math.abs(w / h - 16 / 9) < 0.01, [w, h])
    else assert.deepEqual([w, h], [1280, 720])
    assert(Math.abs(duration - (run ? 29 : 36.8)) < 0.05, duration)
    if (mode === 'showing')
      await p.waitForFunction(
        (start) => {
          const cues = document.querySelector('#player').textTracks[0].cues
          return cues?.length > 10 && cues[0].text.startsWith(start)
        },
        run ? '[Light steps' : '[A ticking',
      )
    assert.equal(await q('#videoNote').textContent(), '')
  }
  const cut = (s) => q('[data-cut=' + s + ']').click()
  await q('#watch').click()
  await active(0.55)
  await check('film')
  await jump(14.2)
  await cut('run')
  await settled(11)
  await check('run')
  await v.evaluate((el) => (el.textTracks[0].mode = 'disabled'))
  await cut('film')
  await settled(14.2)
  await check('film', 'disabled')
  await v.evaluate((el) => {
    el.textTracks[0].mode = 'showing'
    return el.play()
  })
  await active(14.25)
  const [at] = await snap()
  await cut('run')
  await active(at - 3.2)
  const [now] = await snap()
  assert(now - at + 3.2 < 2, [at, now])
  await check('run')
  await jump(0)
  await cut('film')
  await settled(3.2)
  await jump(1.5)
  await cut('run')
  await settled(0)
  await cut('film')
  await settled(3.2)
  // Two quick changes retain the pending input time. An old callback must
  // never move the most recent source after either a cut or a manual seek.
  await jump(14.2)
  await p.evaluate(() => {
    document.querySelector('[data-cut=run]').click()
    document.querySelector('[data-cut=film]').click()
  })
  await settled(14.2)
  await check('film')
  // Simulate a suspended presentation callback, with the real video still
  // decoding. Allow the first frame to settle before seeking manually.
  await v.evaluate((el) => {
    el.requestVideoFrameCallback = () => 0
    el.cancelVideoFrameCallback = () => {}
  })
  await cut('run')
  await settled(11)
  await check('run')
  await cut('film')
  await settled(14.2)
  // A scrub made during the fallback window should still be there after
  // the placement timer would have fired. Retain real media events.
  await v.evaluate((el) => {
    el.addEventListener(
      'canplay',
      () => {
        setTimeout(() => {
          el.currentTime = 8.5
        }, 105)
      },
      { once: true },
    )
  })
  await cut('run')
  await settled(8.5)
  await p.waitForTimeout(350)
  assert(Math.abs((await snap())[0] - 8.5) < 0.1)
  await cut('film')
  await settled(11.7)
  await v.evaluate((el) => {
    delete el.requestVideoFrameCallback
    delete el.cancelVideoFrameCallback
  })
  await jump(35.7)
  await cut('run')
  await settled(29 - 1 / 30)
  await check('run')
  await v.evaluate((el) => el.play())
  await p.waitForFunction(() => document.querySelector('#player').ended)
  await cut('film')
  await v.evaluate((el) => el.play())
  await active(0.1)
  assert((await snap())[0] < 2)
  await check('film')
  await p.goto('about:blank')
  await p.goto(base.href + '#run', { waitUntil: 'domcontentloaded' })
  await v.evaluate((el) => {
    el.muted = true
    el.textTracks[0].mode = 'showing'
  })
  await q('#startFilm').click()
  await active(0.55)
  await check('run')
  await p.close()
}

async function layout(p) {
  await p.locator('.instructions').click()
  await p.waitForSelector('#keys[open]')
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    const bad = await p.evaluate(async () => {
      await document.fonts.ready
      await document.querySelector('#hero picture img').decode()
      const root = document.documentElement
      const issues = []
      if (root.scrollWidth > root.clientWidth + 1) issues.push(['page', root.scrollWidth])
      for (const el of document.querySelectorAll(
        'header,nav,main,section,h1,h2,h3,summary,figure,.split,.wrap,a,button,#readout b,.footrow,.experiment,#study,.timing,footer',
      )) {
        const r = el.getBoundingClientRect()
        if (!r.width || !r.height || el.className === 'skip') continue
        if (
          r.left < -1 ||
          r.right > root.clientWidth + 1 ||
          (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2)
        )
          issues.push([
            el.id || el.textContent.trim().slice(0, 24),
            r.left,
            r.right,
            el.scrollWidth,
            el.clientWidth,
          ])
      }
      const rect = (s) => document.querySelector(s).getBoundingClientRect()
      if (
        rect('.signature').bottom > rect('.group').top + 1 ||
        rect('.instructions').bottom > rect('#hero').bottom + 1
      )
        issues.push('hero overlap')
      if (
        rect('.experiment').bottom > rect('#try').top + 1 &&
        rect('.experiment').right > rect('#try').left + 1
      )
        issues.push('map overlaps controls')
      if (rect('.rail').bottom > rect('.marks').top + 1) issues.push('ticks')
      return issues
    })
    assert.deepEqual(bad, [], engine + ' ' + width + ' ' + JSON.stringify(bad))
  }
  await p.setViewportSize({ width: 1300, height: 760 })
  await p.locator('#keys summary').click()
}

async function study() {
  const p = await tab()
  const q = (s) => p.locator(s)
  await p.goto(base.href, { waitUntil: 'domcontentloaded' })
  await q('#try').waitFor()
  await layout(p)
  const goto = async (s) => {
    await p.goto(base.href + s, { waitUntil: 'domcontentloaded' })
    await q('#try').waitFor()
  }
  await q('#later').click()
  assert.equal(await q('#follow').getAttribute('href'), 'moon/?drop=84')
  await q('#earlier').click()
  await q('#tick').press('End')
  assert(await q('#later').isDisabled())
  await q('#tick').press('Home')
  assert(await q('#earlier').isDisabled())
  await q('#tick').press('ArrowRight')
  assert.equal(await q('#tick').inputValue(), '1')
  const checks = await p.evaluate((runs) => {
    const matches = []
    const el = document.querySelector('#tick')
    for (const [i, item] of runs.entries()) {
      el.value = String(i)
      el.dispatchEvent(new Event('input', { bubbles: true }))
      const read = (s) => document.querySelector(s).textContent
      const link = document.querySelector('#follow').getAttribute('href')
      if (
        link !== 'moon/?drop=' + i ||
        !read('#end').startsWith(item.by || 'Home') ||
        read('#away') !== item.distance[1][0].toFixed(2) + ' cm' ||
        read('#heard') !== ['Neither owl', 'West owl', 'East owl', 'Both owls'][item.heard[0]] ||
        !read('#when').startsWith('Tick ' + i + ' · ') ||
        document.querySelectorAll('#trace path[stroke-dasharray]').length !==
          [0, 1, 1, 2][item.heard[0]] ||
        !document.querySelector('#trace use') ||
        /undefined|NaN/.test(document.querySelector('#trace').innerHTML)
      )
        matches.push(i)
    }
    return matches
  }, board.runs)
  assert.deepEqual(checks, [])
  await p.waitForURL(base.href + '?drop=352#bell')
  for (const at of ['off', '0', '83', '84', '90']) {
    await q('.marks [data-at="' + at + '"]').click()
    const d = at === 'off' ? board.off : board.runs[at]
    assert((await q('#end').textContent()).startsWith(d.by || 'Home'))
    assert.equal(await q('#trace use').count(), at === 'off' ? 0 : 1)
    assert.equal(await q('#follow').getAttribute('href'), 'moon/?drop=' + at)
  }
  await p.waitForURL(base.href + '?drop=90#bell')
  await q('.inline').click()
  await p.waitForURL(base.href + '?drop=83#bell')
  await goto('?drop=84#bell')
  assert.equal(await q('#away').textContent(), '36.03 cm')
  await goto('?drop=off#bell')
  assert.equal(await q('#heard').textContent(), 'No bell')
  await goto('?drop=length#bell')
  assert.equal(await q('#away').textContent(), '35.98 cm')
  await goto('?drop=16&drop=23#bell')
  assert.equal(await q('#tick').inputValue(), '16')

  for (const [key, file, src] of [
    ['mirror', 'polish', 'mirror-coat'],
    ['hinge', 'fit', 'clear'],
    ['camera', 'framing', 'frame-clear62'],
    ['focus', 'workshop', 'focus'],
  ]) {
    await q('[data-pair=' + key + ']').click()
    await q('[data-pair=' + key + '][aria-pressed=true]').waitFor()
    assert.equal(await q('#wipe .after').getAttribute('src'), 'media/moon/' + src + '.webp')
    assert((await q('#method').getAttribute('href')).endsWith('/' + file + '.md'))
    const ratio = await q('#wipe').evaluate((wipe) => {
      const [a, b] = wipe.querySelectorAll('img')
      return [a.naturalWidth / b.naturalWidth, a.naturalHeight / b.naturalHeight, a.alt, b.alt]
    })
    assert.deepEqual(ratio.slice(0, 2), [1, 1])
    assert(ratio[2] && ratio[3])
    await q('#reveal').press('Home')
    assert(await q('#left').isHidden())
    await q('#reveal').press('End')
    assert(await q('#right').isHidden())
    for (const k of [0, 100, 50]) {
      await q('[data-reveal="' + k + '"]').click()
      assert.equal(await q('#reveal').inputValue(), String(k))
      assert.equal(await q('#wipe').evaluate((w) => w.style.getPropertyValue('--x')), k + '%')
    }
    await goto('?pair=' + key + '#compare')
    await q('[data-pair=' + key + '][aria-pressed=true]').waitFor()
    assert.equal(await q('#wipe .after').getAttribute('src'), 'media/moon/' + src + '.webp')
  }
  await goto('?pair=constructor#compare')
  assert(await q('[data-pair=focus][aria-pressed=true]').isVisible())
  await p.close()
}
async function fallback() {
  let p = await tab({ javaScriptEnabled: false })
  // With scripting off Firefox can reach DOMContentLoaded before the linked CSS.
  await p.goto(base.href + '#film', { waitUntil: 'load' })
  await p.locator('#player[controls]').waitFor({ state: 'visible' })
  assert(await p.locator('a[href="media/moon/run.mp4"]').isVisible())
  assert(await p.locator('#dataNote').isVisible())
  assert(await p.locator('.footrow').isHidden())
  assert(await p.locator('.chooser').first().isHidden())
  await p.close()
  p = await tab({}, true)
  await p.route('**/drops.json', (r) => r.abort())
  await p.route('**/mirror-coat.webp', (r) => r.abort())
  await p.goto(base.href + '#keys', { waitUntil: 'domcontentloaded' })
  await p.waitForSelector('#keys[open]')
  await p.locator('[data-pair=mirror]').click()
  await p.waitForFunction(() => document.querySelector('#pairNote').textContent.length > 0)
  assert(await p.locator('[data-pair=focus][aria-pressed=true]').isVisible())
  assert(await p.locator('#dataNote a').first().isVisible())
  assert(await p.locator('#try').isHidden())
  // Some native media backends bypass Playwright request interception.
  // Supply actual undecodable bytes and keep the recovery links intact.
  await p.locator('#player').evaluate((el) => {
    el.src = URL.createObjectURL(new Blob(['broken'], { type: 'video/mp4' }))
    document.querySelector('#watch').click()
  })
  await p.waitForFunction(
    () =>
      !!document.querySelector('#player').error &&
      document.querySelector('#videoNote').textContent.includes('Save MP4'),
  )
  assert(await p.locator('#originalFilm').isVisible())
  assert(await p.locator('#downloadFilm').isVisible())
  await p.close()
}
try {
  if (!process.argv.includes('--layout')) await movies()
  if (!process.argv.includes('--movies')) {
    await study()
    await fallback()
  }
  assert.deepEqual(errors, [])
  console.log(engine, 'Moonwinder checks passed', process.argv.slice(2).join(' '))
} finally {
  await browser.close()
}
