/** Compare synchronized viewports before and after a seek and a language change. */
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'

const browser = await chromium.launch({ channel: 'chromium' })
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
await mkdir('.local/qa', { recursive: true })
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1400, height: 995 } })
  page.setDefaultTimeout(40000)
  const seen = [],
    errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url() + ':' + r.status())
    if (r.url().endsWith('.mp4')) seen.push(r.url())
  })
  const q = (s) => page.locator(s)
  await page.goto(base + '?lang=ko&motion=both&area=transition#motion')
  await page.waitForFunction(() => document.querySelector('#errorA strong'))
  const pixels = async (id) =>
    q('#frame' + id).evaluate((c) => {
      let a = c.getContext('2d').getImageData(0, 0, 640, 360).data,
        v = 0
      for (let i = 0; i < a.length; i += 128) v += a[i] * (i + 1)
      return v
    })
  await page.waitForFunction(
    () => document.querySelector('#frameA').getContext('2d').getImageData(250, 120, 1, 1).data[0] > 0,
  )
  assert.equal(await q('#wireFilm').getAttribute('href'), 'media/through-the-wires.ko.mp4')
  const a = await pixels('A')
  assert(a > 0)
  assert.notEqual(a, await pixels('B'))
  assert.equal(seen.filter((x) => x.includes('/motion/')).length, 0)
  assert((await q('#motionTitleResult').textContent()).includes('B 대 A'))
  await q('#motion').screenshot({ path: '.local/qa/motion-ko.png' })
  await q('#motionMask').click()
  await page.waitForFunction(() => document.querySelector('#motionCoverage').dataset.pixels === '12140')
  assert.notEqual(await pixels('A'), a)
  await q('#motionRegion').selectOption('guard')
  assert.equal(await q('#motionCoverage').getAttribute('data-pixels'), '35701')
  await q('#motionRegion').selectOption('frame')
  assert(await q('#motionMask').isDisabled())
  assert.equal(await pixels('A'), a)
  await q('#motionRegion').selectOption('transition')
  await q('#motionPlay').click()
  await page.waitForFunction(() => Number(document.querySelector('#motionRange').value) > 15)
  await q('#motionPlay').click()
  assert.equal(await q('#motionPlay').innerText(), '재생')
  assert.notEqual(await pixels('A'), a)
  await q('#motionRange').press('Home')
  await page.waitForTimeout(220)
  assert.equal(await q('#motionRange').inputValue(), '9')
  await q('#motionForward').click()
  await page.waitForTimeout(240)
  assert.equal(await q('#motionRange').inputValue(), '10')
  const p10 = await pixels('A')
  await q('#motionBack').click()
  await page.waitForTimeout(240)
  assert.notEqual(await pixels('A'), p10)
  await q('#methodA').selectOption('object_both')
  assert.equal(await pixels('A'), await pixels('B'))
  await q('#methodB').selectOption('joint')
  assert((await q('#motionTitleResult').textContent()).includes('12.41%'))
  await q('#motionRegion').selectOption('guard')
  assert((await q('#motionTitleResult').textContent()).includes('+3.49%'))
  const unscaled = await pixels('B')
  await q('#frameA').click()
  assert.notEqual(await pixels('B'), unscaled)
  await q('#language').click()
  assert.equal(await q('#wireFilm').getAttribute('href'), 'media/through-the-wires.mp4')
  assert.equal(await q('#methodA').inputValue(), 'object_both')
  assert.equal(await q('#motionRegion').inputValue(), 'guard')
  assert((await q('#motionTitleResult').textContent()).includes('B vs A'))
  await q('#motion').screenshot({ path: '.local/qa/motion-en.png' })
  for (const w of [1280, 1101, 1040, 980, 860, 760, 680, 611, 530, 412, 390, 360, 320]) {
    await page.setViewportSize({ width: w, height: 870 })
    await page.evaluate(() => document.querySelector('#motion').scrollIntoView())
    assert(
      await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'overflow at ' + w,
    )
    if (w === 390) await q('#motion').screenshot({ path: '.local/qa/motion-mobile.png' })
  }
  for (const c of process.env.PREVIEW ? ['still'] : ['still', 'spin', 'pan']) {
    await q('#motionCase').selectOption(c)
    await q('#motionPlay').click()
    await page.waitForFunction(() => Number(document.querySelector('#motionRange').value) > 11)
    await q('#motionPlay').click()
    assert((await pixels('B')) > 0)
    console.log(c, await q('#motionTitleResult').innerText())
  }
  await q('#motionReset').click()
  assert.equal(await q('#motionCase').inputValue(), 'both')
  assert.equal(await q('#motionRegion').inputValue(), 'transition')
  assert.equal(await q('#motionSpeed').inputValue(), '1')
  assert.deepEqual(errors, [])
  console.log('Synchronized films passed', base)
} finally {
  await browser.close()
}
