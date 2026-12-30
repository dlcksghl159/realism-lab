/** Stress the shipped HTML and CSS with actual catalog strings. This is a layout
 * fixture, not a gameplay run. The live camera checks use real shutter results. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
import { measureHud } from '../skills/realism-lab/scripts/landmarks.mjs'
import { sizes } from './reed-viewports.mjs'
import { assignments, outcomes } from '../web/reed/requests.mjs'

const subject = new URL('reed/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const read = async (path) =>
  JSON.parse(await readFile(new URL('../web/reed/' + path + '.json', import.meta.url), 'utf8'))
const tags = Object.keys(await read('editions')).filter(
  (lang) => !process.env.LAB_LANGUAGE || lang === process.env.LAB_LANGUAGE,
)
assert.ok(tags.length > 0)
const browser = await openBrowser()
const issues = [],
  overlaps = []
const probes = JSON.parse(
  await readFile(new URL('../studies/reed/field/points.json', import.meta.url), 'utf8'),
)
const prior = process.argv.includes('--prior')
let count = 0
const steps = process.argv.includes('--extra')
  ? JSON.parse(await readFile(new URL('../studies/reed/field/extra.json', import.meta.url), 'utf8'))
  : sizes.filter(
      ([w, h]) =>
        process.argv.includes('--full') ||
        [
          320, 375, 390, 412, 540, 568, 667, 768, 780, 800, 801, 900, 1024, 1280, 1920, 3440, 448,
        ].includes(w),
    )
async function prepare({ words, entries, states, probes }) {
  const id = (k) => document.getElementById(k)
  const ui = {}
  for (const el of document.querySelectorAll('[id]')) ui[el.id] = el
  const text = (k, v) => {
    ui[k].textContent = v
  }
  ui.wait.hidden = true
  document.body.dataset.page = 'camera'
  ui.last.querySelector('img').src =
    'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="9" height="20"/>'
  await ui.last.querySelector('img').decode()
  ui.last.hidden = false
  ui.app.setAttribute('data-still', '')
  ui.timeline.hidden = false
  ui.pause.querySelector('span').textContent = words.resumeShort
  text('how', words.introPad)
  // The largest numeral and the longest saved state appear in different shots.
  text('moment', words.unitTime.replace('{n}', '11.199'))
  text('now', words.paused)
  text('hint', words.openWings)
  const errorTitle = document.createElement('strong')
  const errorBody = document.createTextNode('')
  const tip = ui.feedback
  let current
  function paint(stage) {
    current = stage
    tip.replaceChildren()
    delete tip.dataset.type
    if (stage === 'moving') {
      ui.app.removeAttribute('data-still')
      ui.timeline.hidden = true
      text('now', words.landingPhase)
      text('hint', words.returnPerch)
      ui.pause.querySelector('span').textContent = words.freezeShort
      return
    }
    if (stage === 'paused') {
      ui.app.setAttribute('data-still', '')
      ui.timeline.hidden = false
      ui.pause.querySelector('span').textContent = words.resumeShort
      text('now', words.paused)
      text('hint', words.openWings)
      return
    }
    if (stage === 'idle') {
      text('index', words.note.replace('{n}', '01'))
      text('assignment', words.portrait)
      text('brief', words.portraitBrief)
      return
    }
    if (stage.startsWith('goal/')) {
      const key = stage.slice(5)
      const last = entries[(entries.indexOf(key) + entries.length - 1) % entries.length]
      text('assignment', key === 'study' ? words.study : words[key])
      text('brief', key === 'study' ? words.explore : words[key + 'Brief'])
      tip.dataset.type = 'success'
      text('feedback', words.added.replace('{title}', words[last]))
      return
    }
    tip.dataset.type = 'detail'
    errorTitle.textContent = words[stage]
    errorBody.data = ' ' + (words[stage + 'Hint'] ?? words[stage + 'Tip'])
    tip.replaceChildren(errorTitle, errorBody)
  }
  const checks = [
    '.name',
    '#app button',
    '#lens',
    '#position',
    '#moment',
    '.message',
    '#how',
    '#focal',
  ]
  const all = Array.from(document.querySelectorAll(checks.join(',')))
  const task = document.querySelector('.request')
  const what = (el) => el.id || el.className || el.tagName
  const faults = []
  const flag = (el, problem) => faults.push([current, what(el), problem])
  // Compare actual text runs and opaque controls with the measured shot,
  // including landing contact and both tips on an extended wing.
  const fixed = [
    ...document.querySelectorAll(
      '.name,#last,.tools button,.message,#timeline,.rack button,#lens,#focal,#how',
    ),
  ]
  const labels = [...document.querySelectorAll('#index,#brief,#assignment')]
  function overlay() {
    const range = new Range(),
      results = []
    const shorter = Math.min(innerWidth, innerHeight)
    for (const [at, { goal, points }] of Object.entries(probes)) {
      for (const phase of ['moving', 'paused']) {
        paint(phase)
        text(
          'index',
          goal === 'splash'
            ? words.bonus
            : words.note.replace('{n}', '0' + (entries.indexOf(goal) + 1)),
        )
        text('assignment', words[goal])
        text('brief', words[goal + 'Brief'])
        text(
          'hint',
          words[
            { portrait: 'frameBill', flight: 'lookTip', landing: 'feet', splash: 'atWater' }[goal]
          ],
        )
        if (phase === 'moving')
          text(
            'now',
            goal === 'portrait'
              ? ''
              : words[
                  { flight: 'launchPhase', landing: 'landingPhase', splash: 'risePhase' }[goal]
                ],
          )
        const rects = fixed
          .filter((el) => el.offsetWidth && el.offsetHeight)
          .map((el) => [what(el), el.getBoundingClientRect()])
        for (const el of labels) {
          range.selectNodeContents(el)
          for (const r of range.getClientRects()) if (r.width && r.height) rects.push([el.id, r])
        }
        const landmarks = Object.entries(points).map(([id, [x, y, r]]) => ({
          id,
          x: innerWidth * 0.5 + x * shorter,
          y: innerHeight * 0.5 + y * shorter,
          radius: Math.max(1.5, r * shorter),
        }))
        const controls = rects.map(([id, { left, top, right, bottom }]) => ({
          id,
          rect: [left, top, right, bottom],
        }))
        const report = window.measureHud([0, 0, innerWidth, innerHeight], landmarks, controls, 1)
        if (report.clipped.length)
          throw new Error('Off-screen landmark at ' + at + ' / ' + report.clipped)
        const hits = report.blocked.map(({ target, overlay }) => [target, overlay])
        if (hits.length) results.push([at, phase, hits])
      }
    }
    return results
  }

  function measure() {
    const boxes = []
    const check = (el, save = true) => {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return
      if (
        r.left < -0.55 ||
        r.top < -0.55 ||
        r.right > innerWidth + 0.55 ||
        r.bottom > innerHeight + 0.55
      )
        flag(el, 'outside')
      if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2)
        flag(el, 'overflow ' + (el.scrollWidth - el.clientWidth))
      if (el.matches('button,input')) {
        if (Math.min(r.width, r.height) < 23.5) flag(el, 'under 24')
        if (!el.contains(document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2)))
          flag(el, 'center blocked')
      }
      for (const [other, q] of boxes) {
        const w = Math.min(q.right, r.right) - Math.max(q.left, r.left)
        const h = Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top)
        if (w > 1 && h > 1) flag(el, 'intersects ' + what(other))
      }
      if (save) boxes.push([el, r])
    }
    paint('idle')
    for (const stage of ['moving', 'paused']) {
      paint(stage)
      boxes.length = 0
      for (const el of all) check(el)
      check(task, false)
    }
    // When feedback appears the secondary hint is hidden and the status can shrink.
    for (const stage of [...entries.map((key) => 'goal/' + key), 'goal/study', ...states]) {
      paint(stage)
      check(task, false)
    }
    const results = faults.splice(0)
    return { errors: results, blocked: overlay() }
  }
  window.checkViewport = measure
  // Force web fonts for the modal, error and journal type as well.
  paint('idle')
  for (const modal of [id('languages'), id('manual')]) {
    modal.showModal()
    await document.fonts.ready
    modal.close()
  }
  await document.fonts.ready
}
const entries = assignments.map((a) => a.key)
const states = outcomes
  .filter((k) => !entries.includes(k))
  .concat(['busy', 'lost', 'soundOn', 'silent'])
try {
  for (const fonts of process.argv.includes('--fallback') || process.argv.includes('--full')
    ? [true, false]
    : [true]) {
    const p = await browser.newPage()
    p.setDefaultTimeout(32000)
    await p.addInitScript({ content: 'window.measureHud = (' + measureHud.toString() + ')' })
    await p.route('**/game.js', (r) => r.fulfill({ contentType: 'text/javascript', body: '' }))
    if (!fonts) await p.route(/\.woff2(\?|$)/, (r) => r.abort())
    if (prior)
      await p.route('**/camera.css', (r) =>
        r.fulfill({ contentType: 'text/css', path: 'web/reed/camera.css' }),
      )
    for (const t of tags) {
      const words = await read('field/' + t)
      await p.goto(new URL(t === 'en' ? '' : 'index.' + t + '.html', subject).href)
      assert.equal(await p.locator('html').getAttribute('lang'), t)
      await p.evaluate(prepare, { words, entries, states, probes })
      for (const [width, height] of steps) {
        await p.setViewportSize({ width, height })
        const { errors, blocked } = await p.evaluate(() => window.checkViewport())
        if (errors.length) issues.push([t, width, height, fonts, errors])
        if (blocked.length) overlaps.push([t, width, height, fonts, blocked])
        count++
      }
    }
    await p.close()
  }
} finally {
  await browser.close()
}
console.log(
  engine,
  count,
  'language, font and viewport combinations,',
  2 + entries.length + 1 + states.length,
  'scenes each,',
  issues.length,
  'affected layouts',
)
if (process.env.LAB_DUMP)
  await writeFile(process.env.LAB_DUMP, JSON.stringify({ issues, overlaps }))
if (process.argv.includes('--counts')) {
  console.log('engine,sizes,time_ms,goal,phase,trials,' + (prior ? 'prior' : 'shipped'))
  for (const [at, { goal }] of Object.entries(probes)) {
    for (const phase of ['moving', 'paused']) {
      const affected = overlaps.filter((row) =>
        row[4].some(([t, m]) => t === at && m === phase),
      ).length
      console.log([engine, steps.length, at, goal, phase, count, affected].join(','))
    }
  }
}
const misses = overlaps.reduce((n, row) => n + row[4].length, 0)
console.log(
  engine,
  misses,
  'of',
  count * 2 * Object.keys(probes).length,
  'poses with a control or text box on a landmark',
)
if (!prior && overlaps.length) console.log(JSON.stringify(overlaps.slice(0, 3)).slice(0, 635))
if (!prior && issues.length) {
  console.log(JSON.stringify(issues.slice(0, 8)).slice(0, 1140))
  throw Error('Inspect ' + issues.length + ' layouts')
}
if (!prior) assert.equal(misses, 0)
