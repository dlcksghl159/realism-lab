/** Serve the Pages tree at LAB_URL including a trailing slash. */
import { engine, openBrowser } from './engines.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const url = (process.env.LAB_URL || 'http://127.0.0.1:4178/') + 'studio/'
const dir = new URL('../.local/qa/studio/' + engine + '/', import.meta.url)
await mkdir(dir, { recursive: true })
const browser = await openBrowser({
  channel: 'chromium',
  args: ['--enable-unsafe-swiftshader', '--enable-gpu', '--ignore-gpu-blocklist'],
})
const problems = []
const get = async (options) => {
  const p = await browser.newPage({ viewport: { width: 1280, height: 720 }, ...options })
  p.setDefaultTimeout(35000)
  p.on('pageerror', (e) => problems.push(String(e)))
  p.on('request', (r) => {
    const path = r.url()
    if (/^https?:/.test(path) && !path.startsWith(new URL('../', url).href)) problems.push(path)
  })
  return p
}
const asset = (s) => /\.(bin|glb)$|\/reader\.js$/.test(s)
const capture = (p, key) =>
  p.screenshot({ path: fileURLToPath(new URL(key + '.png', dir)), fullPage: true })
const checkView = async (p) => {
  await p.waitForSelector('#bench')
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  )
}
const click = (p, k) => p.locator(k).click()
const check = async (p) => {
  const result = await p.evaluate(() => ({
    size: [innerWidth, document.documentElement.scrollWidth],
    over: [...document.querySelectorAll('aside,#deck,#views,#toggles,#judgment,header,#end')]
      .filter((e) => e.offsetWidth && e.scrollWidth > e.clientWidth + 2)
      .map((e) => e.id || e.tagName),
  }))
  assert(result.size[1] <= result.size[0], JSON.stringify(result))
  assert.deepEqual(result.over, [])
}
const expectError = (p, value) =>
  p.waitForFunction((v) => document.querySelector('#error').textContent === v, value)
try {
  const p = await get()
  const calls = []
  p.on('request', (r) => {
    if (asset(r.url())) calls.push(r.url())
  })
  const see = (k) => click(p, k)
  await p.goto(url)
  await p.evaluate(() => document.fonts.ready)
  await check(p)
  await capture(p, 'cover')
  for (const id of ['export', 'guide']) {
    await see('[data-dialog=' + id + ']')
    await p.waitForSelector('#' + id + '[open]')
    if (id === 'export') {
      const models = await p
        .locator('#export a[download]')
        .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
      assert.deepEqual(models, ['models/exchange.glb', 'models/heron.glb', 'models/ember.glb'])
    }
    await p.keyboard.press('Escape')
    await p.waitForSelector('#' + id, { state: 'hidden' })
  }
  assert.deepEqual(calls, [])
  console.log(engine, 'cover, dialogs and no model request')
  await see('#open')
  await checkView(p)
  assert.equal(calls.filter((x) => x.endsWith('glb')).length, 1)
  await expectError(p, '355.4')
  await check(p)
  await capture(p, 'study')
  await see('[data-mode="2"]')
  await expectError(p, '<0.01')
  await see('[data-mode="1"]')
  await p.selectOption('#clip', '1')
  await expectError(p, '36.2')
  await see('#link')
  const link = await p.inputValue('#url')
  assert.equal(link, url + '#exchange/0/0/120/154.5')
  await p.keyboard.press('Escape')
  await see('#next')
  await p.waitForFunction(() => document.querySelector('#time').value === '1244')
  await see('#prev')
  await expectError(p, '36.2')
  await p.selectOption('#side', '1')
  await see('[data-mode="0"]')
  await see('#peak')
  await expectError(p, '293.1')
  const marker = () => p.locator('#truth').getAttribute('transform')
  const old = await marker()
  await p.locator('#model').focus()
  await p.keyboard.press('ArrowLeft')
  await p.keyboard.press('+')
  await p.waitForFunction((v) => document.querySelector('#truth').getAttribute('transform') !== v, old)
  await expectError(p, '293.1')
  await see('#home')
  await see('[data-pose="full"]')
  await see('#run')
  await p.waitForFunction(() => Number(document.querySelector('#time').value) > 6128)
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#run').getAttribute('aria-label'), 'Play')
  await see('#showTips')
  await p.waitForFunction(() => document.querySelector('#overlay').style.visibility === 'hidden')
  await see('#shade')
  await see('#showTips')
  await see('#shade')
  console.log(engine, 'elapsed time, orbit, tip error, mode, peak, pause and marker')

  for (const id of ['heron', 'ember']) {
    await see('[data-id=' + id + ']')
    await p.waitForSelector('[data-id=' + id + '][aria-pressed=true]')
    await checkView(p)
    await p.selectOption('#clip', '7')
    await see('[data-mode="0"]')
    await see('#peak')
    await expectError(p, '390.6')
    await see('[data-mode="2"]')
    await expectError(p, '<0.01')
    await p.selectOption('#clip', '8')
    await see('#locate')
    await check(p)
  }
  await see('#leave')
  await p.waitForSelector('#opening')
  await p.goto(link)
  await p.reload()
  await checkView(p)
  await expectError(p, '36.2')
  await p.close()
  console.log(engine, 'two solo models, restored 120 Hz bookmark')
  const q = await get({ hasTouch: true, viewport: { width: 390, height: 844 } })
  await q.goto(url)
  await q.tap('#open')
  await checkView(q)
  await q.tap('[data-mode="2"]')
  await expectError(q, '<0.01')
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [360, 720],
    [412, 915],
    [667, 375],
    [844, 390],
    [880, 720],
    [1024, 680],
    [1280, 720],
  ]) {
    await q.setViewportSize({ width, height })
    await checkView(q)
    await check(q)
    if ([320, 667, 390].includes(width)) await capture(q, 'compact-' + width)
  }
  await q.close()
  const r = await get()
  let hold
  const locked = new Promise((resolve) => {
    hold = resolve
  })
  await r.route('**/exchange.glb', async (route) => {
    await locked
    await route.abort()
  })
  await r.goto(url)
  await Promise.all([r.waitForRequest('**/exchange.glb'), click(r, '#open')])
  await click(r, '#cancel')
  hold()
  await r.waitForSelector('#opening')
  await r.unroute('**/exchange.glb')
  await r.route('**/exchange.glb', (route) => route.fulfill({ status: 503, body: 'Unavailable' }))
  await click(r, '#open')
  await r.waitForFunction(() => document.querySelector('#cancel').textContent === 'Back')
  await click(r, '#cancel')
  await r.waitForSelector('#opening')
  await r.unroute('**/exchange.glb')
  await click(r, '#open')
  await checkView(r)
  await expectError(r, '355.4')
  await r.close()
  assert.deepEqual(problems, [])
  console.log(engine, 'tap controls, nine sizes, download cancellation, failure and retry')
} finally {
  await browser.close()
}
