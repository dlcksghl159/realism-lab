/** Geometry only. Click tests live in house.mjs, and legibility needs a person. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
import { paths, days } from '../web/tea/orders.mjs'
const sizes = [
  [320, 568],
  [360, 640],
  [375, 667],
  [390, 720],
  [390, 844],
  [412, 915],
  [430, 932],
  [568, 800],
  [601, 360],
  [667, 375],
  [740, 360],
  [768, 1024],
  [780, 780],
  [781, 840],
  [800, 600],
  [820, 1180],
  [844, 390],
  [870, 601],
  [896, 414],
  [912, 1368],
  [960, 540],
  [1024, 768],
  [1050, 1060],
  [1120, 601],
  [1280, 720],
  [1366, 768],
  [1536, 864],
  [1920, 1080],
  [2560, 1080],
  [3440, 1440],
]
const root = new URL('tea/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const browser = await openBrowser({ args: ['--mute-audio'] })
let count = 0
const failures = []
async function sweep(daysToTest) {
  const read = () => JSON.parse(render_game_to_text())
  const tap = (q) => document.querySelector(q).click()
  const act = (k) => tap('[data-action="' + k + '"]:not([hidden])')
  const box = (q) => document.querySelector(q).getBoundingClientRect()
  const issues = []
  let measurements = 0
  const check = (note) => {
    const { phase, queue, guest, reading } = read()
    const tag = [innerWidth, innerHeight, note, phase, guest]
    const issue = (condition) => issues.push([...tag, condition])
    const order = box('#order'),
      call = box('#caller'),
      button = box('#primary')
    const plan = box('#queue'),
      head = box('#book'),
      foot = box('#instruction')
    if (reading) {
      if (document.documentElement.scrollWidth > innerWidth + 1) issue('wide')
      if (head.top + 1 < call.bottom || plan.top < head.bottom - 1 || button.top + 1 < plan.bottom)
        issue('section overlap')
      if (
        button.bottom > order.bottom + 1 ||
        button.height < 42 ||
        button.left < 0 ||
        button.right > innerWidth + 1
      )
        issue('action')
      const rows = [...document.querySelectorAll('#queue li')]
      if (phase === 'order' && queue.length > guest && rows.length !== queue.length - guest)
        issue('missing order')
      let end = plan.top
      for (const item of rows) {
        const r = item.getBoundingClientRect()
        if (r.top < end - 1 || r.bottom > plan.bottom + 1 || r.height < 22 || r.right > order.right)
          issue('row')
        const words = item.querySelector('.orderText')
        if (words) {
          const name = item.querySelector('b').getBoundingClientRect()
          const text = words.getBoundingClientRect()
          if (
            name.width < 1 ||
            text.top < name.bottom - 0.5 ||
            text.bottom > r.bottom + 1 ||
            text.right > r.right + 1 ||
            words.scrollWidth > words.clientWidth + 2
          )
            issue('readability')
        }
        end = r.bottom
      }
      measurements++
      return
    }
    if (
      document.documentElement.scrollWidth > innerWidth ||
      document.documentElement.scrollHeight > innerHeight
    )
      issue('overflow')
    if (order.bottom > innerHeight || order.right > innerWidth + 1 || order.left < 0)
      issue('order out of frame')
    if (button.width < 90 || button.height < 42 || button.bottom > order.bottom - 3) issue('action')
    if (
      box('nav').right > innerWidth ||
      box('h1').right > box('nav').left + 0.5 ||
      box('nav').bottom > order.top + 0.5
    )
      issue('navigation')
    if (box('#back').bottom > order.bottom + 1 || box('#hint').right > order.right) issue('recovery')
    const row = box('#row')
    if (row.bottom > order.top && row.right > order.left) issue('tray')
    const threshold = foot.height ? foot.top : button.top
    if (call.bottom > head.top + 2) issue('book')
    const a = [...document.querySelectorAll('#queue li')]
    if (phase === 'order' && queue.length > guest && a.length !== queue.length - guest)
      issue('missing order')
    let prev = null
    for (const el of a) {
      const b = el.getBoundingClientRect()
      if (!b.height || !b.width) issue('invisible')
      if (b.left < order.left + 5 || b.right > order.right - 5) issue('order width')
      const row = el.querySelector('.orderText') || el
      const r = row.getBoundingClientRect()
      if (
        prev &&
        Math.min(r.right, prev.right) - Math.max(r.left, prev.left) > 0.5 &&
        Math.min(r.bottom, prev.bottom) - Math.max(r.top, prev.top) > 0.5
      )
        issue('overlap')
      prev = r
      if (
        r.top < plan.top - 1 ||
        r.bottom > threshold + 1 ||
        row.scrollHeight > row.clientHeight + 2 ||
        row.scrollWidth > row.clientWidth + 2
      ) {
        issue(
          'text ' +
            [
              r.top - plan.top,
              threshold - r.bottom,
              row.scrollHeight - row.clientHeight,
              row.scrollWidth - row.clientWidth,
            ]
              .map(Math.round)
              .join('/'),
        )
      }
    }
    measurements++
  }
  for (const [index, picks] of daysToTest) {
    tap('#menu')
    act('days')
    act('day-' + index)
    if (read().panel === 'replace') act('confirm')
    for (let k = 0; k < picks.length; k++) {
      if (read().phase !== 'order') throw Error(JSON.stringify(read()))
      for (let candidate = 0; candidate < 3; candidate++) {
        tap('[data-pick="' + candidate + '"]')
        check('day-' + index)
      }
      if (k === 0 && index < 3) {
        tap('[data-pick="' + (1 - picks[0]) + '"]')
        tap('#primary')
        check('day-' + index)
        tap('#back')
      }
      tap('[data-pick="' + picks[k] + '"]')
      tap('#primary')
      check('day-' + index)
      if (k < picks.length - 1) tap('#primary')
    }
    if (read().phase !== 'won') throw Error(JSON.stringify(read()))
  }
  return { measurements, issues }
}
try {
  const page = await browser.newPage({ hasTouch: true })
  await page.goto(new URL('?day=1&still', root).href)
  await page.waitForFunction(() => window.render_game_to_text)
  await page.evaluate(() => document.fonts.ready)
  const deals = days.map((d, i) => [i + 1, paths(d)[0]])
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    assert.equal(await page.evaluate(() => JSON.parse(render_game_to_text()).reading), false)
    const r = await page.evaluate(sweep, deals)
    count += r.measurements
    failures.push(...r.issues)
  }
  const extended = [
    [320, 255],
    [320, 568],
    [390, 844],
    [667, 375],
    [820, 1180],
    [1024, 768],
    [1366, 768],
  ]
  for (const content of [
    'body *{letter-spacing:.12em!important;word-spacing:.16em!important;line-height:1.5!important} p{margin-bottom:2em!important}',
    ':root{font-size:200%!important}',
  ]) {
    await page.setViewportSize({ width: 1366, height: 768 })
    const css = await page.addStyleTag({ content })
    await page.waitForFunction(() => JSON.parse(render_game_to_text()).reading)
    for (const [width, height] of extended) {
      await page.setViewportSize({ width, height })
      const r = await page.evaluate(sweep, deals)
      count += r.measurements
      failures.push(...r.issues)
    }
    await css.evaluate((s) => s.remove())
    await page.waitForFunction(() => !JSON.parse(render_game_to_text()).reading)
  }
} finally {
  await browser.close()
}
const sampled = [...new Set(failures.map(([w, h, d, p, i, e]) => [w, h, p, e].join(' ')))]
console.log(
  engine,
  count,
  'layout states on',
  sizes.length,
  'standard viewports plus seven at two enlarged settings,',
  failures.length,
  'issues',
)
if (failures.length) console.log(sampled.slice(0, 50))
assert.equal(failures.length, 0)
