/** Recompare two header rules against the same film at the same font size. */
import { labelLines } from '../../../skills/realism-lab/scripts/reading.mjs'
import { openBrowser, engine } from '../../../tests/engines.mjs'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'

const dest = new URL(
  process.argv.includes('--publish') ? './' : '../../../.local/reed/headers/' + engine + '/',
  import.meta.url,
)
const catalog = Object.keys(
  JSON.parse(readFileSync(new URL('../../../web/reed/editions.json', import.meta.url))),
)
const url = new URL('reed/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const b = await openBrowser({ channel: 'chromium' })
const widths = [320, 360, 390, 406, 428, 600, 650, 651, 768, 800, 830, 1024, 1100, 1280, 1440]
const pxOnly = `@media (max-width: 405px) {
  header .mark {
    font-size: 0;
    gap: 0;
  }
  header .mark img {
    width: 42px;
  }
  header .mark {
    margin-right: 0;
  }
  header .pill {
    margin-left: auto;
  }
}
@media (max-width: 790px) {
  header.rail {
    position: relative;
    z-index: 12;
  }
  #languages {
    position: static;
  }
  #languages > div {
    right: 0;
    left: auto;
    max-width: 100%;
  }
}`
const current = readFileSync(new URL('../../../web/reed/film.css', import.meta.url), 'utf8')
const at = current.indexOf('/* Account for the chosen text size')
assert(at > 0)
const old = current.slice(0, at) + pxOnly
const run = async function (rule, css) {
  const p = await b.newPage({
    reducedMotion: 'reduce',
    deviceScaleFactor: 1,
    viewport: { width: 406, height: 740 },
  })
  await p.route('**/film.css', (r) => r.fulfill({ contentType: 'text/css', body: css }))
  const measurements = []
  for (const language of catalog) {
    const path = language === 'en' ? 'film.html' : 'film.' + language + '.html'
    await p.goto(new URL(path, url).href)
    await p.waitForSelector('#watch:visible')
    await p.evaluate(() => document.fonts.ready)
    for (const scale of [1, 1.5]) {
      await p.evaluate((k) => (document.documentElement.style.fontSize = 17 * k + 'px'), scale)
      for (const width of widths) {
        await p.setViewportSize({ width, height: 740 })
        const reading = await p.evaluate(() => {
          const words = ['header [data-word=short]', 'header [data-word=play]']
          const ranges = words.map((sel) => {
            const node = document.querySelector(sel)
            const range = document.createRange()
            range.selectNodeContents(node)
            return Array.from(range.getClientRects(), ({ left, top, width, height }) => ({
              left,
              top,
              width,
              height,
            }))
          })
          const crop = Array.from(document.querySelectorAll('header, header > *, header summary')).some(
            (n) => {
              const r = n.getBoundingClientRect()
              return r.left < -1 || r.right > innerWidth + 1 || n.scrollWidth > n.clientWidth + 3
            },
          )
          return { crop, ranges }
        })
        const [badge, label] = reading.ranges.map((boxes) => labelLines(boxes) > 1)
        measurements.push({ language, width, scale, crop: reading.crop, badge, label })
        if (language === 'de' && width === 406 && scale === 1.5) {
          await p.screenshot({
            path: decodeURIComponent(
              new URL('header-' + rule + '.png', dest).pathname.replace(/^\/([A-Za-z]:)/, '$1'),
            ),
            clip: { x: 0, y: 0, width, height: 170 },
          })
        }
      }
    }
  }
  await p.close()
  const broken = measurements.filter((m) => m.label || m.badge)
  console.log(
    JSON.stringify({
      rule,
      engine,
      n: measurements.length,
      cropped: measurements.filter((m) => m.crop).length,
      broken: broken.length,
      badge: broken.filter((m) => m.badge).length,
      label: broken.filter((m) => m.label).length,
      insideBox: broken.filter((m) => !m.crop).length,
      locales: catalog.map((l) => [l, broken.filter((m) => m.language === l).length]),
    }),
  )
  if (rule === 'after') assert(measurements.every((m) => !m.crop && !m.badge && !m.label))
}
try {
  if (process.argv.includes('--publish')) assert.equal(engine, 'chromium')
  await mkdir(dest, { recursive: true })
  console.log(engine, b.version())
  await run('before', old)
  await run('after', current)
} finally {
  await b.close()
}
