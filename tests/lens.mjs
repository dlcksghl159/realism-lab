/** Check both sampling modes, all poses, lossless frame extraction, touch and deep links. */
import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { readFile, mkdir } from 'node:fs/promises'
const input = JSON.parse(await readFile(new URL('../docs/media/lens/scores.json', import.meta.url)))
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const output = new URL('../.local/qa/lens/', import.meta.url)
await mkdir(output, { recursive: true })
const b = await chromium.launch({ args: ['--disable-accelerated-2d-canvas'] })
const errors = []
const http = new Set()
const waitImage = (p, id) => p.locator('#wipe[data-ready="' + id + '"]').waitFor({ timeout: 25000 })
const waitFrames = (p, id) => p.locator('#replay[data-ready="' + id + '"]').waitFor({ timeout: 45000 })
function watch(page) {
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    const u = new URL(r.url())
    if (r.status() >= 400) errors.push(r.status() + ' ' + u.pathname)
    if (u.pathname.includes('/media/lens/')) http.add(u.pathname.split('/').at(-1))
  })
}
async function picture(p, file, height = false) {
  await p.evaluate(() => document.fonts.ready)
  await p.screenshot({
    path: new URL(file + '.jpg', output).pathname.replace(/^\/([A-Z]:)/i, '$1'),
    quality: 91,
    fullPage: height,
  })
}
async function fits(p, width) {
  const problems = await p.evaluate(() => {
    const failures = []
    if (document.documentElement.scrollWidth > innerWidth) failures.push('page')
    for (const b of document.querySelectorAll('button,a,select,h1,h2,h3,label,p,th,td,.caption,.line')) {
      const box = b.getBoundingClientRect()
      if (!box.width || b.classList.contains('skip')) continue
      if (
        box.right > innerWidth + 0.5 ||
        box.left < -0.5 ||
        (b.scrollWidth > b.clientWidth + 2 && b.clientWidth > 0)
      )
        failures.push([b.id || b.textContent.trim().slice(0, 24), box.x, box.width, b.scrollWidth])
    }
    return failures
  })
  assert.deepEqual(problems, [], width + 'px ' + JSON.stringify(problems))
}
try {
  const context = await b.newContext({
    locale: 'en-US',
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion: 'reduce',
  })
  const p = await context.newPage()
  watch(p)
  const q = (s) => p.locator(s)
  const url = base + 'lens.html'
  await p.goto(url)
  await waitImage(p, 'counter-a-room-16')
  assert.equal(await q('#angles button').count(), 10)
  assert.equal(await q('.barRow').count(), 10)
  assert(!Array.from(http).some((k) => k.startsWith('grate-')))
  for (const width of [
    320, 360, 390, 412, 550, 700, 701, 800, 930, 931, 995, 1024, 1120, 1121, 1280, 1440, 1820,
  ]) {
    await p.setViewportSize({ width, height: width < 700 ? 844 : 900 })
    await fits(p, width)
    if ([320, 390, 931, 1440].includes(width)) {
      await p.evaluate(() => Promise.allSettled(Array.from(document.images, (i) => i.decode())))
      await picture(p, String(width), true)
    }
  }
  await p.setViewportSize({ width: 1440, height: 900 })
  const wipe = q('#wipe')
  const box = await wipe.boundingBox()
  await p.mouse.move(box.x + box.width * 0.44, box.y + box.height * 0.47)
  await p.mouse.down()
  await p.mouse.move(box.x + box.width * 0.19, box.y + box.height * 0.47, { steps: 7 })
  await p.mouse.up()
  assert(Math.abs(+(await q('#divide').inputValue()) - 19) < 2)
  await q('#divide').press('End')
  assert.equal(await q('#divide').inputValue(), '100')
  assert(await q('#right').isHidden())
  await q('#open').click()
  assert.equal(await q('#optical').getAttribute('aria-modal'), 'true')
  await p.keyboard.press('Escape')
  assert.equal(await q('#open').getAttribute('aria-pressed'), 'false')
  await q('#flip').click()
  await waitImage(p, 'counter-a-room-16')
  assert.equal(await q('#left').innerText(), 'Studio'.toUpperCase())
  assert((await q('#a').getAttribute('src')).endsWith('full-16.webp'))
  await q('#flip').click()
  for (const [i, k] of Object.keys(input.views).entries()) {
    await q('#angles button').nth(i).click()
    await waitImage(p, k + '-room-16')
    const d = input.views[k].values['16']
    assert.equal(await q('#numberA').textContent(), d.room[0].toFixed(2))
    assert.equal(await q('#numberB').textContent(), d.full[0].toFixed(2))
    assert.equal(
      await q('#wipe img').evaluateAll((img) => img.every((i) => i.complete && i.naturalWidth === 1280)),
      true,
    )
  }
  await q('.barRow').nth(2).click()
  await waitImage(p, 'dial-a-room-16')
  for (const n of [16, 0]) {
    await q('[data-samples="' + n + '"]').click()
    for (const method of [
      'cycles',
      ...Object.keys(input.views['dial-a'].values[n]).filter((x) => x !== 'full'),
    ]) {
      await q('#cut').selectOption(method)
      await waitImage(p, 'dial-a-' + method + '-' + n)
      assert.equal(
        await q('#numberB').textContent(),
        method === 'cycles' ? '0.00' : input.views['dial-a'].values[n].full[0].toFixed(2),
      )
    }
  }
  // A late decode must not swap an old scene under a new score.
  await p.evaluate(() => {
    for (const i of [1, 3, 6, 2]) document.querySelectorAll('#angles button')[i].click()
  })
  await waitImage(p, 'dial-a-flat-0')
  await q('#share').click()
  const link = await p.evaluate(() => navigator.clipboard.readText())
  assert.equal(new URL(link).hash, '#stills')
  await p.goto(link)
  await waitImage(p, 'dial-a-flat-0')
  await q('#fetch').click()
  await waitFrames(p, 'grate-directional-cycles')
  await q('#motion').evaluate((e) => e.scrollIntoView())
  await picture(p, 'track')
  assert.equal(await q('#rows tr').count(), 4)
  await q('#roll').click()
  await p.waitForFunction(() => document.querySelector('#frame').value !== '10')
  await q('#roll').click()
  assert.equal(await q('#roll').getAttribute('aria-pressed'), 'false')
  await q('#frame').press('Home')
  await q('#back').click()
  assert.equal(await q('#frame').inputValue(), '20')
  await q('#forward').click()
  assert.equal(await q('#frame').inputValue(), '0')
  await q('#frame').press('End')
  await q('#against').selectOption('seed239')
  await waitFrames(p, 'grate-directional-seed239')
  await q('#against').selectOption('engine')
  await waitFrames(p, 'grate-directional-engine')
  await q('#model').selectOption('engine')
  await waitFrames(p, 'grate-engine-engine')
  assert(
    await p.evaluate(
      () =>
        document.querySelector('#clipA').toDataURL() === document.querySelector('#clipB').toDataURL(),
    ),
  )
  await q('#against').selectOption('cycles')
  for (const [path, m] of Object.entries(input.tracks)) {
    await q('[data-path="' + path + '"]').click()
    await waitFrames(p, path + '-engine-cycles')
    const [w, h] = m.size
    assert.deepEqual(await q('#clipA').evaluate((c) => [c.width, c.height]), [w, h])
    for (const k of ['directional', 'limited', 'isotropic', 'engine']) {
      await q('#model').selectOption(k)
      await waitFrames(p, path + '-' + k + '-cycles')
      assert.equal(await q('tr.active td').last().textContent(), m.values[k][1].toFixed(2))
      assert(
        await p.evaluate(() => {
          const c = document.querySelector('#clipA'),
            ctx = c.getContext('2d')
          const frame = ctx.getImageData(0, 0, c.width, c.height).data
          return frame.some((k, i) => i % 4 !== 3 && k > 140)
        }),
      )
    }
  }
  const t = await b.newPage({
    viewport: { width: 360, height: 740 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
  })
  watch(t)
  await t.goto(url + '?view=bad&cut=missing&frame=99&against=seed239&path=gauge#motion')
  await waitImage(t, 'counter-a-room-16')
  assert.equal(await t.locator('#against').inputValue(), 'cycles')
  await t.locator('#fetch').tap()
  await waitFrames(t, 'gauge-directional-cycles')
  await fits(t, 360)
  await t.locator('#motion').evaluate((e) => e.scrollIntoView())
  await picture(t, 'mobile-track')
  await t.locator('[data-path="grate"]').tap()
  await waitFrames(t, 'grate-directional-cycles')
  await t.locator('#forward').tap()
  assert.equal(await t.locator('#frame').inputValue(), '11')
  await t.locator('[data-pose="cup-b"]').tap()
  await waitImage(t, 'cup-b-room-16')
  await t.locator('#open').tap()
  await t.locator('#open').tap()
  await fits(t, 360)
  assert.deepEqual(errors, [])
  console.log(
    'Lighting comparison passed, 17 widths, 10 poses, 10 cuts, both sample counts, four motion tracks and touch.',
    http.size,
    'distinct files read.',
  )
} finally {
  await b.close()
}
