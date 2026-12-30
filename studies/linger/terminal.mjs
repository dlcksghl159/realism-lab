/** Post hoc test of shots near the end of a five-second run. */
import { gameFor } from '../lookalikes/common.mjs'
import { openBrowser, engine } from '../../tests/engines.mjs'
import { judge } from '../lookalikes/F/judge.mjs'
import { play } from '../lookalikes/open.mjs'
import { finishFlash, playableFlight } from '../../web/second/flight.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { html, scripts } = await gameFor('F')
const original = scripts.clean
const complete = process.argv.includes('--playable')
const fixed = complete ? playableFlight(original) : finishFlash(original)
assert(!(complete && process.argv.includes('--write')))
const clear = original.replace('if (shot && tick - stop < 12)', 'if (false)')
assert.notEqual(clear, original)
const browser = await openBrowser({ channel: 'chromium' })
const errors = []
const rows = [
  [
    'course',
    'bank',
    'shot',
    'left',
    'same_at_stop',
    'held_pixel_count',
    'no_flash_after',
    'first_clear_tick',
    'after_delta',
  ],
]
const direct = process.argv.includes('--direct')
assert(!(direct && process.argv.includes('--write')))
function test({ course, bank, times, direct }) {
  const surface =
    typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(1120, 650)
      : Object.assign(document.createElement('canvas'), { width: 1120, height: 650 })
  const copy = surface.getContext('2d', { willReadFrequently: true })
  const pages = Array.from(document.querySelectorAll('iframe'), (f) => f.contentWindow)
  function frame(which, now, events) {
    const win = pages[which]
    win.replay(now, events)
    const el = win.document.getElementById('game')
    if (direct) return el.getContext('2d').getImageData(0, 0, el.width, el.height).data
    if (el.width !== 1120 || el.height !== 650) throw Error('Size changed')
    copy.clearRect(0, 0, el.width, el.height)
    copy.drawImage(el, 0, 0)
    return copy.getImageData(0, 0, el.width, el.height).data
  }
  function changed(x, y) {
    let n = 0
    if (x.length !== y.length) throw Error()
    for (let i = 0; i < x.length; i += 4)
      if (x[i] !== y[i] || x[i + 1] !== y[i + 1] || x[i + 2] !== y[i + 2] || x[i + 3] !== y[i + 3]) n++
    return n
  }
  const start = [[0, course === 'west' ? 'ArrowLeft' : 'ArrowRight']]
  if (bank === 'north') start.push([0, 'KeyV'])
  start.push([0, 'Space'])
  const results = []
  for (const shot of times) {
    const actions = [...start, [shot, 'Space']]
    for (const tick of [shot - 1, shot, Math.min(300, shot + 11)]) {
      const events = tick < shot ? start : actions
      if (changed(frame(0, tick, events), frame(1, tick, events))) throw Error('Travel changed')
    }
    const stop = frame(0, 300, actions),
      candidate = frame(1, 300, actions)
    const sample = frame(2, 300, actions)
    const end = frame(0, 480, actions)
    if (changed(stop, end) !== 0) throw Error('Expected the original picture to hold')
    let firstClear = -1
    for (let n = 300; n <= 312; n++) {
      const difference = changed(frame(1, n, actions), sample)
      if (!difference && firstClear === -1) firstClear = n
      if (difference && firstClear !== -1) throw Error('Flash returned')
    }
    const restart = [...actions, [301, 'Space']]
    if (changed(frame(0, 302, restart), frame(1, 302, restart))) throw Error('Restart changed')
    const reset = [...actions, [300, 'KeyR']]
    if (changed(frame(0, 301, reset), frame(1, 301, reset))) throw Error('Reset changed')
    const settled = frame(1, 480, actions)
    results.push([
      course,
      bank,
      shot,
      Math.max(0, shot + 12 - 300),
      +(changed(stop, candidate) === 0),
      changed(end, sample),
      +(changed(settled, sample) === 0),
      firstClear,
      changed(end, settled),
    ])
  }
  return results
}
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 }, locale: 'en-US' })
  p.on('pageerror', (e) => errors.push(e.message))
  await p.route('**/*', (r) => r.abort())
  const docs = [original, fixed, clear].map((code) =>
    html.replace('<script src="game.js"></script>', () => '<script>' + code + '\n</script>'),
  )
  await p.evaluate(async (docs) => {
    await Promise.all(
      docs.map(
        (srcdoc) =>
          new Promise((resolve) => {
            const f = document.createElement('iframe')
            f.width = 1280
            f.height = 900
            f.onload = resolve
            f.srcdoc = srcdoc
            document.body.append(f)
          }),
      ),
    )
  }, docs)
  const times = [192, 287, 288, ...Array.from({ length: 11 }, (_, i) => 289 + i)]
  for (const course of ['east', 'west'])
    for (const bank of ['south', 'north']) {
      const cases = await p.evaluate(test, { course, bank, times, direct })
      for (const r of cases)
        if (!r[4] || !r[6] || r[7] !== Math.max(300, r[2] + 12)) console.log('Check', r.join(' '))
      rows.push(...cases)
      console.log(
        engine,
        course,
        bank,
        cases.filter((r) => r[5]).length,
        'held, corrected',
        cases.filter((r) => r[6]).length,
      )
    }
  assert.deepEqual(errors, [])
  await p.close()
  const passed = await play(
    async (p) => {
      // The archived judge allocates an OffscreenCanvas, unavailable in this WebKit build.
      const adapted = await p.evaluate(() => {
        if (typeof OffscreenCanvas !== 'undefined') return false
        window.OffscreenCanvas = function (width, height) {
          return Object.assign(document.createElement('canvas'), { width, height })
        }
        return true
      })
      if (adapted) console.log(engine, 'using a detached DOM canvas in the supplementary judge')
      return judge(p)
    },
    { browser, html, js: fixed },
  )
  assert(Object.values(passed).every((group) => Object.values(group).every(Boolean)))
  // Resume the clock from a held last-tick shot by using the real bank control.
  for (const js of [original, fixed]) {
    await play(
      async (p) => {
        await p.evaluate(() =>
          window.replay(299, [
            [0, 'Space'],
            [299, 'Space'],
          ]),
        )
        await p.keyboard.press('v')
        const bright = () => {
          const c = document.getElementById('game')
          const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
          let sum = 0
          for (let i = 1; i < d.length; i += 128) sum += d[i]
          return sum / Math.ceil(d.length / 128)
        }
        await p.waitForTimeout(800)
        const mean = await p.evaluate(bright)
        console.log(engine, 'green mean after resume', mean.toFixed(2))
        assert(js === original ? mean > 210 : mean < 190)
        await p.keyboard.press('Space')
        assert((await p.evaluate(bright)) < 190)
        await p.keyboard.press('r')
        assert((await p.evaluate(bright)) < 190)
      },
      { browser, html, js },
    )
  }
} finally {
  await browser.close()
}
if (!direct) {
  for (const r of rows.slice(1)) {
    const [, , shot, left, held, pixels, gone, clear, after] = r
    assert.equal(held, 1)
    assert.equal(gone, 1)
    assert.equal(clear, Math.max(300, shot + 12))
    assert.equal(left > 0, pixels > 0)
    assert.equal(pixels, after)
  }
  const file = new URL('end.tsv', import.meta.url)
  if (process.argv.includes('--write')) {
    assert.equal(engine, 'chromium')
    writeFileSync(file, rows.map((r) => r.join('\t')).join('\n') + '\n', { flag: 'wx' })
  }
  const recorded = readFileSync(file, 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((x) => x.split('\t'))
  assert.equal(recorded.length, rows.length)
  for (let i = 1; i < rows.length; i++) {
    const key = (r) => r.map((a, j) => (j === 5 || j === 8 ? +a > 0 : String(a)))
    assert.deepEqual(key(recorded[i]), key(rows[i]))
  }
}
