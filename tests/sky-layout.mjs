/** Reflow at whole CSS viewports. Use the diagram to keep the layout sweep inexpensive. */
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
const online = new URL('sky/', process.env.LAB_URL || 'http://127.0.0.1:4178/').href
const langs = Object.keys(
  JSON.parse(readFileSync(new URL('../web/reed/editions.json', import.meta.url))),
)
const b = await openBrowser({ channel: 'chromium' })
const sizes = [
  [320, 480],
  [320, 568],
  [360, 780],
  [375, 667],
  [412, 915],
  [568, 320],
  [640, 360],
  [667, 375],
  [812, 375],
  [880, 660],
  [881, 661],
  [940, 420],
  [1024, 768],
  [1180, 740],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
]
const bad = [],
  samples = []
try {
  const p = await b.newPage()
  p.on('pageerror', (e) => bad.push(e.message))
  await p.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
      if (type === 'webgl2') return null
      return get.call(this, type, ...rest)
    }
  })
  await p.goto(online)
  await p.waitForSelector('body[data-view="diagram"]')
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    await p.evaluate(() => document.fonts.ready)
    for (const scale of [100, 200]) {
      const issues = await p.evaluate(
        async ({ scale, langs }) => {
          const root = document.documentElement
          root.style.fontSize = scale + '%'
          const query = (s) => document.querySelector(s)
          const errors = []
          const test = (msg, yes) => {
            if (!yes) errors.push(msg)
          }
          for (const lang of langs) {
            const picker = query('#lang')
            picker.value = lang
            picker.dispatchEvent(new Event('change'))
            await document.fonts.ready
            test([lang, 'document', root.scrollWidth], root.scrollWidth <= root.clientWidth + 1)
            const targets = [...document.querySelectorAll('button, select, a, input, #finder')].filter(
              (el) => !el.closest('dialog') && el.clientWidth,
            )
            const names = (el) => el.id || el.dataset.t || el.dataset.bit || el.dataset.f || el.tagName
            for (const el of targets) {
              const r = el.getBoundingClientRect()
              test(
                [lang, names(el), 'off page', r.left, r.right],
                r.left >= -1 && r.right <= root.clientWidth + 1,
              )
              test(
                [lang, names(el), 'overfull', el.scrollWidth, el.clientWidth],
                el.scrollWidth <= el.clientWidth + 2,
              )
              test([lang, names(el), 'size', r.width, r.height], r.width >= 23.9 && r.height >= 23.9)
              test(
                [lang, names(el), 'no name'],
                !!(el.innerText?.trim() || el.getAttribute('aria-label') || el.labels?.length),
              )
            }
            if (scale === 100 || lang === 'ko' || lang === 'de') {
              for (const selector of [
                '#atMark',
                '[data-f="1"]',
                '[data-edit="manual"]',
                '[data-bit="1"]',
                '#roof',
                '#delay',
                '#presetB',
              ]) {
                const target = query(selector)
                target.scrollIntoView({ block: 'center', inline: 'nearest' })
                const rect = target.getBoundingClientRect(),
                  x = rect.x + rect.width / 2,
                  y = rect.y + rect.height / 2
                const seen = document.elementFromPoint(x, y)
                test(
                  [lang, selector, 'covered', seen?.id || seen?.className, y],
                  seen && target.contains(seen),
                )
              }
            }
            scrollTo(0, 0)
          }
          return errors
        },
        { scale, langs },
      )
      samples.push(langs.length)
      if (issues.length) bad.push([width, height, scale, issues.length, issues.slice(0, 2)])
    }
  }
  console.log(
    engine,
    samples.reduce((a, b) => a + b, 0),
    'layouts',
    bad.length,
    'failing groups',
  )
  if (bad.length) console.log(JSON.stringify(bad.slice(0, 20)))
  assert(!bad.length)
} finally {
  await b.close()
}
