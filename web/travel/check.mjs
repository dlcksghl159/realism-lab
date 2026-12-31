// Run from the repository with the locked Playwright dependency.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { chromium, firefox, webkit } from 'playwright'

const [target = 'chrome', path] = process.argv.slice(2)
const live = path === '--live'
const sourceURL = new URL('./travel.html', import.meta.url)
const file = live
  ? new URL('travel/', process.env.LAB_URL || 'http://127.0.0.1:4196/')
  : path
    ? pathToFileURL(path)
    : sourceURL
const source = await readFile(live ? sourceURL : file)
const clean = (bytes) => bytes.toString('utf8').replaceAll('\r\n', '\n')
assert.equal(clean(source), clean(await readFile(sourceURL)))
assert(source.byteLength < 150000)
const engine = { chrome: chromium, chromium, firefox, webkit }[target]
assert(engine, 'Choose chrome, chromium, firefox or webkit')
const browser = await engine.launch(target === 'chrome' ? { channel: 'chrome' } : {})
const requests = []
const errors = []
const locales = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'fr', 'de', 'es', 'pt-BR']

async function open(width, height, hasTouch = false) {
  // WebKit's emulated offline flag blocks file: navigation on Windows.
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch,
    offline: !live && engine !== webkit,
  })
  const allowed = (url) => live && url.split('#')[0] === file.href
  await page.route(/^https?:/i, (route) =>
    allowed(route.request().url()) ? route.continue() : route.abort(),
  )
  page.setDefaultTimeout(4000)
  page.on('request', (request) => {
    if (!/^(file|data):/.test(request.url()) && !allowed(request.url())) requests.push(request.url())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  const res = await page.goto(file.href)
  if (live) {
    assert.equal(res.status(), 200)
    assert.equal(clean(await res.body()), clean(source))
  }
  return page
}

async function table(page) {
  async function rows(name) {
    const path = new URL('../../studies/spool/paths/' + name + '.tsv', import.meta.url)
    const [header, ...content] = (await readFile(path, 'utf8'))
      .trim()
      .split(/\r?\n/)
      .map((row) => row.split('\t'))
    return content
      .map((fields) => Object.fromEntries(header.map((key, i) => [key, fields[i]])))
      .filter((row) => row.device === 'TOUCH' && row.block === '1')
  }
  const rates = (await rows('rates')).filter((row) => row.subset === 'all' && row.measure === 'peak')
  const expected = (await rows('onset')).map((row) => {
    const rate = rates.find((rate) => rate.limit === row.cut)
    assert.equal(rate.points, '10871')
    assert.equal(row.seen, '10464')
    return [row.cut, rate.misread_points, row.added_p50 + ' ms']
  })
  assert.equal(expected.length, 6)
  const actual = await page
    .locator('tbody tr')
    .evaluateAll((list) => list.map((row) => [...row.cells].map((c) => c.textContent)))
  assert.deepEqual(actual, expected)
}

// Compare independent expectations for both readings, all three guards and every
// slider position. Repeat after the pin has visibly changed color or position.
async function simulations(page) {
  const { failures, count } = await page.evaluate(() => {
    const $ = (id) => document.getElementById(id)
    const cases = [
      ['tap', 2, 2, '130 ms · at release'],
      ['tap', 9, 2, '70 ms'],
      ['nudge', 9, 9, '110 ms'],
      ['nudge', 9, 9, '170 ms · at release'],
      ['back', 9, 2, '70 ms'],
      ['back', 2, 2, '130 ms · at release'],
    ]
    const failures = []
    let count = 0
    for (const [i, [id, peak, end, time]] of cases.entries()) {
      if (i % 2 === 0) $(id).click()
      else $('example').click()
      for (const method of ['both', 'tap', 'drag']) {
        $('mode').value = method
        $('mode').dispatchEvent(new Event('change'))
        for (const rule of ['peak', 'end']) {
          document.querySelector('input[value=' + rule + ']').click()
          for (let r = 0; r <= 16; ++r) {
            $('limit').value = r
            $('limit').dispatchEvent(new Event('input'))
            const kind = (value) => (value > r ? 'Drag' : 'Tap')
            const chosen = kind(rule === 'peak' ? peak : end)
            const ok = method === 'both' || chosen.toLowerCase() === method
            const pin = $('moth').getBoundingClientRect()
            const dx = Math.round(pin.left + pin.width / 2 - $('work').getBoundingClientRect().left)
            const first = r >= peak ? 'Never' : i === 2 && r < 4 ? '50 ms' : time
            const checks = {
              peak:
                $('peakAction').textContent === kind(peak) && $('peakPx').textContent === peak + ' px',
              end: $('endAction').textContent === kind(end) && $('endPx').textContent === end + ' px',
              time: $('when').textContent === first,
              action: $('outcome').textContent.startsWith(chosen + (ok ? ' ·' : ' disabled')),
              color: $('moth').classList.contains('cool') === (ok && chosen === 'Tap'),
              moved: dx === (ok && chosen === 'Drag' ? end : 0),
              preset:
                $('source').textContent.startsWith('Simulation') &&
                $(id).getAttribute('aria-pressed') === 'true',
            }
            for (const [test, pass] of Object.entries(checks))
              if (!pass) failures.push([i, method, rule, r, test])
            ++count
          }
        }
      }
    }
    return { failures, count }
  })
  assert.equal(count, 612)
  assert.deepEqual(failures.slice(0, 10), [])
  console.log(count, 'simulations and six archive rows matched')
}

async function center(page) {
  await page.locator('#moth').scrollIntoViewIfNeeded()
  const b = await page.locator('#moth').boundingBox()
  return [Math.round(b.x + b.width / 2), Math.round(b.y + b.height / 2)]
}

const label = (page, id) => page.locator('#' + id).textContent()
const isCool = (page) => page.locator('#moth').evaluate((el) => el.classList.contains('cool'))
async function presses(page, key, count) {
  for (let i = 0; i < count; ++i) await page.keyboard.press(key)
}

async function input(page) {
  await page.reload()
  const pin = page.locator('#moth')
  const mouse = page.mouse
  const keys = page.keyboard
  const start = async () => {
    const [x, y] = await center(page)
    await mouse.move(x, y)
    await mouse.down()
    return [x, y]
  }
  const check = async (peak, end, action) => {
    assert.equal(await label(page, 'peakPx'), peak + ' px')
    assert.equal(await label(page, 'endPx'), end + ' px')
    assert((await label(page, 'outcome')).startsWith(action), await label(page, 'outcome'))
    assert.equal(await pin.getAttribute('aria-pressed'), 'false')
  }
  const fresh = async () => {
    await page.locator('#reset').click()
    assert.equal(await label(page, 'outcome'), 'Ready')
    assert.equal(await isCool(page), false)
  }
  await fresh()
  const baseline = await center(page)
  let [x, y] = await start()
  assert.equal(await label(page, 'outcome'), 'Pressed')
  assert.equal(await pin.getAttribute('aria-pressed'), 'true')
  assert.equal(await label(page, 'source'), 'Your gesture')
  await mouse.move(x + 6, y)
  assert.deepEqual(await center(page), baseline)
  await mouse.move(x + 9, y)
  assert.equal(await label(page, 'outcome'), 'Dragging')
  assert.deepEqual(await center(page), [x + 9, y])
  await mouse.move(x + 2, y)
  assert.equal(await label(page, 'outcome'), 'Dragging')
  await mouse.up()
  await check(9, 2, 'Drag')
  assert.deepEqual(await center(page), [x + 2, y])
  const stamp = await label(page, 'when')
  assert.match(stamp, /^\d+ ms$/)
  await page.getByLabel('Release only').check()
  await check(9, 2, 'Tap')
  assert.equal(await isCool(page), true)
  assert.deepEqual(await center(page), baseline)
  await page.getByLabel('Farthest point').check()
  assert.equal(await isCool(page), false)
  assert.equal(await label(page, 'when'), stamp)
  await page.locator('#limit').focus()
  await presses(page, 'ArrowRight', 3)
  await check(9, 2, 'Tap')
  assert.equal(await label(page, 'when'), 'Never')
  for (let i = 0; i < 3; ++i) await page.locator('#less').click()
  await check(9, 2, 'Drag')
  assert.equal(await label(page, 'when'), stamp)

  await fresh()
  await pin.click()
  await check(0, 0, 'Tap')
  assert.equal(await isCool(page), true)
  ;[x, y] = await start()
  await mouse.move(x + 12, y + 5)
  await mouse.move(x, y)
  await mouse.up()
  await check(13, 0, 'Drag')
  assert.equal(await isCool(page), true)
  ;[x, y] = await start()
  await mouse.move(2, 2)
  await mouse.up()
  assert.match(await label(page, 'outcome'), /Cancelled/)
  assert.equal(await isCool(page), true)
  await page.locator('#mat').click({ position: { x: 10, y: 10 } })
  assert.deepEqual(await center(page), baseline)
  await pin.click()
  assert.equal(await isCool(page), false)

  // One real pointer owns the gesture. A second pointer and its cancellation
  // cannot steal it. The coalesced peak and a final up-only crossing must count.
  const remember = () =>
    pin.evaluate((el) =>
      el.addEventListener(
        'pointerdown',
        (event) => {
          el.dataset.time = String(event.timeStamp)
          window.testDown = {
            pointerId: event.pointerId,
            clientX: event.clientX,
            clientY: event.clientY,
          }
        },
        { once: true },
      ),
    )
  await remember()
  await start()
  await pin.evaluate((el) => {
    const down = window.testDown
    for (const type of ['pointermove', 'pointerup', 'pointercancel', 'lostpointercapture']) {
      el.dispatchEvent(
        new PointerEvent(type, { ...down, pointerId: down.pointerId + 1, clientX: down.clientX + 99 }),
      )
    }
    const move = new PointerEvent('pointermove', down)
    Object.defineProperty(move, 'getCoalescedEvents', {
      value: () => [
        new PointerEvent('pointermove', {
          ...down,
          clientX: down.clientX + 8,
          clientY: down.clientY + 6,
        }),
      ],
    })
    el.dispatchEvent(move)
  })
  await mouse.up()
  await check(10, 0, 'Drag')
  await remember()
  await start()
  await pin.evaluate((el) => {
    const down = window.testDown
    el.dispatchEvent(new PointerEvent('pointerup', { ...down, clientX: down.clientX + 9 }))
  })
  await mouse.up()
  await check(9, 9, 'Drag')
  assert.match(await label(page, 'when'), /at release/)

  await fresh()
  await remember()
  await start()
  // More than one chart reduction. A later peak must not replace time 37.
  await pin.evaluate((el) => {
    const down = window.testDown
    const event = new PointerEvent('pointermove', down)
    const t = Number(el.dataset.time)
    const samples = Array.from({ length: 1200 }, (_, i) => ({
      clientX: down.clientX + (i === 37 ? 8 : i === 720 ? 15 : 1),
      clientY: down.clientY,
      timeStamp: t + i,
    }))
    Object.defineProperty(event, 'getCoalescedEvents', { value: () => samples })
    el.dispatchEvent(event)
  })
  await mouse.up()
  await check(15, 0, 'Drag')
  assert.equal(await label(page, 'when'), '37 ms')
  await page.locator('#limit').focus()
  await presses(page, 'ArrowRight', 2)
  assert.equal(await label(page, 'when'), '720 ms')
  await presses(page, 'ArrowLeft', 2)

  await fresh()
  await page.locator('#mode').selectOption('drag')
  await pin.click()
  await check(0, 0, 'Tap disabled')
  assert.equal(await isCool(page), false)
  await page.locator('#mode').selectOption('tap')
  assert.equal(await isCool(page), true)
  ;[x, y] = await start()
  await mouse.move(x - 10, y)
  await mouse.up()
  await check(10, 10, 'Drag disabled')
  assert.deepEqual(await center(page), baseline)
  assert.equal(await isCool(page), true)
  await page.locator('#mode').selectOption('both')
  await check(10, 10, 'Drag')
  assert.deepEqual(await center(page), [x - 10, y])

  for (const interrupt of ['pointercancel', 'lostcapture', 'blur', 'resize', 'Escape', 'mode']) {
    await fresh()
    await remember()
    ;[x, y] = await start()
    await mouse.move(x + 20, y)
    if (interrupt === 'pointercancel') {
      await pin.evaluate((el) => el.dispatchEvent(new PointerEvent('pointercancel', window.testDown)))
    } else if (interrupt === 'lostcapture') {
      await pin.evaluate((el) => el.releasePointerCapture(window.testDown.pointerId))
      await mouse.move(x + 21, y)
    } else if (interrupt === 'Escape') await keys.press('Escape')
    else if (interrupt === 'mode') await page.locator('#mode').selectOption('tap')
    else await page.evaluate((type) => window.dispatchEvent(new Event(type)), interrupt)
    await mouse.up()
    assert.match(await label(page, 'outcome'), /Cancelled/, interrupt)
    assert.equal(await label(page, 'peakPx'), '—')
    assert.deepEqual(await center(page), baseline)
    await pin.click()
    await check(0, 0, 'Tap')
  }
  await page.locator('#mode').selectOption('both')
  await fresh()
  await pin.focus()
  await keys.press('Space')
  assert.equal(await label(page, 'source'), 'Your keys')
  await presses(page, 'ArrowRight', 9)
  await presses(page, 'ArrowLeft', 7)
  await keys.press('Enter')
  await check(9, 2, 'Drag')
  await keys.press('Enter')
  await keys.press('ArrowLeft')
  await keys.press('Tab')
  assert.match(await label(page, 'outcome'), /Cancelled/)
  await pin.focus()
  await keys.press('Space')
  await keys.press('Space')
  await check(0, 0, 'Tap')
  assert.equal(await isCool(page), true)
  console.log('Pointer, keyboard, interleaving, crossing, cancellation and retry passed')
}

async function touch(page) {
  await page.setViewportSize({ width: 390, height: 840 })
  await page.locator('#reset').tap()
  const [x, y] = await center(page)
  await page.touchscreen.tap(x, y)
  assert.equal(await isCool(page), true)
  assert.equal(await label(page, 'source'), 'Your gesture')
  if (engine !== chromium) return
  const cdp = await page.context().newCDPSession(page)
  const send = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
  const primary = { x, y, id: 1 }
  const other = { x: x - 24, y, id: 2 }
  await send('touchStart', primary)
  await send('touchStart', primary, other)
  await send('touchMove', primary, { ...other, x: x - 35 })
  await send('touchEnd', { ...other, x: x - 35 })
  assert.equal(await label(page, 'outcome'), 'Pressed')
  await send('touchMove', { ...primary, x: x + 9 })
  await send('touchMove', { ...primary, x: x + 2 })
  await send('touchEnd')
  assert.equal(await label(page, 'peakPx'), '9 px')
  assert.equal(await label(page, 'endPx'), '2 px')
  assert.equal(await isCool(page), true)
  await send('touchStart', primary)
  await send('touchMove', { ...primary, x: x - 35 })
  await send('touchCancel')
  assert.match(await label(page, 'outcome'), /Cancelled/)
  await page.touchscreen.tap(x, y)
  assert.equal(await isCool(page), false)
  await cdp.detach()
  console.log('Emulated touch, second finger, small return, cancellation and retry passed')
}

async function languages(page) {
  await page.reload()
  await page.locator('summary').click()
  await page.locator('#lang').selectOption('ko')
  await page.waitForFunction(() => document.documentElement.lang === 'ko')
  assert.equal(new URL(page.url()).hash, '#ko')
  for (const code of locales) {
    await page.goto(file.href + '#' + code)
    await page.waitForFunction((id) => document.documentElement.lang === id, code)
    assert.equal(await page.locator('#lang').inputValue(), code)
    assert.equal(await label(page, 'endPx'), '2 px')
  }
  const issues = []
  for (const width of [280, 320, 390, 640, 859, 1024, 1440]) {
    await page.setViewportSize({ width, height: 810 })
    issues.push(
      ...(await page.evaluate((codes) => {
        const bad = []
        const doc = document.documentElement
        const table = document.querySelector('details')
        table.open = true
        for (const zoom of ['', '200%']) {
          doc.style.fontSize = zoom
          for (const code of codes) {
            location.hash = code
            window.dispatchEvent(new HashChangeEvent('hashchange'))
            const over = [
              ...document.querySelectorAll('body *:not(svg, svg *, script, .hidden)'),
            ].filter((el) => {
              const rect = el.getBoundingClientRect()
              return rect.left < -1 || rect.right > innerWidth + 1
            })
            const pin = document.getElementById('moth').getBoundingClientRect()
            const mat = document.getElementById('mat').getBoundingClientRect()
            const tip = document.getElementById('pinpoint').getBoundingClientRect()
            const dot = document.querySelector('#stitch circle').getBoundingClientRect()
            // The starting simulation leaves the pin 2 px to the right of its origin.
            const dx = dot.x + dot.width / 2 - tip.x - tip.width / 2
            if (
              doc.lang !== code ||
              Math.abs(dx - 7) > 0.1 ||
              doc.scrollWidth > innerWidth ||
              over.length ||
              pin.left < mat.left ||
              pin.right > mat.right ||
              pin.top < mat.top ||
              pin.bottom > mat.bottom ||
              document.body.innerText.includes('undefined')
            ) {
              bad.push([innerWidth, code, zoom, over.map((el) => el.id || el.tagName)])
            }
          }
        }
        doc.style.fontSize = ''
        return bad
      }, locales)),
    )
  }
  assert.deepEqual(issues.slice(0, 10), [])
  console.log(locales.length, 'languages at seven widths with normal and 200% text passed')
}

try {
  const page = await open(1280, 800)
  await table(page)
  await simulations(page)
  await input(page)
  await languages(page)
  await page.close()
  await touch(await open(390, 840, true))
  assert.deepEqual(errors, [])
  assert.deepEqual(requests, [])
  console.log(
    target,
    browser.version(),
    source.byteLength,
    live ? 'bytes, only page requests' : 'bytes, no network requests',
  )
} finally {
  await browser.close()
}
