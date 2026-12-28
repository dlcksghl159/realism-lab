/** Capture UI geometry under locked fonts. Supply a revision to measure a previous build. */
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'

const first = [
  [320, 568],
  [390, 844],
  [568, 320],
  [667, 375],
  [844, 390],
  [810, 1080],
  [1280, 720],
  [1366, 768],
]
const test = [
  [360, 640],
  [393, 852],
  [720, 360],
  [1024, 640],
  [1280, 800],
  [1920, 1080],
]
const screens = first.concat(test)
const earlier = process.argv.includes('--first')
const rev = earlier ? '53a5759' : process.argv.includes('--revised') ? '0396515' : null
const blob = (name) =>
  rev
    ? execFileSync('git', ['show', rev + ':' + name], { maxBuffer: 12 * 1024 * 1024 })
    : readFileSync(name)
const js = await build({
  entryPoints: ['studies/court/desk-input.mjs'],
  bundle: true,
  write: false,
  target: 'es2022',
  plugins: rev
    ? [
        {
          name: 'baseline',
          setup(b) {
            b.onLoad({ filter: /[\\/]court[\\/]hud\.js$/ }, () => ({
              contents: blob('web/court/hud.js').toString(),
              resolveDir: process.cwd() + '/web/court',
            }))
          },
        },
      ]
    : [],
})
const b = await chromium.launch({ channel: 'chromium' })
const result = []
try {
  const p = await b.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  const site = 'http://127.0.0.1/court/'
  const html = blob('docs/court/index.html'),
    css = blob('docs/court/court.css')
  await p.route('**/*', (route) => {
    const name = new URL(route.request().url()).pathname.slice(1)
    if (name === 'court/') return route.fulfill({ contentType: 'text/html', body: html })
    if (name === 'court/lobby.js')
      return route.fulfill({ contentType: 'application/javascript', body: js.outputFiles[0].text })
    if (name === 'court/court.css') return route.fulfill({ contentType: 'text/css', body: css })
    if (/^(fonts|court)\/[a-z]+\.(woff2|svg)$/.test(name)) return route.fulfill({ path: 'docs/' + name })
    return route.fulfill({ status: 204 })
  })
  await p.goto(site)
  await p.evaluate(async () => {
    sampleAreas(false, false)
    await document.fonts.ready
    for (const face of ['Court', 'Hands', 'Marks']) await document.fonts.load('600 17px ' + face)
  })
  for (const [i, [w, h]] of screens.entries()) {
    await p.setViewportSize({ width: w, height: h })
    for (const touch of [false, true])
      for (const large of [false, true]) {
        const states = await p.evaluate(([a, b]) => sampleAreas(a, b), [touch, large])
        result.push({ w, h, touch, large, held: i >= first.length, states })
      }
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
const file = new URL(earlier ? 'desk-first.json' : 'desk-boxes.json', import.meta.url)
if (process.argv.includes('--write'))
  writeFileSync(file, '[\n' + result.map((row) => JSON.stringify(row)).join(',\n') + '\n]\n')
else assert.deepEqual(result, JSON.parse(readFileSync(file)))
console.log(result.length, 'configurations with six sets of rectangles')
