/** Test the visible outcomes against a small table of known requests. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { openBrowser, engine } from './engines.mjs'
const root = new URL('pick/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const records = JSON.parse(
  await readFile(new URL('../studies/choice/transfer.json', import.meta.url)),
).records
const b = await openBrowser()
const errors = []
const page = async (url = root, options = {}) => {
  const p = await b.newPage({
    viewport: { width: 1360, height: 844 },
    reducedMotion: 'reduce',
    ...options,
  })
  p.setDefaultTimeout(16000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  await p.goto(url.href)
  await p.waitForSelector('[data-ready=yes]')
  return p
}
try {
  const p = await page()
  const q = (x) => p.locator(x)
  const tap = async (s) => q(s).click()
  // Characters are results for first, direct, centre and clear lead. Final letter reverses first.
  const table = {
    pins: ['JKKKK', 'F-FFF', 'O-OOO', 'J-K-K'],
    slots: ['HIIIO', 'C-CCD', 'I-OOO', 'D-D-J'],
    tilt: ['MRRRR', 'R-RRS', 'M-MRR', 'M-MRR'],
  }
  const encode = async () =>
    q('[data-rule] span').evaluateAll((els) =>
      els.map((el) => (el.textContent === 'None' ? '-' : el.textContent)).join(''),
    )
  for (const [key, tests] of Object.entries(table)) {
    await tap(`[data-scene="${key}"]`)
    for (const test of tests) {
      assert.equal(await encode(), test.slice(0, 4))
      const before = await q('#point').textContent()
      await tap('#flip')
      assert.equal(await encode(), test[4] + test.slice(1, 4))
      assert.equal(await q('#point').textContent(), before)
      await tap('#more')
    }
  }
  await tap('#prev')
  await tap('#zoom')
  await tap('[data-rule="centre-16"]')
  const u = p.url()
  await p.reload()
  await p.waitForSelector('[data-ready=yes]')
  assert.equal(p.url(), u)
  assert.equal(await encode(), 'M-MR')
  assert.equal(await q('[data-rule][aria-pressed="true"]').getAttribute('data-rule'), 'centre-16')
  assert.equal(await q('#zoom').getAttribute('aria-pressed'), 'true')
  assert.equal(await q('#story').textContent(), 'You aimed for M.')
  await tap('#more')
  await tap('[data-scene=pins]')
  const surface = q('#screen')
  const clickAt = async (x, y, target = surface) =>
    target.evaluate(
      (el, pt) => {
        const b = el.getBoundingClientRect()
        return [b.left + (b.width * pt.x) / 360, b.top + (b.height * pt.y) / 270]
      },
      { x, y },
    )
  await surface.scrollIntoViewIfNeeded()
  await p.mouse.click(...(await clickAt(36, 43)))
  assert.equal(await encode(), 'AAAA')
  const jump = await q('#point').textContent()
  await surface.focus()
  await p.keyboard.press('Shift+ArrowRight')
  const xy = async () => (await q('#point').textContent()).split(',').map(Number)
  const first = await xy()
  assert.ok(Math.abs(first[0] - 46) < 0.9)
  await p.reload()
  await p.waitForSelector('[data-ready=yes]')
  assert.deepEqual(await xy(), first)
  await surface.scrollIntoViewIfNeeded()
  await p.mouse.move(...(await clickAt(298, 140)))
  await p.mouse.down()
  await p.mouse.move(...(await clickAt(159, 26)))
  await p.mouse.up()
  assert.equal((await encode())[1], 'D')
  const held = await q('#point').textContent()
  for (const cancel of ['outside', 'blur', 'escape']) {
    await p.mouse.move(...(await clickAt(191, 191)))
    await p.mouse.down()
    await p.mouse.move(...(await clickAt(195, 229)))
    if (cancel === 'outside') await p.mouse.move(...(await clickAt(-6, 210)))
    if (cancel === 'blur') await p.evaluate(() => window.dispatchEvent(new Event('blur')))
    if (cancel === 'escape') {
      await surface.focus()
      await p.keyboard.press('Escape')
    }
    await p.mouse.up()
    assert.equal(await q('#point').textContent(), held, cancel)
  }
  await p.mouse.click(...(await clickAt(300, 25)))
  assert.equal(await encode(), '----')
  await surface.focus()
  await p.keyboard.press('Escape')
  assert.equal(await encode(), 'JKKK')
  assert.notEqual(await q('#point').textContent(), jump)
  await tap('#radius')
  assert.equal(await q('#radius').getAttribute('aria-pressed'), 'false')
  const score = async () => q('#bars .barname b').allTextContents()
  assert.deepEqual(await score(), ['64.66', '71.49', '59.50'])
  await tap('[data-rate="1,2"]')
  assert.deepEqual(await score(), ['40.59', '19.14', '27.51'])
  await tap('[data-rate="4,20"]')
  assert.deepEqual(await score(), ['64.66', '141.69', '103.38'])
  await tap('#cost summary')
  const names = ['direct', 'centre-16', 'lead8-16']
  // Verify both the plotted and table values of single, family and combined layouts.
  const cases = await q('#sample option').evaluateAll((els) => els.map((o) => o.value))
  assert.equal(cases.length, 13)
  let n = 0
  for (const v of cases) {
    const reports = Object.entries(records).filter(([k]) => v === 'all' || k.startsWith(v))
    await q('#sample').selectOption(v)
    const selected = names.map((name) =>
      Object.fromEntries(
        ['right', 'wrong', 'miss', 'trigger', 'blank'].map((k) => [
          k,
          reports.reduce((acc, [, current]) => acc + current.counts[name][k], 0),
        ]),
      ),
    )
    assert.deepEqual(
      await q('#stats td').evaluateAll((els) => els.map((el) => +el.textContent.replaceAll(',', ''))),
      selected.flatMap(({ right, wrong, miss, trigger }) => [right, wrong, miss, trigger]),
    )
    for (const [w, f] of [
      [1, 0],
      [1, 2],
      [4, 2],
      [4, 20],
      [6, 4.5],
      [16, 30],
    ]) {
      await p.evaluate(
        ([w, f]) => {
          for (const [id, n] of [
            ['wrong', w],
            ['blank', f],
          ]) {
            const el = document.getElementById(id)
            el.value = n
            el.dispatchEvent(new Event('input'))
          }
        },
        [w, f],
      )
      const expected = selected.map(({ right, wrong, miss, trigger, blank }) =>
        ((100 * (w * wrong + miss)) / (right + wrong + miss) + (w * f * trigger) / blank).toFixed(2),
      )
      assert.deepEqual(await score(), expected)
      const winners = expected.filter((t) => +t === Math.min(...expected))
      assert.deepEqual(await q('#bars .wins b').allTextContents(), winners)
      n += expected.length
    }
  }
  const faults = [
    ['Blocked', 'Item 9', [31, 49, 52], [246, 80, 40]],
    ['Blocked', 'Item 2', [31, 49, 52], [84, 153, 152]],
    ['Gap', 'Item 9', [229, 216, 183], [229, 216, 183]],
  ]
  for (const [i, [label, err, actual, expected]] of faults.entries()) {
    await tap('[data-fault="' + i + '"]')
    assert.equal(await q('#ref').textContent(), label)
    assert.equal(await q('#err').textContent(), err)
    assert((await q('#compare').textContent()).includes(err))
    const pixel = async (k) =>
      q(k).evaluate((c) => Array.from(c.getContext('2d').getImageData(788, 280, 1, 1).data).slice(0, 3))
    assert.deepEqual(await pixel('#live'), actual)
    assert.deepEqual(await pixel('#fault'), expected)
  }
  await tap('#probe summary')
  for (const width of [280, 320, 360, 393, 489, 744, 791, 812, 986, 1024, 1380]) {
    await p.setViewportSize({ width, height: 770 })
    const info = await p.evaluate(() => ({
      overflow: document.body.scrollWidth > innerWidth + 1,
      clipped: Array.from(document.querySelectorAll('button,label,.barname,.turn,.toolbar'))
        .filter((e) => e.scrollWidth > e.clientWidth + 1)
        .map((e) => e.textContent.trim().slice(0, 20)),
    }))
    assert.deepEqual(info, { overflow: false, clipped: [] }, width + ' px ' + JSON.stringify(info))
  }
  const touch = await page(new URL('?scene=slots&case=4', root), {
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    deviceScaleFactor: 2,
  })
  const finger = touch.locator('#screen')
  await finger.scrollIntoViewIfNeeded()
  await touch.touchscreen.tap(...(await clickAt(45, 55, finger)))
  assert.equal(await touch.locator('[data-rule="direct"] span').textContent(), 'A')
  await touch.locator('button[data-scene=tilt]').tap()
  await touch.locator('#prev').tap()
  assert.equal(await touch.locator('#story').textContent(), 'You meant to cancel.')
  await touch.locator('[data-rule="direct"]').tap()
  assert.equal(await touch.locator('[data-rule="direct"]').getAttribute('data-result'), 'right')
  assert.deepEqual(errors, [])
  console.log(
    engine +
      ' picker passed, 12 examples, reversal, interruption, touch, saved link and ' +
      n +
      ' costs',
  )
} finally {
  await b.close()
}
