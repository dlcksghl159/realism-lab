import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const root = new URL('ground.html?lang=en', base)
const folder = new URL('../.local/qa/', import.meta.url)
await mkdir(folder, { recursive: true })
const table = JSON.parse(await readFile(new URL('../docs/ground.json', import.meta.url)))
const browser = await chromium.launch(
  process.env.LAB_GPU
    ? { channel: 'chromium', args: ['--enable-gpu', '--use-angle=d3d11'] }
    : { args: ['--enable-unsafe-swiftshader'] },
)
const errors = [],
  requests = []
try {
  const context = await browser.newContext({
    locale: 'en-US',
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
    viewport: { width: 1440, height: 962 },
  })
  const page = await context.newPage()
  page.setDefaultTimeout(35000)
  const q = (id) => page.locator('#' + id)
  const screenshot = async (name) =>
    page.screenshot({ path: fileURLToPath(new URL('first-' + name + '.png', folder)) })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  page.on('request', (r) => requests.push(r.url()))
  async function arrive(url) {
    await page.goto(url.href)
    await page.waitForFunction(() => document.querySelector('#measured')?.textContent?.length > 0)
    await page.evaluate(() => document.fonts.ready)
    assert.equal(await page.locator('#object option').count(), 378)
  }
  async function frame(n) {
    await page.waitForFunction(
      (i) => document.querySelector('#number').textContent === String(i).padStart(3, '0') + ' / 090',
      n,
    )
    assert.equal(await q('boxgap').textContent(), table.wheel[n][0].toFixed(2))
    assert.equal(await q('radgap').textContent(), table.wheel[n][1].toFixed(3) + ' mm')
    return await page.evaluate(() =>
      ['box', 'mesh'].map((id) => {
        const c = document.getElementById(id)
        const p = c.getContext('2d').getImageData(0, 0, 960, 540).data
        let sum = 0
        for (let i = 0; i < p.length; i += 268)
          sum = (sum * 33 + p[i] + 3 * p[i + 1] + 7 * p[i + 2]) >>> 0
        return sum
      }),
    )
  }
  async function set(id, n) {
    await q(id).evaluate((e, value) => {
      e.value = value
      e.dispatchEvent(new Event('input', { bubbles: true }))
    }, n)
  }
  await arrive(root)
  assert.equal(await q('measured').textContent(), '49.56')
  assert.equal(await page.locator('html').getAttribute('lang'), 'en')
  assert((await q('movie').getAttribute('href')).endsWith('first-contact.mp4'))
  const poster = await frame(22)
  assert(poster[0] && poster[1] && poster[0] !== poster[1])
  assert(!requests.some((url) => url.endsWith('.mp4')))
  await screenshot('desktop')
  for (const shot of ['track', 'contact']) {
    await q(shot).click()
    await set('frame', 45)
    const flat = await frame(45)
    assert(flat[0] && flat[1])
    await q('back').click()
    await frame(44)
    await q('next').click()
    await frame(45)
    await set('frame', 22)
    const lifted = await frame(22)
    assert(lifted[0] !== lifted[1] && lifted[1] !== flat[1])
    await set('frame', 2)
    await set('frame', 78)
    await set('frame', 12)
    await frame(12)
    await set('frame', 22)
    assert.deepEqual(await frame(22), lifted)
    await q('play').click()
    await page.waitForFunction(() => Number(document.querySelector('#frame').value) > 27)
    await q('play').click()
    assert.equal(await q('play').getAttribute('aria-label'), 'Play')
    await set('frame', 70)
    await frame(70)
    await q('play').click()
    await frame(90)
    await q('next').click()
    await frame(0)
    await q('back').click()
    await frame(90)
    assert.equal(requests.filter((u) => u.endsWith('/' + shot + '.mp4')).length, 1)
  }
  await set('frame', 22)
  await frame(22)
  await q('shadow').scrollIntoViewIfNeeded()
  const controls = new Set()
  for (const btn of [null, 'raised', 'caster', 'raised', 'caster']) {
    if (btn) await q(btn).click()
    const path = await q('control').evaluate(async (img) => {
      await img.decode()
      return img.currentSrc
    })
    controls.add(path)
    assert.equal(await q('control').evaluate((img) => img.naturalWidth), 1280)
  }
  assert.equal(controls.size, 4)
  await q('object').selectOption('american_football')
  assert.equal(await q('measured').textContent(), '59.13')
  const tilt = (start) => page.locator('#tilt [data-pose="' + start + '"]')
  await tilt(0).click()
  assert.equal(await q('measured').textContent(), '0.00')
  assert(await q('azimuth').isDisabled())
  await tilt(25).click()
  assert.equal(await q('decision').textContent(), 'Exact fallback')
  await tilt(37).click()
  await set('azimuth', 23)
  const expected = table.items.find((r) => r.id === 'american_football').gaps[60].toFixed(2)
  assert.equal(await q('measured').textContent(), expected)
  await q('copyLink').click()
  await page.waitForFunction(() =>
    document.getElementById('copyLink').textContent.includes('Link copied'),
  )
  const url = new URL(await page.evaluate(() => navigator.clipboard.readText()))
  assert.equal(url.searchParams.get('asset'), 'american_football')
  assert.equal(url.searchParams.get('pose'), '60')
  assert.equal(url.hash, '#explore')
  assert.equal(new URL(page.url()).searchParams.get('pose'), '60')
  assert((await q('movie').getAttribute('href')).endsWith('first-contact.mp4'))
  await arrive(new URL(page.url()))
  assert.equal(await q('measured').textContent(), expected)
  assert.equal(await q('object').inputValue(), 'american_football')
  await q('object').selectOption('wooden_bucket_02')
  assert(await tilt(37).isHidden())
  await q('after').click()
  await q('prior').click()
  assert.equal(await q('object').inputValue(), 'wooden_bucket_02')
  await q('explore').scrollIntoViewIfNeeded()
  await screenshot('explorer')
  for (const width of [1440, 1080, 900, 761, 700, 601, 585, 430, 390, 360, 320]) {
    await page.setViewportSize({ width, height: 920 })
    {
      await page.evaluate(() => document.fonts.ready)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert(overflow <= 1, 'Overflow ' + width + ': ' + overflow)
      assert(await q('outline').evaluate((c) => c.clientWidth >= 250 && c.width >= 250))
      if (width === 390) {
        await page.evaluate(() => window.scrollTo(0, 0))
        await screenshot('mobile')
      }
    }
  }
  const bad = new URL(root)
  bad.searchParams.set('pose', '-1')
  bad.searchParams.set('asset', 'unknown')
  await arrive(bad)
  assert.equal(await q('measured').textContent(), '49.56')
  await page.locator('a.brand.home').click()
  await page.locator('#experiments').getByRole('link', { name: 'Graphics lab', exact: true }).click()
  await page.waitForFunction(() =>
    document.querySelector('#groundEntry')?.href.endsWith('ground.html?lang=en'),
  )
  assert.deepEqual(errors, [])
  console.log(
    'First contact passed. Paired seeking, shadow toggles, 378 shapes, clipboard, deep links and 11 responsive widths.',
  )
} finally {
  await browser.close()
}
