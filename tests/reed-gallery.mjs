import { openBrowser, engine } from './engines.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const url = new URL('reed/film.html', process.env.LAB_URL || 'http://127.0.0.1:4178/').href
const values = new Map(
  readFileSync(new URL('../studies/reed/film/paths.csv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((row) => {
      const [, i, , a, b] = row.split(',')
      return [+i, [a, b].map((n) => Number(n).toFixed(2))]
    }),
)
const browser = await openBrowser({ channel: 'chromium' })
const errors = []
async function page(settings = {}, skip = '') {
  const p = await browser.newPage({ viewport: { width: 1280, height: 840 }, ...settings })
  p.setDefaultTimeout(18000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400 && !r.url().includes('favicon')) errors.push(r.url() + ' ' + r.status())
  })
  if (skip) await p.route(skip, (r) => r.abort())
  return p
}
const view = (p, frame) => p.waitForSelector('.transport[data-frame="' + frame + '"]:visible')
const click = (p, sel) => p.locator(sel).click()
const read = (p, sel) => p.locator(sel).innerText()
const shut = (p) => p.close()
const log = (...v) => console.log(engine, ...v)
async function screens() {
  const p = await page()
  const movie = []
  p.on('request', (r) => {
    if (r.url().endsWith('.mp4')) movie.push(r.url())
  })
  await p.goto(url)
  await p.evaluate(() => document.fonts.ready)
  assert.equal(await p.locator('#watch').isVisible(), true)
  assert.equal(await p.locator('.shots button').count(), 6)
  assert.equal(await p.locator('video track').count(), 1)
  await p.locator('#cuts').evaluate((n) => n.scrollIntoView())
  await view(p, 1242)
  await p.locator('#description summary').click()
  let tested = 0
  for (const font of [1, 1.5]) {
    await p.evaluate((r) => {
      document.documentElement.style.fontSize = r * 17 + 'px'
    }, font)
    for (const [w, h] of [
      [320, 610],
      [360, 800],
      [390, 844],
      [475, 820],
      [650, 942],
      [651, 860],
      [768, 991],
      [820, 390],
      [896, 414],
      [1024, 768],
      [1111, 763],
      [1280, 720],
      [1440, 900],
      [1920, 1080],
    ]) {
      await p.setViewportSize({ width: w, height: h })
      const issues = await p.evaluate(() => {
        const bad = []
        if (document.documentElement.scrollWidth > innerWidth + 1)
          bad.push('width ' + document.documentElement.scrollWidth)
        for (const n of document.querySelectorAll(
          'button:not([hidden]),.pill,.scope,figure,header,footer,details ol,li p,.result',
        )) {
          const r = n.getBoundingClientRect()
          if (!r.width) continue
          if (
            r.x < -1 ||
            r.right > innerWidth + 1 ||
            n.scrollWidth > n.clientWidth + 3 ||
            n.scrollHeight > n.clientHeight + 3
          )
            bad.push(
              (n.id || n.className || n.tagName) +
                ' ' +
                [n.clientWidth, n.scrollWidth, n.clientHeight, n.scrollHeight],
            )
        }
        const title = document.querySelector('.screen h1').getBoundingClientRect(),
          container = document.querySelector('.screen').getBoundingClientRect()
        if (title.top < container.top || title.bottom > container.bottom) bad.push('title')
        return bad
      })
      assert.deepEqual(issues, [], JSON.stringify({ w, h, font, issues }))
      tested++
    }
  }
  assert.equal(movie.length, 0, 'film should load on demand')
  await shut(p)
  log(tested, 'layouts, including enlarged text')
}
async function routes() {
  const p = await page({ viewport: { width: 822, height: 768 } })
  await p.goto(url + '#cuts')
  await view(p, 1242)
  for (const [key, at] of [
    ['dive', 537],
    ['rise', 794],
    ['home', 1242],
  ]) {
    await click(p, '[data-move="' + key + '"]')
    await view(p, at)
    assert.deepEqual(await p.locator('.reading').allInnerTexts(), values.get(at))
    const errors = await p.evaluate(
      async ([key, at]) => {
        const slide = document.querySelector('#scrub'),
          box = document.querySelector('.transport')
        const canvases = Array.from(document.querySelectorAll('.viewer canvas'))
        const c = document.createElement('canvas')
        c.width = 1216
        c.height = 2052
        const ref = c.getContext('2d', { willReadFrequently: true })
        const bad = []
        for (let i = 0; i < 48; i++) {
          const target = at - 24 + i
          if (i % 6 === 0) {
            const img = new Image()
            const arrival = new Promise((resolve, reject) => {
              img.onload = resolve
              img.onerror = () => reject(Error('reference missing'))
            })
            img.src = 'moves/' + key + '-' + Math.floor(i / 6) + '.webp'
            await arrival
            await img.decode()
            ref.drawImage(img, 0, 0)
          }
          slide.value = String(i)
          slide.dispatchEvent(new Event('input'))
          const end = performance.now() + 4500
          while (box.dataset.frame !== String(target) && performance.now() < end)
            await new Promise((r) => requestAnimationFrame(r))
          if (box.dataset.frame !== String(target))
            throw Error('Stuck on ' + box.dataset.frame + ' wanted ' + target)
          const tracks = [...document.querySelectorAll('.reading')].map((n) => n.textContent)
          if (i === 0 && tracks.some((s) => s !== '—')) bad.push(target + ' label')
          for (const [j, cv] of canvases.entries()) {
            const a = ref.getImageData(j * 608, (i % 6) * 342, 608, 342).data
            const b = cv.getContext('2d').getImageData(0, 0, 608, 342).data
            let peak = 0,
              visible = 0
            for (let k = 0; k < a.length; k += 52) {
              const diff = Math.max(
                Math.abs(a[k] - b[k]),
                Math.abs(a[k + 1] - b[k + 1]),
                Math.abs(a[k + 2] - b[k + 2]),
              )
              if (b[k + 1] > 4) visible++
              peak = Math.max(peak, diff)
            }
            if (peak > 2 || visible < 9000) bad.push([target, j, peak, visible])
          }
        }
        return bad
      },
      [key, at],
    )
    assert.equal(errors.length, 0, engine + ' ' + JSON.stringify(errors.slice(0, 6)))
    assert(await p.locator('#plus').isDisabled())
    await click(p, '#join')
    await view(p, at)
    await click(p, '#minus')
    await view(p, at - 1)
    await click(p, '#plus')
    await view(p, at)
    await p.locator('#scrub').focus()
    await p.keyboard.press('ArrowRight')
    await view(p, at + 1)
    await p.keyboard.press('Home')
    await view(p, at - 24)
    assert(await p.locator('#minus').isDisabled())
    await click(p, '#loop')
    await p.waitForFunction(() => Number(document.querySelector('#scrub').value) >= 3)
    await click(p, '#loop')
    const stop = await read(p, '#number')
    await p.waitForTimeout(275)
    assert.equal(stop, await read(p, '#number'))
  }
  await p.locator('.scope').click({ position: { x: 14, y: 10 } })
  await view(p, 1218)
  await p.evaluate(() => {
    const click = (s) => document.querySelector(s).click()
    for (const k of ['dive', 'rise', 'home', 'rise', 'dive']) click('[data-move="' + k + '"]')
    const r = document.querySelector('#scrub')
    for (const n of [9, 17, 41, 3, 31, 11]) {
      r.value = String(n)
      r.dispatchEvent(new Event('input'))
    }
  })
  await view(p, 524)
  await p.waitForTimeout(350)
  assert.equal(await read(p, '#number'), 'Frame 0524')
  await click(p, '#join')
  await view(p, 537)
  await click(p, '#loop')
  await view(p, 560)
  await p.waitForFunction(() => document.querySelector('#loop').textContent.startsWith('Play'))
  for (const [shot, frame] of [
    ['leave', 768],
    ['flight', 821],
    ['crown', 651],
  ]) {
    await click(p, '[data-shot="' + shot + '"]')
    await p.waitForFunction(
      (frame) => document.querySelector('#markTime').textContent.endsWith(frame),
      frame,
    )
    const pair = await p.locator('.prints img').evaluateAll(async (nodes) =>
      Promise.all(
        nodes.map(async (n) => {
          await n.decode()
          return n.src
        }),
      ),
    )
    assert.deepEqual(
      pair,
      ['a', 'b'].map((s) => new URL('stills/' + shot + '-' + s + '.webp', url).href),
    )
  }
  await shut(p)
  log('Checked 288 canvas images, keyboard, playback, graph jumps, rapid seeks and three water pairs')
}
async function fallback() {
  const p = await page({ javaScriptEnabled: false })
  await p.goto(url)
  assert(await p.locator('#board').isVisible())
  assert(await p.locator('video[controls]').isVisible())
  assert(await p.locator('#watch').isHidden())
  await click(p, '#description summary')
  assert(await p.locator('details li').first().isVisible())
  await shut(p)
  const f = await page({}, '**/moves/home-4.webp')
  await f.goto(url + '#cuts')
  await f.waitForSelector('#moves:visible')
  await f.waitForTimeout(300)
  assert(await f.locator('#board').isVisible())
  await click(f, '[data-move="rise"]')
  await view(f, 794)
  await shut(f)
  const v = await page()
  await v.goto(url)
  // Some native media stacks bypass browser interception. Supply a bad stream directly.
  await v.locator('video').evaluate((v) => {
    v.src = 'data:video/mp4;base64,AAAAAQ=='
    v.load()
  })
  await v.waitForSelector('#notice:visible')
  await click(v, '#notice [href="#description"]')
  assert(await v.locator('details li').first().isVisible())
  await shut(v)
  log('No script, missing sheet and unavailable MP4 recovered')
}
async function film() {
  const p = await page()
  await p.goto(url)
  const can = await p
    .locator('#reel')
    .evaluate((v) => v.canPlayType('video/mp4; codecs="avc1.64002A, mp4a.40.2"'))
  await click(p, '#watch')
  await p.waitForFunction(() => {
    const v = document.querySelector('video')
    return (v.currentTime > 0.08 && !v.paused) || !document.querySelector('#notice').hidden
  })
  if (await p.locator('#notice').isVisible()) {
    const reason = await p.locator('video').evaluate((v) => v.error?.message)
    log('Native MP4 unavailable', can, reason)
    assert.notEqual(engine, 'chromium')
    await shut(p)
    return
  }
  await p.waitForSelector('#cc:visible')
  if ((await p.locator('#cc').getAttribute('aria-pressed')) === 'false') await click(p, '#cc')
  await p.waitForFunction(() => document.querySelector('video').textTracks[0]?.cues?.length >= 10)
  await click(p, '#cc')
  await p.waitForFunction(() => document.querySelector('video').textTracks[0].mode === 'disabled')
  await click(p, '#cc')
  await p.waitForFunction(() => document.querySelector('video').textTracks[0].mode === 'showing')
  const info = await p
    .locator('video')
    .evaluate((v) => [v.videoWidth, v.videoHeight, v.duration, v.textTracks[0].cues.length])
  // The MP4 has 1,440 frames and 1,152,000 trimmed audio samples. Some demuxers
  // include the 1,024 priming samples signaled for skipping in the first AAC packet.
  if (engine === 'webkit') {
    // Windows WebKit can expose the presentation dimensions in place of encoded dimensions.
    assert(info[0] > 0 && info[1] > 0 && Math.abs(info[0] / info[1] - 16 / 9) < 0.01)
    assert.equal(info[3], 10)
  } else assert.deepEqual([info[0], info[1], info[3]], [1920, 1080, 10])
  assert(
    [24, 24 + 1024 / 48000].some((n) => Math.abs(n - info[2]) < 1e-6),
    String(info),
  )
  for (const frame of [1075, 180, 686, 360, 933, 0]) {
    await click(p, '.shots [data-frame="' + frame + '"]')
    await p.waitForFunction((t) => {
      const v = document.querySelector('video')
      return (
        !v.seeking &&
        !v.paused &&
        v.readyState >= 2 &&
        v.currentTime >= t / 60 - 0.001 &&
        v.currentTime < t / 60 + 1.5 &&
        document.querySelector('.shots [aria-current]')?.dataset.frame === String(t)
      )
    }, frame)
  }
  await p.locator('video').evaluate((v) => {
    v.currentTime = 23.7
  })
  await p.waitForSelector('#watch:visible')
  await click(p, '#watch')
  await p.waitForFunction(
    () => document.querySelector('video').currentTime < 1.5 && !document.querySelector('video').paused,
  )
  log('Native video, six seeks, timed captions and replay', info)
  await shut(p)
}
try {
  const part = process.argv[2]
  for (const fn of [screens, routes, fallback, film]) if (!part || part === fn.name) await fn()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
