/** Check the real mesh inspector including input, view links and a non-WebGL fallback. */
import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { readFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const url = new URL('mesh.html', base)
const table = JSON.parse(await readFile(new URL('../docs/media/mesh/table.json', import.meta.url)))
const out = fileURLToPath(new URL('../.local/qa/mesh/', import.meta.url))
await mkdir(out, { recursive: true })
const software = process.argv.includes('--software')
const browser = await chromium.launch({
  channel: 'chromium',
  args: software
    ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    : ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
})
const errors = []
function observe(p) {
  p.setDefaultTimeout(35000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
}
async function ready(p, key, mode) {
  await p.locator('#scene[data-ready="' + key + '-' + mode + '-1"]').waitFor()
}
async function fit(p, w) {
  const bad = await p.evaluate(() => {
    const problems = []
    const check = [
      '.wordmark',
      '#views',
      '#board',
      '#part',
      '.measure',
      '#story',
      '#report',
      '.barRow',
      'select',
      '.caption',
      '.links',
      '.downloads',
      '.lightTitle',
      '.line',
      '.utilities',
      'h1',
      'h2',
    ]
    if (document.documentElement.scrollWidth > innerWidth + 1) problems.push('whole page')
    for (const el of document.querySelectorAll(check.join(','))) {
      const r = el.getBoundingClientRect()
      if (!r.width) continue
      if (
        r.left < -0.6 ||
        r.right > innerWidth + 0.6 ||
        (el.tagName !== 'SELECT' && el.scrollWidth > el.clientWidth + 3)
      )
        problems.push([el.className, el.id, r.left, r.right, el.scrollWidth, el.clientWidth])
    }
    return problems
  })
  assert.deepEqual(bad, [], 'Layout ' + w + ' ' + JSON.stringify(bad))
}
async function selectPart(p, id, left, right) {
  assert.equal(Number(await p.inputValue('#part')), id)
  const info = id ? table.groups[id - 1].counts : table.total
  for (const [panel, policy] of [
    ['before', left],
    ['after', right],
  ]) {
    const value = (await p.innerText('#' + panel)).replaceAll(',', '')
    assert.equal(+value, info[policy])
  }
}
try {
  const context = await browser.newContext({
    viewport: { width: 1490, height: 965 },
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  const p = await context.newPage()
  observe(p)
  await p.goto(url.href)
  await ready(p, 'counter', 1)
  assert.equal(await p.locator('#pose option').count(), 84)
  assert.equal(await p.locator('#part option').count(), 722)
  assert.equal(await p.locator('.barRow').count(), 8)
  await selectPart(p, 0, 'uniform', 'count')
  const rect = await p.locator('#wipe').boundingBox()
  const at = (x, y) => [rect.x + x * rect.width, rect.y + y * rect.height]
  await p.mouse.click(...at(0.54, 0.42))
  await selectPart(p, 272, 'uniform', 'count')
  await p.mouse.click(...at(0.54, 0.42))
  await selectPart(p, 0, 'uniform', 'count')
  const slider = p.locator('#slice')
  await slider.press('End')
  assert.equal(await slider.getAttribute('aria-valuenow'), '100')
  await slider.press('Home')
  await slider.press('Shift+ArrowRight')
  assert.equal(await slider.getAttribute('aria-valuenow'), '10')
  await p.mouse.move(...at(0.1, 0.5))
  await p.mouse.down()
  await p.mouse.move(...at(0.63, 0.6), { steps: 4 })
  await p.mouse.up()
  assert.equal(await slider.getAttribute('aria-valuenow'), '63')
  await p.mouse.move(...at(0.2, 0.48))
  await p.mouse.down()
  await p.mouse.move(...at(0.29, 0.53), { steps: 3 })
  await p.mouse.up()
  assert.match(await p.innerText('#hint'), /Free view/)
  await p.locator('#scene').press('r')
  assert.doesNotMatch(await p.innerText('#hint'), /Free view/)
  await p.click('[data-mode="2"]')
  await ready(p, 'counter', 2)
  assert(await p.isVisible('#key'))
  for (const pair of [
    'source-uniform',
    'source-guarded',
    'source-count',
    'guarded-count',
    'uniform-count',
  ]) {
    await p.selectOption('#pair', pair)
    await p.waitForFunction(() => !document.getElementById('wipe').hasAttribute('data-loading'))
    await p.selectOption('#part', '208')
    await selectPart(p, 208, ...pair.split('-'))
    await p.click('#clear')
  }
  await p.click('.barRow[data-worst="breakfast-1"]')
  await ready(p, 'breakfast-1', 2)
  assert.equal(await p.inputValue('#pose'), 'breakfast-1')
  await p.selectOption('#pose', 'orbit-75-618')
  await p.click('[data-mode="0"]')
  await ready(p, 'orbit-75-618', 0)
  await p.selectOption('#part', '208')
  await p.locator('#scene').press('ArrowLeft')
  await p.locator('#scene').press('=')
  await p.click('#share')
  await p.waitForFunction(() => document.querySelector('#share span').textContent === 'Copied')
  const link = new URL(await p.evaluate(() => navigator.clipboard.readText()))
  assert.equal(link.pathname, url.pathname)
  assert.equal(link.searchParams.get('id'), '208')
  assert.equal(link.searchParams.get('pose'), 'orbit-75-618')
  assert.ok(+link.searchParams.get('zoom') > 1)
  await p.goto(link.href)
  await ready(p, 'orbit-75-618', 0)
  await selectPart(p, 208, 'uniform', 'count')
  assert.match(await p.innerText('#hint'), /Free view/)
  await p.click('#open')
  assert(await p.locator('#board.expanded').isVisible())
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#board.expanded').count(), 0)
  await p.selectOption('#pose', 'breakfast')
  await p.click('[data-mode="1"]')
  const sizes = [
    320, 360, 375, 390, 412, 478, 585, 620, 690, 720, 768, 905, 930, 931, 1024, 1160, 1280, 1440, 1890,
    2380,
  ]
  for (const width of sizes) {
    await p.setViewportSize({ width, height: width < 600 ? 850 : 938 })
    await p.evaluate(() => document.fonts.ready)
    await fit(p, width)
  }
  await p.screenshot({ path: out + 'desktop.jpg', quality: 90 })
  await context.close()
  const touch = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  })
  observe(touch)
  await touch.goto(url.href + '?mode=0')
  await ready(touch, 'counter', 0)
  const box = await touch.locator('#wipe').boundingBox()
  const coords = (x, y) => [box.x + box.width * x, box.y + box.height * y]
  await touch.touchscreen.tap(...coords(0.72, 0.56))
  assert(+(await touch.inputValue('#part')) > 0)
  await touch.tap('#reset')
  const cdp = await touch.context().newCDPSession(touch)
  function fingers(type, ...points) {
    return cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: points.map(([x, y], id) => ({ x, y, id: id + 1 })),
    })
  }
  await fingers('touchStart', coords(0.23, 0.4), coords(0.7, 0.4))
  await fingers('touchMove', coords(0.13, 0.4), coords(0.81, 0.4))
  await fingers('touchCancel')
  assert.match(await touch.innerText('#hint'), /Free view/)
  await touch.tap('#reset')
  await fingers('touchStart', coords(0.48, 0.54))
  await fingers('touchMove', coords(0.77, 0.48))
  await fingers('touchEnd')
  assert.ok(+(await touch.getAttribute('#slice', 'aria-valuenow')) >= 75)
  await touch.tap('[data-mode="2"]')
  await ready(touch, 'counter', 2)
  await touch.screenshot({ path: out + 'phone.jpg', quality: 90 })
  await touch.close()
  const still = await browser.newPage({ viewport: { width: 375, height: 812 } })
  observe(still)
  await still.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await still.goto(url.href)
  await still.locator('body.fallback').waitFor()
  await still.click('[data-still="pressure"]')
  await still.waitForFunction(() =>
    [...document.querySelectorAll('#wipe img')].every(
      (x) => x.complete && x.naturalWidth === 768 && x.src.includes('pressure'),
    ),
  )
  await fit(still, 375)
  await still.locator('#slice').press('End')
  assert.equal(await still.getAttribute('#slice', 'aria-valuenow'), '100')
  assert.deepEqual(errors, [])
  console.log(
    'Verified 84 cameras, 721 drawable groups, five pairings, picking, shared orbit, touch, saved maps and',
    sizes.length,
    'layouts',
  )
} finally {
  await browser.close()
}
