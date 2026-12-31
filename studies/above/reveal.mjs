/** Compare complete and incremental Thai draws. Fetch five pinned faces in memory. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { platform, release } from 'node:os'
import { chromium, firefox, webkit } from 'playwright'
import { path, loadFaces } from './faces.mjs'
const faces = await loadFaces()
const params = process.argv.slice(2)
const write = params.includes('--write'),
  verify = params.includes('--verify')
const browsers = { chrome: chromium, chromium, firefox, webkit }
const engines = params.filter((e) => Object.hasOwn(browsers, e))
if (!engines.length) engines.push('chromium')
if (write || verify) assert.deepEqual(engines, ['chrome', 'firefox', 'webkit'])
const report = [
  [
    'engine',
    'face',
    'word',
    'px_per_em',
    'row',
    'characters',
    'clusters',
    'one_by_one',
    'by_cluster',
    'new_prefix',
    'repeat',
    'inside',
  ],
]
const records = []
for (const engine of engines) {
  const browser = await browsers[engine].launch(engine === 'chrome' ? { channel: 'chrome' } : {})
  try {
    const page = await browser.newPage({
      viewport: { width: 1060, height: 560 },
      deviceScaleFactor: 1,
      locale: 'th-TH',
    })
    await page.route('**/*', (r) => r.abort())
    await page.setContent(
      '<!DOCTYPE html><html lang="th"><title>Thai reveal test</title><body style="margin:0"><canvas width="1060" height="560"></canvas></body></html>',
    )
    const rows = await page.evaluate(async (faces) => {
      for (const [i, { encoded }] of faces.entries()) {
        const raw = Uint8Array.from(atob(encoded), (k) => k.charCodeAt(0))
        const f = new FontFace('LocalFace' + i, raw.buffer)
        await f.load()
        document.fonts.add(f)
        if (f.status !== 'loaded') throw Error('Face did not load')
      }
      await document.fonts.ready
      const words = ['ท่า', 'ที่', 'ปี', 'ฟืน', 'กตัญญู']
      const seg = new Intl.Segmenter('th', { granularity: 'grapheme' })
      const chunks = (s, mode) => (mode === 'one' ? [...s] : [...seg.segment(s)].map((k) => k.segment))
      function run(c, s, x, y, mode) {
        if (mode === 'word') return c.fillText(s, x, y)
        let prefix = ''
        for (const bit of chunks(s, mode)) {
          c.fillText(bit, x + c.measureText(prefix).width, y)
          prefix += bit
        }
      }
      const rows = []
      const W = 224,
        H = 144,
        sample = document.createElement('canvas')
      sample.width = W
      sample.height = H
      const c = sample.getContext('2d', { willReadFrequently: true })
      const raster = (word, mode, y) => {
        c.clearRect(0, 0, W, H)
        if (mode === 'prefix') {
          let current = ''
          for (const chunk of chunks(word, 'cluster')) {
            current += chunk
            c.clearRect(0, 0, W, H)
            c.fillText(current, 38, y)
          }
        } else run(c, word, 38, y, mode)
        return c.getImageData(0, 0, W, H).data.filter((_, j) => j % 4 === 3)
      }
      const diff = (a, b) => a.reduce((n, v, i) => n + Number(v !== b[i]), 0)
      function inside(d) {
        let marked = 0
        for (let i = 0; i < d.length; i++)
          if (d[i]) {
            marked++
            const x = i % W,
              y = Math.floor(i / W)
            if (x < 4 || x >= W - 4 || y < 4 || y >= H - 4) return false
          }
        return marked > 0
      }
      for (const [i, f] of faces.entries())
        for (const word of words)
          for (const em of [16, 32]) {
            c.font = em + 'px LocalFace' + i
            const pair = []
            for (const [row, y] of [54, 118].entries()) {
              const ref = raster(word, 'word', y)
              const rest = ['one', 'cluster', 'prefix', 'word'].map((m) => raster(word, m, y))
              const delta = rest.map((d) => diff(d, ref))
              const ok = [ref, ...rest].every(inside)
              rows.push([
                f.name,
                word,
                em,
                row + 1,
                [...word].length,
                chunks(word, 'cluster').length,
                ...delta,
                +ok,
              ])
              pair.push([ref, ...rest])
            }
            for (let m = 0; m < pair[0].length; m++) {
              if (
                pair[0][m].slice(0, 80 * W).some((v, j) => v !== pair[1][m][j + 64 * W]) ||
                pair[0][m].slice(80 * W).some(Boolean) ||
                pair[1][m].slice(0, 64 * W).some(Boolean)
              )
                throw Error(
                  'Different ink on translated row ' + f.name + ' ' + word + ' ' + em + ' ' + m,
                )
            }
          }
      const g = document.querySelector('canvas').getContext('2d')
      const ink = '#123334',
        green = '#0c6962',
        red = '#b93e21'
      function caption(t, x, y, px = 18, color = ink, weight = 400) {
        g.font = weight + ' ' + px + 'px Arial,sans-serif'
        g.fillStyle = color
        g.fillText(t, x, y)
      }
      g.fillStyle = '#f7f3e8'
      g.fillRect(0, 0, 1060, 560)
      caption('When a label appears one piece at a time', 34, 52, 35, ink, 700)
      caption(
        'Finished text at 32 px per em. Look above the first letter and below the last one.',
        35,
        87,
        21,
      )
      const columns = [
        ['Whole word', 'word', 260, green],
        ['Each code point', 'one', 528, red],
        ['Each grapheme', 'cluster', 806, green],
      ]
      caption('Face', 36, 148, 19, ink, 700)
      for (const [t, mode, x, color] of columns) caption(t, x, 148, 19, color, 700)
      for (const [i, f] of faces.entries()) {
        const y = 216 + 70 * i
        g.fillStyle = '#dfded3'
        g.fillRect(32, y - 51, 996, 1)
        caption(f.name, 36, y - 6, 19, ink, 700)
        for (const [, mode, x, color] of columns) {
          g.fillStyle = '#ccd8d4'
          g.fillRect(x, y + 1, 220, 1)
          g.font = '32px LocalFace' + i
          g.fillStyle = ink
          for (const [word, offset] of [
            ['ท่า', 0],
            ['ที่', 62],
            ['กตัญญู', 122],
          ]) {
            run(g, word, x + offset, y, mode)
          }
        }
      }
      caption(
        'Each line marks a shared baseline. The type samples use the original fonts.',
        36,
        540,
        16,
        '#4f6160',
      )
      return rows
    }, faces)
    assert.equal(rows.length, 100)
    for (const row of rows) {
      assert.deepEqual(row.slice(-3), [0, 0, 1], row.join(','))
      report.push([engine, ...row])
    }
    const result = {
      engine,
      version: browser.version(),
      os: platform() + ' ' + release(),
      codePoint: rows.filter((r) => r[6]).length,
      grapheme: rows.filter((r) => r[7]).length,
    }
    console.log(result)
    records.push(result)
    if ((write || params.includes('--figure')) && engine === 'chrome') {
      await page.locator('canvas').screenshot({ path: fileURLToPath(path('reveal.png')) })
    }
  } finally {
    await browser.close()
  }
}
const tsv = report.map((r) => r.join('\t')).join('\n') + '\n'
if (write) {
  await writeFile(path('display.tsv'), tsv)
  await writeFile(path('execution.json'), JSON.stringify(records, null, 2) + '\n')
}
if (verify) assert.equal((await readFile(path('display.tsv'), 'utf8')).replaceAll('\r\n', '\n'), tsv)
