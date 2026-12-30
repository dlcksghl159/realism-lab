/** Measure the landmarks in a full-bleed hero. Use --prior to omit the later crop rules. */
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
import { languages } from '../web/prompts/guide.mjs'
import { readCover } from '../studies/reed/cover/crop.mjs'
import { measureHud } from '../skills/realism-lab/scripts/landmarks.mjs'

const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const prior = process.argv.includes('--prior')
const firstPass = process.argv.includes('--first')
const extra = process.argv.includes('--extra')
const out = new URL('../.local/reed/cover/', import.meta.url)
await mkdir(out, { recursive: true })
const widths = extra
  ? [
      324, 337, 353, 364, 365, 366, 376, 383, 389, 391, 399, 401, 414, 428, 456, 460, 461, 480, 499, 510,
      512, 540, 558, 580, 614, 642, 660, 696, 699, 702, 703, 713, 733, 764, 799, 817, 830, 853, 879, 882,
      883, 904, 920, 944, 945, 946, 971, 998, 999, 1001, 1002, 1017, 1039, 1040, 1042, 1068, 1099, 1111,
      1119, 1120, 1122, 1136, 1140, 1160, 1172, 1190, 1191, 1200, 1230, 1259, 1260, 1262, 1279, 1313, 1391,
      1460, 1680, 1856, 2019, 2020, 2216, 2299, 2300, 2301, 2460, 2560, 3440,
    ]
  : [
      320, 344, 375, 390, 400, 412, 508, 511, 600, 700, 701, 800, 880, 881, 935, 1000, 1041, 1121, 1261,
      1280, 1440, 1920,
    ]
const scales = extra ? [100, 125, 150, 175, 200] : [100, 133, 200]
const requested = process.argv.slice(2).filter((k) => !k.startsWith('--'))
const tags = requested.length ? requested : Object.keys(languages)
const browser = await openBrowser()
const set = engine + '-' + (prior ? 'before' : firstPass ? 'first' : 'after') + (extra ? '-extra' : '')
const cases = [],
  counts = {},
  first = {},
  min = {}
const distance = 4
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 900 } })
  if (prior || firstPass)
    await page.route('**/front.css*', async (route) => {
      const response = await route.fetch()
      const source = await response.text()
      const [old, fit] = source.split(prior ? '/* Cover framing */' : '/* Headline measure */')
      assert(fit)
      await route.fulfill({ response, body: old })
    })
  for (const tag of tags) {
    assert(Object.hasOwn(languages, tag))
    await page.goto(new URL(tag === 'en' ? './' : 'index.' + tag + '.html', base).href)
    await page.evaluate(async () => {
      await Promise.all(Array.from(document.querySelectorAll('.room img'), (img) => img.decode()))
      await document.fonts.ready
    })
    for (const width of widths) {
      await page.setViewportSize({ width, height: width < 700 ? 844 : 910 })
      await page.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
      )
      for (const pct of scales) {
        await page.evaluate((scale) => {
          document.documentElement.style.fontSize = scale + '%'
        }, pct)
        const { view, marks, overlays } = await page.evaluate(readCover)
        const { blocked, clipped, closest } = measureHud(view, marks, overlays, distance)
        for (const k of new Set([
          ...clipped.map((m) => m + ' crop'),
          ...blocked.map((c) => c.target + ' ' + c.overlay),
        ])) {
          counts[k] = (counts[k] || 0) + 1
          first[k] ??= [tag, width, pct]
        }
        for (const mark of marks) {
          const result = measureHud(view, [mark], overlays, distance)
          if (result.closest && (!min[mark.id] || min[mark.id][0] > result.closest.gap))
            min[mark.id] = [result.closest.gap, result.closest.overlay, tag, width, pct]
        }
        cases.push([tag, width, pct, clipped, blocked, closest])
        if (
          !extra &&
          ((tag === 'ko' && width === 320 && pct === 200) ||
            (tag === 'de' && width === 344 && pct === 200) ||
            (tag === 'en' && width === 1121 && pct === 200) ||
            (tag === 'ja' && width === 701 && pct === 200))
        ) {
          await page
            .locator('#showcase')
            .screenshot({
              path: decodeURIComponent(
                new URL(set + '-' + tag + '-' + width + '.png', out).pathname.replace(/^\/([A-Z]:)/i, '$1'),
              ),
            })
        }
      }
    }
  }
  const blocked = cases.filter((r) => r[4].length).length
  const clipped = cases.filter((r) => r[3].length).length
  const bad = cases.filter((r) => r[3].length || r[4].length).length
  const overlap = cases.filter((r) => r[4].some((m) => m.gap <= 0)).length
  const summary = {
    set,
    widths: widths.length,
    scales,
    tags,
    margin: distance,
    cases: cases.length,
    bad,
    clipped,
    blocked,
    overlap,
    counts,
    first,
    min,
  }
  console.log(JSON.stringify(summary))
  await writeFile(new URL(set + '.json', out), JSON.stringify({ summary, cases }) + '\n')
  assert.equal(cases.length, tags.length * widths.length * scales.length)
  if (!prior && !firstPass) assert.equal(bad, 0)
} finally {
  await browser.close()
}
