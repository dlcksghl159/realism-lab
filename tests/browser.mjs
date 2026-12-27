/** Smoke + interaction check. Start npm run serve or set LAB_URL. No remote writes. */
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { scenes } from '../docs/scenes.js'

const base = new URL('lab.html', process.env.LAB_URL || 'http://127.0.0.1:4178/').href
const screenshots = new URL('../.local/qa/', import.meta.url)
await mkdir(screenshots, { recursive: true })
const browser = await chromium.launch(
  process.env.LAB_GPU
    ? { channel: 'chromium', args: ['--enable-gpu', '--use-angle=d3d11'] }
    : { args: ['--enable-unsafe-swiftshader'] },
)
const errors = [],
  urls = []
try {
  const context = await browser.newContext({
    locale: 'en-US',
    reducedMotion: 'reduce',
    permissions: ['clipboard-write', 'clipboard-read'],
  })
  const page = await context.newPage()
  const q = (s) => page.locator(s)
  page.setDefaultTimeout(35000)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 240))
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
  })
  page.on('request', (r) => urls.push(r.url()))
  const figure = async () => {
    await page.waitForFunction(
      () =>
        document.querySelector('#stage')?.getAttribute('aria-busy') === 'false' &&
        ['#imageA', '#imageB'].every((sel) => {
          const im = document.querySelector(sel)
          return im.complete && im.naturalWidth > 0
        }),
    )
  }
  const shot = async (tag) =>
    page.screenshot({
      path: decodeURIComponent(screenshots.pathname.replace(/^\/([A-Z]:)/, '$1')) + tag + '.png',
    })
  const noOverflow = async (label) => {
    const result = await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth])
    assert.equal(result[0], result[1], label + ' page overflow ' + result)
  }
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(base + '?lang=en')
  await figure()
  await page.waitForFunction(
    () =>
      document.querySelectorAll('#notes a').length === 6 &&
      document.querySelectorAll('#matrix button').length === 64,
  )
  await page.evaluate(() => document.fonts.ready)
  await shot('desktop')
  assert.equal(
    urls.filter((url) => url.includes('/live/') || url.endsWith('.mp4')).length,
    0,
    'viewer and video should be on demand',
  )
  for (const [name, { modes }] of Object.entries(scenes)) {
    await q('[data-scene="' + name + '"]').click()
    for (let i = 0; i < modes.length; i++) {
      await q('#contrast').selectOption(String(i))
      await figure()
      for (const [side, variant] of [
        ['A', modes[i][0]],
        ['B', modes[i][1]],
      ]) {
        assert(
          (await q('#image' + side).getAttribute('src')).endsWith(
            '/' + (name === 'bar' ? '' : name + '-') + variant + '.webp',
          ),
        )
      }
    }
    console.log(name, modes.length, 'pairs')
  }
  await q('[data-scene="desk"]').click()
  await q('#scrub').press('Home')
  assert.equal(await q('#scrub').inputValue(), '0')
  await q('#scrub').press('End')
  assert.equal(await q('#scrub').inputValue(), '100')
  await q('#blind').click()
  assert.equal(await q('#blind').innerText(), 'Reveal')
  await q('#blind').click()
  await q('#zoomStill').click()
  await figure()
  assert((await q('#imageA').evaluate((im) => getComputedStyle(im).transform)).startsWith('matrix(2'))
  await q('#full').click()
  assert(await q('#stillViewer').evaluate((e) => e.classList.contains('enlarged')))
  await page.keyboard.press('Escape')
  assert(!(await q('#stillViewer').evaluate((e) => e.classList.contains('enlarged'))))
  assert.equal(await q('#change').innerText(), '−72.84%')
  await q('#outlier').uncheck()
  assert.equal(await q('#change').innerText(), '+0.38%')
  assert.equal(await q('#won').innerText(), '28 improved')
  await q('#outlier').check()
  await q('#matrix button').nth(7).focus()
  assert((await q('#materialInfo').innerText()).includes('error'))
  await page.waitForFunction(() => document.querySelectorAll('#probe option').length === 53)
  assert.equal(await q('#probe').inputValue(), 'cc_green_malachite')
  await q('#materials').evaluate((el) => el.scrollIntoView())
  await page.waitForTimeout(330)
  await q('#materials').screenshot({ path: '.local/qa/materials.png' })
  assert((await q('#probeNote').innerText()).includes('50 of 53'))
  await q('#direction').selectOption('plane')
  assert((await q('#probeNote').innerText()).includes('26 of 53'))
  await q('#metric').selectOption('_mae')
  assert((await q('#probeNote').innerText()).includes('28 of 53'))
  await q('#direction').selectOption('side')
  await q('#metric').selectOption('')
  await q('#probe').selectOption('aniso_miro_7')
  assert((await q('#probeResult').innerText()).includes('more'))
  await q('#grainMode').click()
  await page.waitForFunction(() => document.querySelectorAll('#brush option').length === 8)
  assert.equal(await q('#brush').inputValue(), 'aniso_brushed_aluminium_1')
  assert((await q('#grainScope').innerText()).includes('5 of 8'))
  assert((await q('#grainResult').innerText()).includes('78.5% lower'))
  assert(await q('#lightLab').isHidden())
  await q('#materials').scrollIntoViewIfNeeded()
  await page.waitForTimeout(300)
  await q('#materials').screenshot({ path: '.local/qa/grain.png' })
  await q('#budget').selectOption('24')
  assert((await q('#grainScope').innerText()).includes('3 of 8'))
  assert((await q('#grainScope').innerText()).includes('6 of 8'))
  assert((await q('#grainParams').innerText()).includes('0.48'))
  await q('#brush').selectOption('aniso_miro_7')
  await q('#budget').selectOption('48')
  await q('#score').selectOption('scaled')
  assert((await q('#grainResult').innerText()).includes('73.6% higher'))
  await q('#score').selectOption('linear')
  assert((await q('#grainResult').innerText()).includes('lower'))
  assert.equal(new URL(page.url()).searchParams.get('study'), 'direction')
  await q('#query').fill('Jeosesang Developer')
  assert((await q('#notes a').count()) >= 1)
  await q('#next').click()
  assert((await q('#pageNum').innerText()).startsWith('2 /'))
  await q('#topic').selectOption('geometry')
  await q('#kind').selectOption('krclip')
  await q('#query').fill('this-will-match-nothing-79335')
  assert.equal(await q('#notes a').count(), 0)
  await q('#clear').click()
  assert.equal(await q('#studyTitle').innerText(), 'Leather & brass')
  await q('[data-copy=installCmd]').click()
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    await q('#installCmd').textContent(),
  )
  for (const width of [1280, 1024, 980, 820, 751, 720, 600, 490, 412, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 830 })
    await page.evaluate(() => window.scrollTo(0, 0))
    await figure()
    await page.evaluate(() => document.fonts.ready)
    await noOverflow(String(width))
    if ([1280, 820, 390].includes(width)) await shot('narrow-' + width)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await q('#materials').evaluate((el) => el.scrollIntoView())
  assert((await q('#grainResult').innerText()).includes('lower'))
  await q('#brush').selectOption('aniso_brushed_aluminium_1')
  await q('#score').selectOption('shape')
  await page.waitForTimeout(330)
  await q('#materials').screenshot({ path: '.local/qa/grain-detail.png' })
  await q('#lightMode').click()
  assert(await q('#grainLab').isHidden())
  await q('#probe').selectOption('aniso_brushed_aluminium_1')
  await page.waitForTimeout(300)
  await q('#materials').screenshot({ path: '.local/qa/materials-detail.png' })
  await q('#menuBtn').click()
  await q('#jump a[href="#findings"]').click()
  assert.equal(await q('#menuBtn').getAttribute('aria-expanded'), 'false')
  await page.setViewportSize({ width: 390, height: 844 })
  await q('[data-scene="grove"]').click()
  await figure()
  assert.equal(await q('#imageA').evaluate((x) => x.naturalWidth), 960)
  await q('#zoomStill').click()
  await figure()
  assert.equal(await q('#imageA').evaluate((x) => x.naturalWidth), 1920)
  await q('#topic').selectOption('world')
  await q('#kind').selectOption('clip')
  assert((await q('#notes a').count()) > 0)
  await noOverflow('mobile filters')
  if (!process.env.SKIP_FILM) {
    await q('#showFilm').click()
    await page.waitForFunction(() => document.querySelector('video')?.currentTime > 0)
    const info = await q('video').evaluate((v) => [v.duration, v.videoWidth, v.videoHeight])
    assert.deepEqual(info, [18, 1600, 900])
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => document.querySelector('video')?.paused)
    console.log('film', info)
  }
  if (!process.env.SKIP_GL) {
    await page.setViewportSize({ width: 1200, height: 800 })
    await q('#load').click()
    await page.waitForFunction(() => !document.querySelector('#rig').disabled, null, { timeout: 90000 })
    await q('#live').evaluate((el) => el.scrollIntoView())
    await page.waitForTimeout(700)
    await shot('viewer')
    const before = await q('#gl').screenshot({ timeout: 30000 })
    await q('#toggles input[value="normal"]').uncheck()
    await page.waitForTimeout(500)
    const after = await q('#gl').screenshot({ timeout: 30000 })
    assert(!before.equals(after), 'normal toggle should change the rendered pixels')
    for (const name of ['metal', 'rough', 'linear', 'contact'])
      await q('#toggles input[value="' + name + '"]').uncheck()
    await q('#sun').press('End')
    await q('#magnify').press('End')
    await q('#gl').press('ArrowLeft')
    await q('#reset3D').click()
    assert.equal(await q('#sun').inputValue(), '-48')
    assert.equal(await q('#toggles input:checked').count(), 5)
    await page.setViewportSize({ width: 390, height: 844 })
    await q('#live').evaluate((el) => el.scrollIntoView())
    await page.waitForTimeout(350)
    await shot('mobile-viewer')
    await noOverflow('3D on phone')
    console.log('3D controls and pixel change passed')
  }
  const brushLink = new URL(base)
  brushLink.search = '?study=direction&brush=aniso_copper_sheet&budget=24&score=scaled'
  brushLink.hash = 'materials'
  await page.goto(brushLink.href)
  await page.waitForFunction(() => document.querySelectorAll('#brush option').length === 8)
  assert(await q('#grainLab').isVisible())
  assert.equal(await q('#brush').inputValue(), 'aniso_copper_sheet')
  assert((await q('#grainResult').textContent()).includes('2384.9% higher'))
  assert((await q('#grainScope').textContent()).includes('3 of 8'))
  for (const item of await q('#brush option').evaluateAll((rows) => rows.map((o) => o.value))) {
    await q('#brush').selectOption(item)
    for (const budget of ['24', '48']) {
      await q('#budget').selectOption(budget)
      const res = await q('#grainRail .probe-thumb')
        .first()
        .evaluate(async (node) => {
          const image = new Image()
          image.src = getComputedStyle(node).backgroundImage.slice(5, -2)
          await image.decode()
          return [image.naturalWidth, image.naturalHeight]
        })
      assert.deepEqual(res, [960, 240])
    }
  }
  console.log('Directional study deep link and 16 illustrations passed')
  assert.deepEqual(
    urls.filter((u) => /^https?:/.test(u) && new URL(u).origin !== new URL(base).origin),
    [],
  )
  assert.deepEqual(errors, [])
  console.log('Page checks passed', base)
} finally {
  await browser.close()
}
