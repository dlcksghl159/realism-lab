/** Use three local, pinned font files. No requests, remote page or installed fonts required for controlled stacks. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { openBrowser, engine } from '../../tests/engines.mjs'

const here = (path) => new URL(path, import.meta.url)
const bytes = (path) => readFile(here(path))
const { title, keep, replace } = JSON.parse(await bytes('../../web/rowan/words.json'))['zh-Hant']
const faces = {
  Complete: '../../docs/fonts/reed-tc-berry.woff2',
  Omit: 'reed-tc-omit.woff2',
  Book: '../../docs/fonts/reed-tc-hill.woff2',
}
const sources = await Promise.all(
  Object.entries(faces).map(async ([id, path]) => [
    id,
    'url("data:font/woff2;base64,' + (await bytes(path)).toString('base64') + '") format("woff2")',
  ]),
)
const browser = await openBrowser({ channel: 'chromium' })
const file = here('ink-' + engine + '.tsv')
const result = [
  [
    'engine',
    'version',
    'os',
    'text',
    'completeReady',
    'omitReady',
    'bookReady',
    'sameCut',
    'control',
    'changedFallback',
    'host',
  ],
]
try {
  const page = await browser.newPage({ offline: true })
  const rows = await page.evaluate(
    async ({ sources, words }) => {
      const canvas = document.createElement('canvas')
      canvas.width = 216
      canvas.height = 90
      const ctx = canvas.getContext('2d', { willReadFrequently: true })
      const ready = []
      for (const [id, src] of sources) {
        const face = await new FontFace(id, src).load()
        if (face.status !== 'loaded') throw Error('Font rejected ' + id)
        document.fonts.add(face)
        ready.push(id)
      }
      await document.fonts.ready
      function draw(family, word) {
        ctx.fillStyle = '#fff'
        ctx.fillRect(0, 0, 216, 90)
        ctx.font = '48px ' + family
        ctx.fillStyle = '#000'
        ctx.fillText(word, 8, 60)
        return ctx.getImageData(0, 0, 216, 90).data
      }
      return words.map((word) => {
        const ref = draw('Complete', word)
        const diff = (family) => {
          const other = draw(family, word)
          let changed = 0
          for (let i = 0; i < ref.length; i += 4)
            changed += Number(
              ref[i] !== other[i] || ref[i + 1] !== other[i + 1] || ref[i + 2] !== other[i + 2],
            )
          return changed
        }
        return [
          word,
          ...ready.map((id) => Number(document.fonts.check('48px ' + id, word))),
          ...['Omit,Complete', 'Complete,Book', 'Omit,Book', 'Omit'].map(diff),
        ]
      })
    },
    { sources, words: [title, keep, replace, ...title, ...keep, ...replace] },
  )
  for (const row of rows) {
    const [str, complete, omit, book, same, control, changed] = row
    assert.deepEqual([complete, omit, book], [1, 1, 1], str)
    assert.equal(control, 0, str)
    assert.equal(same, 0, str)
    assert.equal(changed > 0, /[保留這始]/u.test(str), str)
    result.push([engine, browser.version(), process.platform, ...row])
  }
} finally {
  await browser.close()
}
const tsv = result.map((row) => row.join('\t') + '\n').join('')
if (process.argv.includes('--record')) await writeFile(file, tsv)
if (process.argv.includes('--exact'))
  assert.equal((await readFile(file, 'utf8')).replaceAll('\r\n', '\n'), tsv)
process.stdout.write(tsv)
