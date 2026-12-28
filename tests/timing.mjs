/** Real browser controls, URL round trips, layouts, image and clipboard fallback. */
import assert from 'node:assert/strict'
import { engine, openBrowser } from './engines.mjs'
import { sweep } from '../docs/timing/model.js'

const root = new URL('timing/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const browser = await openBrowser({ channel: 'chromium' })
const widths = [
  1920, 1578, 1365, 1171, 1170, 1025, 931, 930, 801, 720, 681, 680, 563, 480, 436, 412, 390, 365, 361,
  340, 320,
]
const errors = []
const page = await browser.newPage({
  viewport: { width: 1344, height: 815 },
  locale: 'ko-KR',
  reducedMotion: 'reduce',
})
page.on('pageerror', (e) => errors.push(e.message))
page.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
})
page.setDefaultTimeout(13000)
await page.addInitScript(() => {
  let copy = ''
  Object.defineProperty(navigator, 'clipboard', {
    value: {
      writeText: async (s) => {
        if (location.hash === '#denied') throw Error('No clipboard')
        copy = s
      },
      readText: async () => copy,
    },
  })
})
const q = (id) => page.locator('#' + id)
const open = async (params = '') => {
  await page.goto(root.href + params, { waitUntil: 'load' })
  await page.evaluate(async () => document.fonts.ready)
  await page.waitForFunction(() => document.getElementById('totals').children.length === 3)
}
const read = async (id) => q(id).textContent()
const click = (caseName) => page.locator('[data-pick="' + caseName + '"]').click()
const displayed = async () => page.locator('figcaption strong').allTextContents()
const totals = async () =>
  page.locator('td').evaluateAll((cells) => cells.map((cell) => parseInt(cell.textContent)))
async function check(a, b) {
  const left = sweep(a),
    right = sweep(b)
  assert.deepEqual(
    await totals(),
    ['seen', 'sent', 'received'].flatMap((key) => [left[key], right[key]]),
  )
}
function layout() {
  const w = document.documentElement.clientWidth,
    fails = []
  if (document.body.scrollWidth > w + 1) fails.push(['page', w, document.body.scrollWidth])
  for (const el of document.querySelectorAll(
    'nav,button,h1,h2,figure,figcaption,dd,dl,tr,td,th,p,select,fieldset,.key,.transport,.switch,.result,.pair,.matrix,.details',
  )) {
    const r = el.getBoundingClientRect()
    if (r.width > 0 && (r.left < -0.51 || r.right > w + 1 || el.scrollWidth > el.clientWidth + 2))
      fails.push([
        el.tagName,
        el.className,
        el.id,
        el.clientWidth,
        el.scrollWidth,
        el.textContent.trim().slice(0, 23),
      ])
  }
  return fails
}
try {
  await open()
  assert.deepEqual(await displayed(), ['Off', 'On'])
  assert.deepEqual(await totals(), [0, 128, 0, 128, 0, 128])
  assert.deepEqual(
    await page.locator('.picture img').evaluateAll((imgs) => imgs.map((img) => img.naturalWidth)),
    [1536, 1536, 1536, 1536],
  )
  assert.match(await read('finding'), /misses every/)
  await q('back').click()
  assert.equal(await q('progress').inputValue(), '16667')
  await q('next').click()
  assert.equal(await q('progress').inputValue(), '25000')
  // The state has expired but the old picture persists until another arrives.
  assert.deepEqual(await displayed(), ['Off', 'On'])
  await q('next').click()
  assert.equal(await q('progress').inputValue(), '33334')
  assert.deepEqual(await displayed(), ['Off', 'Off'])
  await click('delivery')
  assert.deepEqual(await totals(), [128, 128, 128, 128, 0, 77])
  assert.deepEqual(await page.locator('[data-result]').allTextContents(), ['Late', 'In time'])
  await click('tie')
  assert.deepEqual(await totals(), [128, 128, 128, 128, 65, 128])
  assert.match(await read('finding'), /99\.999/)
  assert.match(await read('valuesA'), /154.425/)
  assert.match(await read('valuesB'), /121.094/)
  for (let width of widths) {
    await page.setViewportSize({ width, height: 810 })
    await page.evaluate(
      () =>
        new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
    )
    assert.deepEqual(await page.evaluate(layout), [], engine + ' width ' + width)
  }
  await q('mode').selectOption('onset')
  await page.locator('#rate label').last().click()
  await page.locator('#life label').first().click()
  await page.locator('#delay label').last().click()
  await q('phase').press('End')
  assert.equal(await q('phase').inputValue(), '127')
  const params = { rate: 144, life: 25000, phase: 127, delay: 140000 }
  await check({ ...params, gap: 0 }, { ...params, gap: 225000 })
  await q('progress').press('End')
  assert.equal(await q('progress').inputValue(), '360000')
  assert.equal(await q('next').isDisabled(), true)
  await q('progress').press('ArrowLeft')
  assert.equal(await q('progress').inputValue(), '359000')
  await q('share').click()
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), page.url())
  const link = page.url()
  await page.reload({ waitUntil: 'load' })
  assert.equal(await q('phase').inputValue(), '127')
  assert.equal(await q('progress').inputValue(), '359000')
  assert.equal(page.url(), link)
  await q('run').click()
  await page.waitForFunction(() => document.getElementById('progress').value === '360000')
  await q('run').click()
  await page.waitForFunction(() => +document.getElementById('progress').value < 310000)
  await q('run').click()
  assert.equal(await q('run').getAttribute('aria-label'), 'Play in slow motion')
  await open('?case=tie&rate=13&life=oops&phase=-1&mode=oops&at=999999#denied')
  assert.deepEqual(await totals(), [128, 128, 128, 128, 65, 128])
  await q('share').click()
  assert.equal(await q('manual').inputValue(), page.url())
  await page.route('**/media/timing/lit.webp', (route) => route.abort())
  await open('?case=flash')
  assert.equal(await page.locator('figure.unavailable').count(), 2)
  assert.deepEqual(await displayed(), ['Off', 'On'])
  assert.deepEqual(errors, [])
  console.log(engine, widths.length, 'timing layouts, three schedules, controls, both fallbacks')
} finally {
  await browser.close()
}
