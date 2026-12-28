/** Cross-browser interaction, framing and fallback checks for the swing replay. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { engine, openBrowser } from './engines.mjs'
const root = new URL('arc/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const study = JSON.parse(readFileSync(new URL('../studies/impact/arc.json', import.meta.url)))
const browser = await openBrowser({ channel: 'chromium', args: ['--enable-unsafe-swiftshader'] })
const sizes = [
  [1940, 1120],
  [1610, 920],
  [1344, 768],
  [1151, 720],
  [989, 610],
  [919, 827],
  [875, 680],
  [796, 780],
  [795, 814],
  [620, 480],
  [581, 731],
  [570, 424],
  [474, 745],
  [412, 915],
  [393, 860],
  [375, 615],
  [364, 812],
  [340, 655],
  [320, 565],
]
const errors = []
async function create(opts = {}, kind = '') {
  const p = await browser.newPage({
    viewport: { width: 1344, height: 800 },
    locale: 'ko-KR',
    reducedMotion: 'reduce',
    ...opts,
  })
  p.setDefaultTimeout(process.env.LAB_VERBOSE ? 5500 : 18000)
  p.on('pageerror', (err) => errors.push(err.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  p.on('console', (msg) => {
    const s = msg.text()
    if (process.env.LAB_VERBOSE) console.log(msg.type(), s.slice(0, 130))
    if (msg.type() === 'error' && !kind && !/webgl context/i.test(s)) errors.push(s.slice(0, 150))
  })
  await p.addInitScript((kind) => {
    let last = ''
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (s) => {
          if (kind === 'text') throw Error('Unavailable')
          last = s
        },
        readText: async () => last,
      },
    })
    if (kind === 'text') {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (name, ...rest) {
        return name.startsWith('webgl') ? null : original.call(this, name, ...rest)
      }
    }
  }, kind)
  if (kind === 'texture') await p.route('**/moon/workshop/hide.webp', (r) => r.abort())
  return p
}
async function open(p, q = '') {
  await p.goto(root.href + q, { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  await p.waitForFunction(() => !document.querySelector('#tag').textContent.includes('Loading'))
}
function fit() {
  const overflow = []
  const w = document.documentElement.clientWidth
  for (const el of document.querySelectorAll(
    '.bench,.visual,.transport,.intro,.challenge,.decision,.parry,.options,.ruler,.note,.startFilm,video,.watch,table,caption,footer,.matrix,#more,.panel,.legend,header,#method,#jump,input,#views,#rates,button,summary',
  )) {
    const r = el.getBoundingClientRect()
    if (!r.width) continue
    if (r.left < -0.51 || r.right > w + 1 || (el.scrollWidth > el.clientWidth + 2 && el.id !== 'time'))
      overflow.push(el.id || el.className || el.tagName)
  }
  if (document.documentElement.scrollWidth > w + 1) overflow.push(document.documentElement.scrollWidth)
  const f = document.getElementById('scene').getBoundingClientRect()
  for (const sel of ['#gaps', '#views', '.clock']) {
    const r = document.querySelector(sel).getBoundingClientRect()
    if (r.left < f.left || r.top < f.top || r.right > f.right || r.bottom > f.bottom) overflow.push(sel)
  }
  return overflow
}
try {
  const p = await create()
  const q = (s) => p.locator('#' + s)
  const val = async (s) => q(s).innerText()
  const url = (key) => new URL(p.url()).searchParams.get(key)
  await open(p)
  const render = await val('tag')
  if (engine === 'chromium') assert.equal(render, '')
  assert.equal(await val('ms'), '59.54')
  assert.equal(await val('truth'), 'Hit')
  assert.equal(await val('guess'), 'Miss')
  assert.equal(await val('bladeGap'), 'Blade 0.00 mm')
  assert.match(await val('testGap'), /30.32 mm/)
  await q('swap').click()
  assert.equal(url('hz'), '24')
  assert.equal(await val('guessTime'), '61.15 ms')
  await q('event').click()
  assert.equal(await val('ms'), '61.15')
  assert.equal(await val('testGap'), 'Test 0.00 mm')
  await q('event').click()
  assert.equal(await val('ms'), '59.54')
  await q('swap').click()
  assert.equal(url('hz'), '144')
  for (const [id, truth, test, time] of [
    ['8', 'Miss', 'Hit', '1.62'],
    ['72', 'Hit', 'Miss', '1.89'],
    ['8320', 'Hit', 'Hit', '92.92'],
    ['9040', 'Hit', 'Hit', '4.90'],
    ['1438', 'Miss', 'Hit', '50.49'],
    ['340', 'Hit', 'Miss', '59.54'],
  ]) {
    await q('next').click()
    assert.equal(await q('case').inputValue(), id)
    assert.equal(await val('truth'), truth)
    assert.equal(await val('guess'), test)
    assert.equal(await val('ms'), time)
    assert.equal(await q('tilted').getAttribute('aria-pressed'), String(['9040', '1438'].includes(id)))
    if (id === '8320') {
      assert.match(await val('testGap'), /gap <0.01 mm/)
      await q('event').click()
      assert.equal(await val('ms'), '134.58')
      assert.ok((await val('testGap')).includes('−'))
      await q('prevFrame').click()
      assert.equal(await val('ms'), '92.92')
      assert.equal(await val('bladeGap'), 'Blade gap <0.01 mm')
    }
    if (id === '1438') {
      await q('event').click()
      assert.equal(await val('bladeGap'), 'Blade 0.51 mm')
    }
  }
  await q('back').click()
  assert.equal(url('case'), '1438')
  await q('case').selectOption('340')
  for (const method of ['pose', 'tip', 'seven', 'wide', 'turn']) {
    await q('method').selectOption(method)
    for (const rate of [24, 30, 60, 120, 144]) {
      await p.click('[data-rate="' + rate + '"]')
      assert.equal(url('hz'), String(rate))
      assert.equal(url('test'), method)
      assert.equal(await val('ms'), '59.54')
    }
  }
  assert.equal(await val('guess'), 'Hit')
  await q('time').press('Home')
  assert.equal(await val('ms'), '0.00')
  assert.ok(await q('prevFrame').isDisabled())
  await q('time').press('ArrowRight')
  assert.equal(await val('ms'), '1.00')
  await q('time').press('Shift+ArrowRight')
  assert.equal(await val('ms'), '1.01')
  await q('nextFrame').click()
  assert.equal(await val('ms'), '6.94')
  await q('time').press('End')
  assert.ok(await q('nextFrame').isDisabled())
  await q('play').click()
  await p.waitForFunction(
    () =>
      document.querySelector('#ms').textContent === '100.00' &&
      document.querySelector('#play').getAttribute('aria-label').startsWith('Play'),
  )
  const r = await q('overlay').boundingBox()
  await p.mouse.move(r.x + r.width * 0.8, r.y + r.height * 0.53)
  await p.mouse.down()
  await p.mouse.move(r.x + r.width * 0.42, r.y + r.height * 0.53, { steps: 4 })
  await p.mouse.up()
  assert.ok(Math.abs(Number(await val('ms')) - 50) < 1)

  await p.click('summary')
  await q('number').fill('9882')
  await p.click('#jump [type=submit]')
  assert.equal(url('case'), '340')
  await q('number').fill('9881')
  await q('phase').selectOption('0.79')
  await p.click('#jump [type=submit]')
  assert.equal(url('case'), '9881')
  assert.equal(url('offset'), '0.79')
  assert.equal(await q('case').inputValue(), 'custom')
  assert.equal(await val('truth'), 'Miss')
  await q('time').press('Home')
  await q('nextFrame').click()
  await q('paths').click()
  await q('zoomed').click()
  await q('copy').click()
  await p.waitForFunction(() => document.querySelector('#copy span').innerText === 'Copied')
  const share = await p.evaluate(() => navigator.clipboard.readText())
  assert.equal(share, p.url())
  assert.equal(url('paths'), '0')
  assert.equal(url('zoom'), '1')
  const stamp = await val('ms')
  await p.reload()
  await p.waitForFunction(() => document.querySelector('#number').value === '9881')
  assert.equal(await val('ms'), stamp)
  assert.equal(await q('paths').getAttribute('aria-pressed'), 'false')
  assert.equal(await q('zoomed').getAttribute('aria-pressed'), 'true')
  if (!(await q('more').evaluate((e) => e.open))) await p.click('summary')
  await p.click('#jump [type=reset]')
  assert.equal(await q('case').inputValue(), '340')
  await open(p, '?hz=0&case=12.12&offset=Infinity&test=constructor&view=0&paths=12&at=%3Cfoo%3E')
  assert.equal(await q('case').inputValue(), '340')
  assert.equal(await q('method').inputValue(), 'seven')
  assert.equal(await val('ms'), '59.54')
  await p.click('summary')
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    await p.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
    assert.deepEqual(await p.evaluate(fit), [], String(width))
  }
  for (const [i, rate] of [24, 30, 60, 120, 144].entries()) {
    const values = await p.locator('tbody tr').nth(i).locator('td').allInnerTexts()
    assert.deepEqual(
      values.map((x) => Number(x.replace(',', ''))),
      [0, 2, 4].map((k) => study.groups['hz' + rate][k][2]),
    )
  }
  const film = p.locator('#film video')
  assert.equal(await film.count(), 0)
  const requireVideo = engine === 'chromium' || Boolean(process.env.LAB_REQUIRE_VIDEO)
  await p.locator('#startFilm').click()
  // A slow transfer can still finish after the download hint appears.
  await p.waitForFunction(
    (required) => {
      const v = document.querySelector('#film video')
      return (
        v?.currentTime > 0.08 ||
        Boolean(v?.error) ||
        (!required && document.querySelector('#filmStatus').textContent !== '')
      )
    },
    requireVideo,
    { timeout: requireVideo ? 40000 : 12000 },
  )
  const decoder = await film.evaluate((v) => v.currentTime > 0.08)
  if (requireVideo) assert.ok(decoder, engine + ' needs working H.264')
  if (decoder) {
    const dims = await film.evaluate((v) => {
      v.pause()
      return [v.videoWidth, v.videoHeight, v.duration, v.offsetWidth, v.offsetHeight]
    })
    assert.equal(dims[2], 26)
    if (engine === 'webkit' && process.platform === 'win32' && dims[0] !== 1280) {
      // This Media Foundation backend can return the displayed dimensions.
      // Independently check the AVC sample description of the packaged movie.
      for (let i = 0; i < 2; i++) assert.ok(Math.abs(dims[i] - dims[3 + i]) <= 1, String(dims))
      assert.ok(Math.abs(dims[0] / dims[1] - 16 / 9) < 0.016)
      const mp4 = readFileSync(new URL('../docs/media/impact/replay.mp4', import.meta.url))
      const descriptor = mp4.indexOf('avc1', mp4.indexOf('stsd') + 4)
      assert.ok(descriptor > 0)
      assert.deepEqual(
        [mp4.readUInt16BE(descriptor + 28), mp4.readUInt16BE(descriptor + 30)],
        [1280, 720],
      )
    } else assert.deepEqual(dims.slice(0, 2), [1280, 720])
    const samples = []
    for (const at of [0.5, 15.75]) {
      await film.evaluate((v, t) => {
        v.currentTime = t
      }, at)
      await p.waitForFunction((t) => {
        const v = document.querySelector('#film video')
        return Math.abs(v.currentTime - t) < 0.08 && !v.seeking && v.readyState >= 2
      }, at)
      const sample = await film.evaluate(async (v) => {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const c = document.createElement('canvas')
        c.width = 48
        c.height = 27
        const ctx = c.getContext('2d')
        ctx.drawImage(v, 0, 0, c.width, c.height)
        return Array.from(ctx.getImageData(0, 0, c.width, c.height).data)
      })
      assert.ok(new Set(sample).size > 50, 'expected decoded pixels')
      samples.push(sample)
    }
    const changed = samples[0].filter((v, i) => Math.abs(v - samples[1][i]) > 25).length
    assert.ok(changed > 320, 'title and close-up should differ at the new playhead')
  } else
    assert.equal(await p.locator('#film .download').getAttribute('href'), '../media/impact/replay.mp4')
  await p.locator('#film .long').click()
  await p.waitForFunction(
    () =>
      document.getElementById('zoomed').getAttribute('aria-pressed') === 'true' &&
      document.getElementById('ms').innerText === '62.00',
  )
  assert.match(await val('testGap'), /−3\.45 mm/)
  await p.locator('[data-rate="144"]').click()
  assert.match(await val('testGap'), /13\.14 mm/)
  console.log(engine, 'H.264', decoder ? 'played and sought' : 'used download fallback')

  assert.equal(await val('guardTrue'), 'Hit')
  assert.equal(await val('guardPose'), 'Parry')
  assert.equal(await val('decisionBlade'), '92.9171 ms')
  assert.equal(await val('decisionPose'), '134.5833 ms')
  await q('guardRate').selectOption('60')
  assert.equal(await val('guardPose'), 'Hit')
  await p.click('[data-guard=early]')
  assert.equal(await val('guardTrue'), 'Parry')
  assert.equal(await val('guardPose'), 'Parry')
  await p.click('[data-guard=equal]')
  assert.equal(await val('guardTrue'), 'Parry')
  assert.equal(url('guard'), 'equal')
  assert.match(await val('whyGuard'), /tie/)
  await q('opens').press('Shift+ArrowRight')
  assert.equal(await val('guardTrue'), 'Hit')
  assert.equal(await val('guardPose'), 'Parry')
  assert.equal(url('guard'), '92.93')
  await q('copy').click()
  await p.waitForFunction(() => document.querySelector('#copy span').innerText === 'Copied')
  const defence = await p.evaluate(() => navigator.clipboard.readText())
  assert.equal(new URL(defence).hash, '#parry')
  await p.goto(defence)
  await p.reload()
  await p.waitForFunction(() => document.getElementById('guardRate').value === '60')
  assert.equal(await val('when'), '92.93 ms')
  assert.equal(await val('guardPose'), 'Parry')
  await q('opens').press('End')
  assert.equal(await val('guardPose'), 'Hit')
  await p.click('[data-guard=split]')
  await q('guardRate').selectOption('24')
  assert.equal(await val('guardPose'), 'Parry')
  await q('openGuard').click()
  await p.waitForFunction(() => document.getElementById('ms').innerText === '110.00')
  assert.equal(await q('case').inputValue(), '8320')

  await p.close()
  for (const kind of ['text', 'texture']) {
    const page = await create({ viewport: { width: 370, height: 670 } }, kind)
    await open(page, '?case=72')
    assert.equal(
      await page
        .locator('#tag')
        .innerText()
        .then((x) => x.toLowerCase()),
      '2d diagram',
    )
    await page.click('#swap')
    assert.equal(await page.locator('#guess').innerText(), 'Hit')
    if (kind === 'text') {
      await page.click('#copy')
      assert.equal(await page.locator('#link').inputValue(), page.url())
      assert.equal(
        await page.locator('#link').evaluate((e) => e.selectionEnd - e.selectionStart),
        page.url().length,
      )
    }
    await page.close()
  }
  const plain = await create({ javaScriptEnabled: false })
  await plain.goto(root.href)
  assert.equal(await plain.locator('tbody tr').count(), 5)
  assert.equal(await plain.locator('.bench').isVisible(), false)
  assert.equal(await plain.locator('.poster').isVisible(), true)
  await plain.close()
  assert.deepEqual(errors, [])
  console.log(
    engine,
    render || 'WebGL',
    sizes.length,
    'viewports, all presets, input, share, data, missing textures, no WebGL, no scripts',
  )
} finally {
  await browser.close()
}
