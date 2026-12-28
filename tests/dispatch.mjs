/** Check playback, frame alignment and mobile controls on the project site. */
import assert from 'node:assert/strict'
import { engine, openBrowser } from './engines.mjs'
const root = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const url = new URL('dispatch.html', root).href
const browser = await openBrowser({ channel: 'chromium', args: ['--mute-audio'] })
const errors = []
try {
  const page = await browser.newPage({
    locale: 'en-US',
    reducedMotion: 'reduce',
    viewport: { width: 1430, height: 930 },
  })
  page.setDefaultTimeout(20000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  await page.addInitScript(() => {
    window.clip = []
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (text) => window.clip.push(text) },
    })
  })
  const q = (s) => page.locator(s)
  const click = (s) => q(s).click()
  const ready = async (key, frame) =>
    q('#' + key + '[data-frame="' + frame + '"][aria-busy=false]').waitFor({ state: 'attached' })
  const go = async (href) => {
    await page.goto(href, { timeout: 120000 })
    await page.evaluate(() => document.fonts.ready)
    await page.waitForFunction(
      () =>
        document.querySelectorAll('[data-frame]').length === 3 ||
        document.getElementById('failure').textContent,
    )
    assert.equal(await q('#failure').textContent(), '')
  }
  await go(url)
  assert.equal(await q('html').getAttribute('lang'), 'en')
  assert.equal(await q('#pan').getAttribute('data-mode'), 'both')
  await ready('pan', 78)
  await ready('mark', 134)
  assert.equal(await q('#pan .before .picture circle').count(), 35)
  assert.equal(await q('#pan .before .picture path').count(), 10)
  assert.equal(await q('#pan .after .picture path').count(), 0)
  assert.match(await q('#pan .before .readout span').textContent(), /10 \/ 35 hit · center clear/)
  assert.equal(await q('#mark .before .picture rect').count(), 6)
  for (const section of ['pan', 'mark']) {
    const range = '#' + section + ' .track input'
    const pan = section === 'pan'
    const chosen = pan ? 80 : 130
    await click('#' + section + ' .overlay')
    assert.equal(
      await q('#' + section + ' .picture svg')
        .first()
        .isVisible(),
      !pan,
    )
    for (const mode of ['before', 'after', 'both']) {
      await click('#' + section + ' button[data-mode=' + mode + ']')
      assert.equal(await q('#' + section + ' .picture:visible').count(), mode === 'both' ? 2 : 1)
    }
    await q(range).press('Home')
    await ready(section, pan ? 69 : 117)
    assert(
      await q('#' + section + ' .transport button')
        .first()
        .isDisabled(),
    )
    await q(range).press('End')
    await ready(section, pan ? 96 : 148)
    assert(
      await q('#' + section + ' .transport button')
        .last()
        .isDisabled(),
    )
    await q(range).press('ArrowLeft')
    await ready(section, pan ? 95 : 147)
    await click('#' + section + ' .rewind')
    await ready(section, pan ? 78 : 134)
    const loop = '#' + section + ' .loop'
    await click(loop)
    await page.waitForFunction(
      ([key, n]) => Number(document.querySelector('#' + key).dataset.frame) > n,
      [section, pan ? 79 : 135],
    )
    await click(loop)
    await q(range).evaluate((el, final) => {
      for (const k of [el.min, el.max, Number(el.min) + 5, final]) {
        el.value = k
        el.dispatchEvent(new Event('input', { bubbles: true }))
      }
    }, chosen)
    await ready(section, chosen)
    assert.equal(await q(range).inputValue(), String(chosen))
    assert((await q('#' + section).getAttribute('style')).includes(section + '-' + chosen + '.webp'))
    assert.match(
      await q('#' + section + ' .before .readout span').textContent(),
      pan ? /29 \/ 35 hit · center blocked/ : /Arrow box overlaps/,
    )
    assert.match(
      await q('#' + section + ' .after .readout span').textContent(),
      pan ? /0 \/ 35 hit · center clear/ : /Bounds clear/,
    )
  }
  await click('#loupe summary')
  for (const [t, small, large] of [
    [32, 2, 136],
    [128, 0, 108],
    [224, 0, 87],
  ]) {
    await click('[data-threshold="' + t + '"]')
    assert.equal(await q('#cutoff').inputValue(), String(t))
    assert.deepEqual(await q('#loupe .zooms b').allTextContents(), [
      small + ' shared pixels',
      large + ' shared pixels',
    ])
  }
  await q('#cutoff').evaluate((el) => {
    el.value = 96
    el.dispatchEvent(new Event('input'))
  })
  assert.equal(await q('#loupe .zooms b').first().textContent(), '1 shared pixel')
  await q('#cutoff').press('ArrowRight')
  assert.equal(await q('#loupe .zooms b').first().textContent(), '0 shared pixels')
  await click('#loupe summary')
  for (const [i, id] of [1, 52, 119, 136, 178, 191].entries()) {
    await q('.stops button').nth(i).click()
    await ready('illumination', id)
    assert((await q('#wipe').getAttribute('style')).includes('light-' + id + '.webp'))
  }
  for (const n of [100, 0, 50]) {
    await click('[data-split="' + n + '"]')
    assert.equal(await q('#wipe input').inputValue(), String(n))
  }
  await q('#wipe input').press('ArrowRight')
  assert.equal(await q('#wipe input').inputValue(), '51')
  const linked = page.url()
  for (const pair of ['pan=80', 'mark=130', 'light=191']) assert(linked.includes(pair))
  await go(linked)
  for (const [k, id] of [
    ['pan', 80],
    ['mark', 130],
    ['illumination', 191],
  ])
    await ready(k, id)
  await click('#copy')
  assert.match(await page.evaluate(() => window.clip[0]), /^\$realism-lab/)
  await page.evaluate(() => {
    const v = document.querySelector('video')
    v.muted = true
    v.textTracks[0].mode = 'hidden'
  })
  for (const at of [11, 1, 11]) {
    await click('[data-at="' + at + '"]')
    await page.waitForFunction(
      (n) => {
        const m = document.querySelector('video')
        return !m.paused && m.currentTime > n + 0.05 && m.currentTime < n + 2 && m.readyState >= 2
      },
      at,
      { timeout: 90000 },
    )
    const colors = await page.evaluate(() => {
      const v = document.querySelector('video')
      v.pause()
      const canvas = document.createElement('canvas')
      canvas.width = 96
      canvas.height = 54
      const c = canvas.getContext('2d')
      c.drawImage(v, 0, 0, 96, 54)
      return new Set([...c.getImageData(0, 0, 96, 54).data].filter((_, i) => i % 4 === 0)).size
    })
    assert(colors >= 90, 'No decoded image at ' + at + ' s')
  }
  const track = await page.evaluate(() => {
    const v = document.querySelector('video')
    return [
      v.videoWidth,
      v.videoHeight,
      v.duration,
      v.textTracks[0].cues?.length,
      v.offsetWidth,
      v.offsetHeight,
    ]
  })
  // WebKit on Windows reports the dimensions at first presentation.
  // The coded dimensions are checked independently in studies/route/video.py.
  if (engine === 'webkit' && process.platform === 'win32' && track[0] !== 1920) {
    assert.deepEqual(track.slice(0, 2), track.slice(4))
    assert(Math.abs(track[0] / track[1] - 16 / 9) < 0.01)
  } else assert.deepEqual(track.slice(0, 2), [1920, 1080])
  assert(Math.abs(track[2] - 23) < 0.05)
  assert.equal(track[3], 9)
  const sizes = [
    [320, 568],
    [344, 640],
    [375, 667],
    [390, 844],
    [430, 932],
    [515, 860],
    [540, 960],
    [549, 897],
    [550, 900],
    [600, 800],
    [700, 550],
    [701, 550],
    [768, 1024],
    [844, 390],
    [880, 512],
    [881, 530],
    [921, 576],
    [1030, 650],
    [1140, 725],
    [1366, 768],
    [1540, 866],
    [1920, 1080],
    [2680, 1300],
  ]
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    const bad = await page.evaluate(() => {
      const errors = []
      if (document.documentElement.scrollWidth > innerWidth + 1)
        errors.push(document.documentElement.scrollWidth)
      for (const el of document.querySelectorAll(
        'button,summary,.launch,.film,.lead h1,.title,.modes,#where,.readout,.controls,.brand,nav a,.framebox,.track,.player,.headline,.wrap',
      )) {
        const r = el.getBoundingClientRect()
        if (!r.width) continue
        if (
          r.left < -0.5 ||
          r.right > innerWidth + 0.5 ||
          (el.scrollWidth > el.clientWidth + 2 && !(innerWidth <= 700 && el.matches('.case > .wrap')))
        )
          errors.push([el.className || el.tagName, r.left, r.right, el.scrollWidth, el.clientWidth])
      }
      const overlap = (a, b) => {
        const x = document.querySelector(a).getBoundingClientRect(),
          y = document.querySelector(b).getBoundingClientRect()
        return (
          Math.min(x.right, y.right) - Math.max(x.left, y.left) > 0.5 &&
          Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 0.5
        )
      }
      if (overlap('h1', '.film') || overlap('.launch', '.brand')) errors.push('hero')
      return errors
    })
    assert.deepEqual(bad, [], width + ' ' + JSON.stringify(bad))
  }
  assert.deepEqual(errors, [])
  console.log(
    'Dispatch inspector',
    sizes.length,
    'widths, 3 movie seeks, captions, 6 locations, paired overlays, playback, deep links and keyboard passed.',
  )
} finally {
  await browser.close()
}
