/** Does the test's own call to getImageData affect a later drawing? */
import { gameFor } from '../lookalikes/common.mjs'
import { play } from '../lookalikes/open.mjs'
import { openBrowser, engine } from '../../tests/engines.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { html, scripts } = await gameFor('F')
const browser = await openBrowser({ channel: 'chromium' })
const output = [['shot', 'method', 'sample', 'changed', 'over12', 'max', 'green_x1000']]
function test({ shot, method }) {
  const c = document.getElementById('game')
  const ctx = c.getContext('2d')
  const { width: w, height: h } = c
  const target = Object.assign(document.createElement('canvas'), { width: w, height: h })
  const dst = target.getContext('2d', { willReadFrequently: true })
  function capture() {
    if (method.startsWith('copy') || method === 'bookends') {
      dst.clearRect(0, 0, w, h)
      dst.drawImage(c, 0, 0)
      return dst.getImageData(0, 0, w, h).data
    }
    return ctx.getImageData(0, 0, w, h).data
  }
  const rows = []
  let first
  for (let i = 1; i <= 8; i++) {
    if (i === 1 || method !== 'without-redraw')
      window.replay(480, [
        [0, 'Space'],
        [shot, 'Space'],
      ])
    if (method === 'bookends' && i !== 1 && i !== 8) continue
    // A direct read between copies isolates the intervention from the measurement.
    const next = capture()
    if (method === 'copy-and-read' && i < 8) ctx.getImageData(0, 0, w, h)
    if (!first) first = next
    let changed = 0,
      over = 0,
      largest = 0,
      green = 0
    for (let j = 0; j < next.length; j += 4) {
      let d = 0
      for (let k = j; k < j + 4; k++) d = Math.max(d, Math.abs(first[k] - next[k]))
      if (d) changed++
      if (d > 12) over++
      largest = Math.max(largest, d)
      green += next[j + 1]
    }
    rows.push([shot, method, i, changed, over, largest, Math.round((green * 1000) / (w * h))])
  }
  return rows
}
try {
  console.log(engine, browser.version())
  for (const shot of [192, 287, 299]) {
    for (const method of [
      'without-redraw',
      'redraw',
      'copy',
      'copy-and-read',
      'bookends',
      'flag-on',
      'flag-off',
    ]) {
      const src = 'canvas.getContext("2d")'
      const js = method.startsWith('flag-')
        ? scripts.clean.replace(
            src,
            'canvas.getContext("2d",{willReadFrequently:' + (method === 'flag-on') + '})',
          )
        : scripts.clean
      assert.equal(js === scripts.clean, !method.startsWith('flag-'))
      const rows = await play((p) => p.evaluate(test, { shot, method }), { html, js, browser })
      assert.equal(rows.length, method === 'bookends' ? 2 : 8)
      output.push(...rows)
      const diff = rows.find((r) => r[3])
      if (diff) console.log(shot, method, 'first change', diff.slice(2).join(' '))
    }
  }
} finally {
  await browser.close()
}
const file = new URL('read-' + engine + '.tsv', import.meta.url)
if (process.argv.includes('--write'))
  writeFileSync(file, output.map((r) => r.join('\t')).join('\n') + '\n', { flag: 'wx' })
const archived = readFileSync(file, 'utf8')
  .trim()
  .split(/\r?\n/)
  .map((l) => l.split('\t'))
assert.equal(archived.length, output.length)
let differences = 0,
  events = 0
for (let i = 1; i < output.length; i++) {
  const row = output[i].map(String)
  assert.deepEqual(archived[i].slice(0, 3), row.slice(0, 3))
  if (row.join() != archived[i].join()) differences++
  if (+row[3] > 0 !== +archived[i][3] > 0) events++
}
console.log(engine, differences, 'different rows,', events, 'changed answers to exact equality')
