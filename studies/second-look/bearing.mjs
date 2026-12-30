/** Post hoc check. Ask which side the glint occupies instead of matching its exact shape. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { gameFor } from '../lookalikes/common.mjs'
import { play } from '../lookalikes/open.mjs'
import { challenges } from '../lookalikes/A/review.mjs'
import { openBrowser, engine } from '../../tests/engines.mjs'
import { sets } from './probes.mjs'

function direction(steps) {
  return ['dawn', 'dusk'].flatMap((sky) =>
    steps.map((n) => {
      const actions = [{ keys: 'R', ticks: 76 }]
      if (n) actions.push({ keys: 'L', ticks: n })
      window.replayFlight(sky, actions)
      const canvas = document.getElementById('game')
      const w = canvas.width
      const rgb = canvas.getContext('2d').getImageData(0, 0, w, canvas.height).data
      // Use the glass bounds from the author's palette check (Lookalikes A).
      let left = w,
        right = 0,
        top = canvas.height,
        bottom = 0
      for (let y = 60; y < 520; y++)
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4,
            r = rgb[i],
            g = rgb[i + 1],
            b = rgb[i + 2]
          if (g < 100 || b < 120 || r > 120 || g - r < 53 || b - r < 60) continue
          left = Math.min(left, x)
          right = Math.max(right, x)
          top = Math.min(top, y)
          bottom = Math.max(bottom, y)
        }
      if (right - left < 74 || right - left > 96 || bottom - top < 70 || bottom - top > 96)
        throw Error('Window not located')
      const x = Math.round((left + right) / 2),
        y = Math.round((top + bottom) / 2)
      const white = [0, 0]
      for (let v = -40; v <= 4; v++)
        for (let u = -40; u <= 40; u++) {
          if (Math.abs(u) < 4 || u * u + v * v > 40 * 40) continue
          const i = ((y + v) * w + x + u) * 4
          if (rgb[i] > 219 && rgb[i + 1] > 213 && rgb[i + 2] > 177) white[+(u > 0)]++
        }
      const side = white[0] > white[1] + 80 ? 'left' : white[1] > white[0] + 80 ? 'right' : '?'
      const goal = sky === 'dawn' ? 'left' : 'right'
      return [sky, n, x, y, ...white, side, +(side === goal)]
    }),
  )
}
const browser = await openBrowser({ channel: 'chromium' })
const { html, scripts } = await gameFor('A')
const extra = challenges(scripts.clean)
scripts.stroke = extra.find((r) => r.name === 'singleStroke').js
scripts.inset = extra.find((r) => r.name === 'insetDot').js
const rows = [['build', 'sky', 'n', 'x', 'y', 'left', 'right', 'observed', 'correctSide']]
try {
  for (const key of ['clean', 'alternative', 'fault1', 'fault2', 'inset', 'stroke', 'muted']) {
    const result = await play((p) => p.evaluate(direction, sets.A), { browser, html, js: scripts[key] })
    const cols = ['dawn', 'dusk'].map((sky) =>
      result
        .filter((r) => r[0] === sky)
        .map((r) => r.at(-1))
        .join(''),
    )
    console.log(engine, key, cols.join(' '))
    for (const line of result) rows.push([key, ...line])
  }
} finally {
  await browser.close()
}
const file = new URL('bearing.tsv', import.meta.url)
const write = process.argv[2] === '--write'
if (write) {
  assert.equal(engine, 'chromium')
  writeFileSync(file, rows.map((r) => r.join('\t')).join('\n') + '\n', { flag: 'wx' })
}
const stored = readFileSync(file, 'utf8')
  .trim()
  .split(/\r?\n/)
  .map((r) => r.split('\t'))
assert.equal(rows.length, stored.length)
for (const [i, row] of rows.entries()) {
  const key = (t) => [...t.slice(0, 3), ...t.slice(-2)].map(String)
  assert.deepEqual(key(row), key(stored[i]))
}
