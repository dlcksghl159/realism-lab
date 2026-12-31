/** Compare complete and incremental draws across two scripts. Fetch eight pinned faces in memory. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { chromium, firefox, webkit } from 'playwright'
import { path, loadFaces } from './faces.mjs'
const faces = await loadFaces(true)
const params = process.argv.slice(2)
const write = params.includes('--write'),
  verify = params.includes('--verify')
const browsers = { chrome: chromium, chromium, firefox, webkit }
const engines = params.filter((e) => Object.hasOwn(browsers, e))
if (!engines.length) engines.push('chromium')
if (write || verify) assert.deepEqual(engines, ['chrome', 'firefox', 'webkit'])

const probes = (await readFile(path('more.tsv'), 'utf8'))
  .trim()
  .split('\n')
  .slice(1)
  .map((line) => line.split('\t').slice(0, 4))
const results = [
  [
    'engine',
    'language',
    'face',
    'word',
    'px_per_em',
    'cluster_pixels',
    'prefix_pixels',
    'measure_change',
    'inside',
  ],
]
for (const engine of engines) {
  const browser = await browsers[engine].launch(engine === 'chrome' ? { channel: 'chrome' } : {})
  try {
    const page = await browser.newPage({
      viewport: { width: 1060, height: 520 },
      deviceScaleFactor: 1,
      locale: 'th-TH',
    })
    await page.route('**/*', (r) => r.abort())
    await page.setContent(
      '<!DOCTYPE html><html lang="th"><title>Crossing a grapheme boundary</title><body style="margin:0"><canvas width="1060" height="520"></canvas></body></html>',
    )
    const rows = await page.evaluate(
      async ({ faces, probes }) => {
        for (const [i, { encoded }] of faces.entries()) {
          const raw = Uint8Array.from(atob(encoded), (k) => k.charCodeAt(0))
          const f = new FontFace('LocalFace' + i, raw.buffer)
          await f.load()
          document.fonts.add(f)
          if (f.status !== 'loaded') throw Error('Face did not load')
        }
        await document.fonts.ready

        const sample = document.createElement('canvas')
        const W = 336,
          H = 96
        sample.width = W
        sample.height = H
        const ctx = sample.getContext('2d', { willReadFrequently: true })
        function draw(g, face, lang, word, parts, size, mode, x, y) {
          const i = faces.findIndex((f) => f.name === face)
          if (i < 0) throw Error('Face ' + face)
          const rtl = lang === 'ar'
          g.font = size + 'px LocalFace' + i
          g.direction = rtl ? 'rtl' : 'ltr'
          g.textAlign = 'start'
          g.canvas.lang = lang
          let prefix = '',
            advance = 0
          if (mode === 'word') return g.fillText(word, x, y)
          for (const part of parts) {
            const delta = g.measureText(prefix).width
            prefix += part
            if (mode === 'cluster') {
              g.fillText(part, x + (rtl ? -delta : delta), y)
              advance += g.measureText(part).width
            } else {
              g.clearRect(0, 0, W, H)
              g.fillText(prefix, x, y)
            }
          }
          return Math.round(1000 * (advance - g.measureText(word).width))
        }
        const rows = []
        const seg = {
          th: new Intl.Segmenter('th', { granularity: 'grapheme' }),
          ar: new Intl.Segmenter('ar', { granularity: 'grapheme' }),
        }
        for (const [lang, face, word, boundaries] of probes) {
          const parts = [...seg[lang].segment(word)].map((t) => t.segment)
          if (parts.join('|') !== boundaries) throw Error('Segmentation ' + word)
          for (const size of [16, 32]) {
            let inside = true,
              change = 0
            const masks = ['word', 'cluster', 'prefix'].map((mode) => {
              ctx.clearRect(0, 0, W, H)
              const a = draw(ctx, face, lang, word, parts, size, mode, lang === 'ar' ? W - 32 : 32, 60)
              if (mode === 'cluster') change = a
              const d = ctx.getImageData(0, 0, W, H).data.filter((v, i) => i % 4 === 3)
              if (
                !d.some(Boolean) ||
                d.some((v, i) => v && (i % W < 4 || i % W >= W - 4 || i < 4 * W || i >= (H - 4) * W))
              )
                inside = false
              return d
            })
            const count = (d) => d.reduce((n, v, i) => n + Number(v !== masks[0][i]), 0)
            rows.push([lang, face, word, size, count(masks[1]), count(masks[2]), change, +inside])
          }
        }
        const g = document.querySelector('canvas').getContext('2d')
        const ink = '#123334'
        function caption(s, x, y, px = 18, color = ink, bold = false) {
          g.direction = 'ltr'
          g.textAlign = 'left'
          g.fillStyle = color
          g.font = (bold ? '700 ' : '400 ') + px + 'px Arial,sans-serif'
          g.fillText(s, x, y)
        }
        g.fillStyle = '#f7f3e8'
        g.fillRect(0, 0, 1060, 520)
        caption('An intact grapheme can still lose a join', 34, 52, 35, ink, true)
        caption(
          'Compare the same word on one baseline. The right column draws each piece separately.',
          35,
          87,
          20,
        )
        for (const [x, t] of [
          [36, 'Face'],
          [350, 'Whole word'],
          [706, 'Each grapheme'],
        ])
          caption(t, x, 145, 20, ink, true)
        const samples = [
          ['Noto Sans Thai', 'คะแนน'],
          ['Noto Serif Thai', 'หน้าต่าง'],
          ['Noto Sans Arabic', 'حفظ'],
          ['Noto Naskh Arabic', 'رجوع'],
        ]
        for (const [i, [face, word]] of samples.entries()) {
          const y = 216 + i * 75
          const [, , , breaks] = probes.find((p) => p[1] === face && p[2] === word)
          const lang = i < 2 ? 'th' : 'ar'
          g.fillStyle = '#dfded3'
          g.fillRect(32, y - 55, 996, 1)
          caption(face, 36, y - 5, 20, ink, true)
          for (const [x, mode] of [
            [350, 'word'],
            [706, 'cluster'],
          ]) {
            g.fillStyle = '#ccd8d4'
            g.fillRect(x, y + 1, 238, 1)
            g.fillStyle = ink
            draw(g, face, lang, word, breaks.split('|'), 42, mode, x + (lang === 'ar' ? 238 : 0), y)
          }
        }
        caption(
          'Display samples at 42 px per em. Measurements use 16 and 32 px.',
          36,
          495,
          16,
          '#4f6160',
        )
        return rows
      },
      { faces, probes },
    )
    assert.equal(rows.length, 320)
    for (const row of rows) {
      assert.equal(row[5], 0)
      assert.equal(row.at(-1), 1, row.join(','))
      results.push([engine, ...row])
    }
    console.log(
      engine,
      browser.version(),
      ['th', 'ar'].map((lang) => [lang, rows.filter((r) => r[0] === lang && r[4]).length]),
    )
    if ((write || params.includes('--figure')) && engine === 'chrome') {
      await page.locator('canvas').screenshot({ path: fileURLToPath(path('joins.png')) })
    }
  } finally {
    await browser.close()
  }
}
const tsv = results.map((r) => r.join('\t')).join('\n') + '\n'
if (write) await writeFile(path('labels.tsv'), tsv)
if (verify) assert.equal((await readFile(path('labels.tsv'), 'utf8')).replaceAll('\r\n', '\n'), tsv)
