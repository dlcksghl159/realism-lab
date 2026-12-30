import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { openBrowser, engine } from '../../../tests/engines.mjs'

const widths = [
  320, 345, 354, 360, 390, 411, 478, 496, 520, 654, 662, 663, 699, 742, 815, 816, 836, 940, 980, 1040,
  1137, 1180, 1288, 1512, 1720, 1960,
]
const b = await openBrowser()
const go = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const rows = ['browser\tversion\twidth\tfont\tcase\tlines\tunion\tspill\tmulti']
try {
  const page = await b.newPage()
  await page.goto(new URL('library/de.html', go).href)
  await page.waitForSelector('#list .note')
  await page.evaluate(() => document.fonts.ready)
  for (const w of widths) {
    await page.setViewportSize({ width: w, height: 820 })
    const values = await page.evaluate(async () => {
      const title = document.querySelector('#title')
      const original = title.innerHTML
      const entries = [
        ['long', 'Forschungsnotizen<span>.</span>'],
        ['short', 'Feldnotizen<span>.</span>'],
        ['break', original],
      ]
      const results = []
      for (const percent of [100, 200]) {
        document.documentElement.style.fontSize = percent + '%'
        for (const [id, text] of entries) {
          title.innerHTML = text
          // Restrict this measurement to the known German heading.
          const chars = document.createTreeWalker(title, NodeFilter.SHOW_TEXT)
          const range = document.createRange()
          const last = [],
            union = []
          const cutoff = 0.5 * parseFloat(getComputedStyle(title).lineHeight)
          let multi = 0
          function put(rows, rect, g) {
            const c = rect.y + rect.height / 2
            if (!rows.length || Math.abs(rows.at(-1).c - c) > cutoff) rows.push({ c, text: '' })
            rows.at(-1).text += g
          }
          while (chars.nextNode()) {
            const el = chars.currentNode
            for (let i = 0; i < el.length; i++) {
              const g = el.data[i]
              if (g === '\u00ad') continue
              range.setStart(el, i)
              range.setEnd(el, i + 1)
              const boxes = [...range.getClientRects()].filter((r) => r.width > 0)
              if (boxes.length > 1) multi++
              put(last, boxes.at(-1), g)
              put(union, range.getBoundingClientRect(), g)
            }
          }
          const label = (a) => a.map((x) => x.text).join('|')
          results.push([
            percent,
            id,
            label(last),
            label(union),
            Math.max(0, title.scrollWidth - title.clientWidth),
            multi,
          ])
        }
      }
      title.innerHTML = original
      return results
    })
    for (const value of values) rows.push([engine, b.version(), w, ...value].join('\t'))
  }
  if (process.argv.includes('--stills')) {
    await page.setViewportSize({ width: 320, height: 810 })
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = '200%'
      await document.fonts.ready
    })
    for (const [id, text] of [
      ['long', 'Forschungsnotizen'],
      ['short', 'Feldnotizen'],
      ['break', 'Feld\u00adnotizen'],
    ]) {
      await page.locator('#title').evaluate((el, label) => {
        el.firstChild.textContent = label
      }, text)
      await page
        .locator('#title')
        .screenshot({ path: 'studies/hud/headings/' + engine + '-' + id + '.png' })
    }
  }
} finally {
  await b.close()
}
const out = rows.join('\n') + '\n'
assert.equal(rows.length, 1 + 6 * widths.length)
if (process.argv.includes('--write')) await writeFile(new URL(engine + '.tsv', import.meta.url), out)
for (const id of ['long', 'short', 'break']) {
  const set = rows
    .slice(1)
    .map((s) => s.split('\t'))
    .filter((r) => r[4] === id)
  console.log(
    engine,
    id,
    set.length,
    'orphan',
    set.filter((r) => r[5].split('|').at(-1).length < 3).length,
    'union disagrees',
    set.filter((r) => r[5] !== r[6]).length,
    'spills',
    set.filter((r) => Number(r[7])).length,
  )
  if (id === 'break') console.log([...new Set(set.map((r) => r[5]))])
}
