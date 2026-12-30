/** Stress real labels separately from 3D hardware. Keep the 2D route working. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
const browser = await openBrowser({ channel: 'chromium' })
const page = await browser.newPage({ reducedMotion: 'reduce' })
const root = new URL('glass/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const issues = []
page.on('pageerror', (e) => issues.push(e.message))
await page.addInitScript(() => {
  const get = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
    if (kind === 'webgl2') return null
    return get.call(this, kind, ...args)
  }
})
const sizes = [
  [320, 568],
  [568, 320],
  [641, 360],
  [844, 390],
  [915, 412],
  [344, 717],
  [384, 814],
  [390, 844],
  [460, 920],
  [540, 740],
  [620, 795],
  [622, 770],
  [768, 1024],
  [900, 720],
  [901, 690],
  [1024, 768],
  [1101, 760],
  [1251, 768],
  [1366, 768],
  [1540, 930],
  [1920, 1080],
]
let checks = 0
const outside = []
try {
  await page.goto(root.href)
  await page.locator('[data-ready]').waitFor()
  assert.equal(await page.evaluate(() => JSON.parse(render_game_to_text()).fallback), true)
  const tags = await page
    .locator('#language option')
    .evaluateAll((options) => options.map((o) => o.value))
  assert.equal(tags.length, 9)
  for (const scale of [1, 2]) {
    await page.evaluate((s) => (document.documentElement.style.fontSize = 100 * s + '%'), scale)
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height })
      const report = await page.evaluate(
        async ({ tags, scale }) => {
          const $ = (id) => document.getElementById(id)
          const choose = (key, v) => document.querySelector('[data-' + key + '="' + v + '"]').click()
          let count = 0
          const problems = []
          const check = (tag, which) => {
            count++
            const flag = (id, issue) => problems.push([innerWidth, tag, which, id, issue])
            if (document.documentElement.scrollWidth > innerWidth + 1)
              flag('root', document.documentElement.scrollWidth)
            const nodes = document.querySelectorAll(
              'header,.modes,button,label,summary,#timeText,#card,.numeric,.tests,.choicesAB,.choices,.adjust,.kicker,.intro,#orders,.numbers div,.shotbar,.player,footer,.readout,details,.footnote',
            )
            for (const el of nodes) {
              if (!el.getClientRects().length || !el.offsetWidth) continue
              const name = el.id || el.className || el.tagName
              if (el.scrollWidth > el.clientWidth + 2 && !el.matches('.rail'))
                flag(name, 'overflow ' + (el.scrollWidth - el.clientWidth))
              const b = el.getBoundingClientRect()
              if (b.left < -0.5 || b.right > innerWidth + 0.5) flag(name, 'viewport')
              if (el.matches('button,summary') && (b.height < 34 || b.width < 25))
                flag(name, 'small ' + b.width + 'x' + b.height)
            }
            for (const el of document.querySelectorAll(
              'h2,.intro,.commands,.kicker,.numeric,.choicesAB,.numbers,#lensFrame,.tests,.choices,.orders',
            )) {
              if (el.offsetWidth && el.offsetWidth > $('card').clientWidth + 1)
                flag(el.id || el.className, 'panel')
            }
            if (
              which === 'run' &&
              scale === 1 &&
              innerWidth <= 450 &&
              $('action').getBoundingClientRect().bottom > innerHeight + 1
            )
              flag('action', 'fold ' + Math.round($('action').getBoundingClientRect().bottom))
          }
          scrollTo(0, 0)
          $('explain').open = true
          $('custom').open = true
          for (const tag of tags) {
            $('language').value = tag
            $('language').dispatchEvent(new Event('change'))
            await document.fonts.ready
            choose('mode', 'run')
            check(tag, 'run')
            const start = $('action').getBoundingClientRect()
            $('action').click()
            const next = $('action').getBoundingClientRect()
            // A large font can leave two valid rectangles that no viewport
            // can show together. A small scroll must be enough for both.
            const shot = $('stage').getBoundingClientRect()
            const span = Math.max(shot.bottom, next.bottom) - Math.min(shot.top, next.top)
            if (span + 12 > innerHeight)
              problems.push([innerWidth, tag, 'live', 'separated', Math.round(span)])
            if (Math.abs(next.top - start.top) > 1)
              problems.push([
                innerWidth,
                tag,
                'live',
                'moving action',
                Math.round(next.top - start.top),
              ])
            window.advanceTime(680)
            $('action').click()
            window.advanceTime(5750)
            check(tag, 'replay')
            choose('mode', 'timing')
            check(tag, 'timing')
            choose('mode', 'sight')
            for (const t of ['tip', 'wall', 'crop']) {
              choose('test', t)
              check(tag, t)
            }
          }
          return { count, problems }
        },
        { tags, scale },
      )
      outside.push(...report.problems.map((p) => [scale, ...p]))
      checks += report.count
    }
  }
  console.log(engine, checks, 'layout states,', outside.length, 'possible problems')
  if (outside.length) console.log(outside.slice(0, 24))
  assert.deepEqual(issues, [])
  assert.equal(outside.length, 0)
} finally {
  await browser.close()
}
