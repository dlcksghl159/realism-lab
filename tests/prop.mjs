/** Check the actual GLB, asset controls, animation, keyboard exit and motion deep link. */
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
await mkdir('.local/qa', { recursive: true })
const browser = await chromium.launch(
  process.env.LAB_GPU
    ? { channel: 'chromium', args: ['--enable-gpu', '--use-angle=d3d11'] }
    : { args: ['--enable-unsafe-swiftshader'] },
)
try {
  const page = await browser.newPage({ viewport: { width: 1370, height: 972 }, reducedMotion: 'reduce' })
  const errors = [],
    urls = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    urls.push(r.url())
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
  })
  page.on('console', (m) => {
    if (['error', 'warning'].includes(m.type())) console.log(m.text().slice(0, 170))
  })
  const q = (s) => page.locator(s)
  await page.goto(base + '?lang=ko&model=fan#motion')
  await q('#propGL').waitFor({ timeout: 50000 })
  await page.waitForTimeout(550)
  assert.equal(await q('#propPlay').textContent(), '날개 회전')
  await q('#propDialog').screenshot({ path: '.local/qa/air.png' })
  const shot = async () => q('#propGL').screenshot({ timeout: 35000 })
  const a = await shot()
  assert(a.length > 16000)
  await q('#propGuard').click()
  await page.waitForTimeout(240)
  const b = await shot()
  assert(!a.equals(b))
  await q('#propPlay').click()
  await page.waitForTimeout(407)
  await q('#propPlay').click()
  await page.waitForTimeout(300)
  const c = await shot()
  assert(!b.equals(c))
  await q('#propRight').click()
  await q('#propLight').press('End')
  await page.waitForTimeout(300)
  assert(!c.equals(await shot()))
  await q('#propReset').click()
  assert.equal(await q('#propLight').inputValue(), '-53')
  assert.equal(await q('#propGuard').getAttribute('aria-pressed'), 'true')
  for (const width of [970, 768, 520, 390, 320]) {
    await page.setViewportSize({ width, height: 782 })
    await page.waitForTimeout(190)
    assert(await q('#propDialog').evaluate((d) => d.scrollWidth <= d.clientWidth + 1))
    if (width === 390) await q('#propDialog').screenshot({ path: '.local/qa/air-mobile.png' })
  }
  await page.keyboard.press('Escape')
  await q('#propGL').waitFor({ state: 'hidden' })
  await page.waitForFunction(() => !location.search.includes('model=fan'))
  await q('#language').click()
  await q('#openProp').click()
  assert.equal(await q('#propPlay').textContent(), 'Spin rotor')
  await q('#closeProp').click()
  assert.equal(urls.filter((u) => u.endsWith('air-04.glb')).length, 1)
  assert.deepEqual(errors, [])
  console.log('Air 04 passed', base)
} finally {
  await browser.close()
}
