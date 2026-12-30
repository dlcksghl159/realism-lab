/** Send the same live input between paints in two matched schedules.
 * Replace only the clock and frame source. Read back the gauge and digits. */
import { gameFor } from '../lookalikes/common.mjs'
import { play } from '../lookalikes/open.mjs'
import { openBrowser, engine } from '../../tests/engines.mjs'
import { finishFlash, keepPace, playableFlight } from '../../web/second/flight.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { html, scripts } = await gameFor('F')
const browser = await openBrowser({ channel: 'chromium' })

function scheduler() {
  let ms = 0,
    pending = []
  Object.defineProperty(window.performance, 'now', { value: () => ms })
  window.requestAnimationFrame = (f) => pending.push(f)
  window.toTime = (t, paint = false) => {
    if (t < ms) throw Error('Time reversal')
    ms = t
    if (paint) {
      const batch = pending
      if (batch.length !== 1) throw Error('Expected one paint')
      pending = []
      for (const run of batch) run(t)
    }
  }
}

function score({ low, high }) {
  const el = document.getElementById('game')
  const surface = Object.assign(document.createElement('canvas'), { width: 780, height: 60 })
  const ctx = surface.getContext('2d', { willReadFrequently: true })
  function crop() {
    ctx.drawImage(el, -320, -568)
    return ctx.getImageData(0, 0, 780, 60).data
  }
  const shown = crop()
  let closest = Infinity,
    tick = 0,
    second = Infinity
  for (let t = low; t <= high; t++) {
    window.replay(360, [
      [0, 'Space'],
      [t, 'Space'],
    ])
    const ref = crop()
    let diff = 0
    for (let i = 0; i < ref.length; i++) if (Math.abs(ref[i] - shown[i]) > 12) diff++
    if (diff < closest) {
      second = closest
      closest = diff
      tick = t
    } else second = Math.min(second, diff)
  }
  if (closest >= 10 || second <= 100)
    throw Error('No unambiguous gauge match ' + [tick, closest, second])
  // Read the number separately. Use every possible even score and no gauge pixels.
  const mark = Object.assign(document.createElement('canvas'), { width: 154, height: 37 }).getContext(
    '2d',
    { willReadFrequently: true },
  )
  mark.font = 'bold 24px Georgia,serif'
  mark.textAlign = 'right'
  mark.fillStyle = '#fff2d4'
  const candidates = []
  for (let n = 0; n <= 100; n += 2) {
    mark.clearRect(0, 0, 154, 37)
    mark.fillText(n + ' / 100', 144, 26)
    const ref = mark.getImageData(0, 0, 154, 37).data
    let wrong = 0
    for (let i = 0; i < 154 * 37; i++) {
      const a = ref[i * 4 + 3]
      if (a > 32 && a < 224) continue
      const j = ((21 + Math.floor(i / 154)) * 780 + 620 + (i % 154)) * 4
      const ink = shown[j] > 205 && shown[j + 1] > 195 && shown[j + 2] > 155
      if (a >= 224 !== ink) wrong++
    }
    candidates.push([wrong, n])
  }
  candidates.sort((a, b) => a[0] - b[0])
  const [[errors, points], [rival]] = candidates
  if (rival <= errors + 10 || points !== Math.max(0, 100 - 2 * Math.abs(192 - tick)))
    throw Error('Check the printed score ' + JSON.stringify(candidates.slice(0, 3)))
  return { tick, closest, second, points }
}

const plans = [
  ['steady', Array(162).fill(20), [995, 1995]],
  ['aligned', Array(162).fill(20), [980, 1980]],
  ['early', Array(162).fill(20), [981, 1981]],
  ['slower', Array(81).fill(40), [995, 1995]],
  ['variable', Array(54).fill([10, 34, 16]).flat(), [995, 1995]],
  ['peak', Array(80).fill(40), [995, 1995]],
]
const rows = [
  [
    'build',
    'plan',
    'control',
    'swaps',
    'last_frame_ms',
    'shot_ms',
    'target',
    'observed',
    'points',
    'closest',
    'runner_up',
  ],
]
const parts = process.argv.includes('--parts')
// Replace one part of the corrected source at a time with its archived counterpart.
const live = (src) => src.slice(src.indexOf('  function live(code)'), src.indexOf('  const controls ='))
const old = live(scripts.clean),
  corrected = live(keepPace(scripts.clean))
assert(old.includes('performance.now()') && corrected.includes('before !== run'))
const onlyCarry = scripts.clean.replace(
  old,
  corrected.replace('Math.round(performance.now() * 1000)', 'performance.now()'),
)
const onlyUnits = keepPace(scripts.clean).replace(
  corrected,
  old.replace('performance.now()', 'Math.round(performance.now() * 1000)'),
)
assert.notEqual(scripts.clean, onlyCarry)
assert.notEqual(keepPace(scripts.clean), onlyUnits)
const builds = parts
  ? [
      ['carry', onlyCarry],
      ['units', onlyUnits],
    ]
  : [
      ['archive', scripts.clean],
      ['flash-only', finishFlash(scripts.clean)],
      ['time-only', keepPace(scripts.clean)],
      ['both', playableFlight(scripts.clean)],
    ]
try {
  for (const [build, source] of builds) {
    const js = '(' + scheduler.toString() + ')();\n' + source
    for (const [plan, intervals, changes] of plans) {
      const action = ['slower', 'aligned', 'variable'].includes(plan) ? 'click' : 'key'
      for (const out of [false, true]) {
        const times = []
        let last = 0
        for (const dt of intervals) {
          last += dt
          times.push([last, true])
        }
        if (out) for (const ms of changes) times.push([ms, false])
        times.sort((a, b) => a[0] - b[0] || Number(b[1]) - Number(a[1]))
        const target = Math.floor((last * 60) / 1000)
        const match = await play(
          async (p) => {
            const press = (code) =>
              action === 'key'
                ? p.keyboard.press(code === 'KeyV' ? 'v' : code)
                : p.locator('[data-code="' + code + '"]').dispatchEvent('click')
            await press('Space')
            async function move(events) {
              await p.evaluate((xs) => {
                for (const [ms, paint] of xs) window.toTime(ms, paint)
              }, events)
            }
            let block = []
            for (const mark of times) {
              block.push(mark)
              if (!mark[1]) {
                await move(block)
                block = []
                await press('KeyV')
              }
            }
            block.push([last + 1, false])
            await move(block)
            await press('Space')
            await move(Array.from({ length: 10 }, (_, i) => [last + 200 * (i + 1), true]))
            return p.evaluate(score, { low: target - 9, high: target + 2 })
          },
          { browser, html, js },
        )
        if (match.tick !== target)
          console.log(engine, build, plan, +out, 'expected', target, 'saw', match.tick)
        rows.push([
          build,
          plan,
          action,
          out ? 2 : 0,
          last,
          last + 1,
          target,
          match.tick,
          match.points,
          match.closest,
          match.second,
        ])
      }
    }
  }
} finally {
  await browser.close()
}
for (const row of rows.slice(1))
  if (['time-only', 'both'].includes(row[0])) assert.equal(row[6], row[7])
console.log(engine, rows.length - 1, 'observations')
const file = new URL(parts ? 'parts.tsv' : 'swaps.tsv', import.meta.url)
if (process.argv.includes('--write')) {
  assert.equal(engine, 'chromium')
  writeFileSync(file, rows.map((r) => r.join('\t')).join('\n') + '\n', { flag: 'wx' })
}
const recorded = readFileSync(file, 'utf8')
  .trim()
  .split(/\r?\n/)
  .map((l) => l.split('\t'))
assert.equal(recorded.length, rows.length)
for (let i = 1; i < rows.length; i++)
  assert.deepEqual(rows[i].map(String).slice(0, 9), recorded[i].slice(0, 9))
