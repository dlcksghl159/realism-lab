/** Capture the actual two views of job one. The only overlay is a pointer for the film. */
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { fps, edits } from './film-cut.mjs'
const url = new URL('line/?map', process.env.LAB_URL || 'http://127.0.0.1:4178/')
assert.ok(['127.0.0.1', 'localhost'].includes(url.hostname))
const preview = !process.argv.includes('--render')
const base = new URL(
  '../../.local/line/film/' + (preview ? 'proof' : 'frames') + '/game/',
  import.meta.url,
)
await mkdir(base, { recursive: true })
const { frames } = edits.find((s) => s.name === 'game')
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--mute-audio'],
})
try {
  const p = await browser.newPage({
    viewport: { width: 1536, height: 864 },
    deviceScaleFactor: 1.25,
    reducedMotion: 'no-preference',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.goto(url.href)
  await p.waitForFunction(() => window.advanceTime)
  const state = (ms) =>
    p.evaluate((delta) => {
      window.advanceTime(delta)
      return JSON.parse(window.render_game_to_text())
    }, ms)
  const start = await state(0)
  assert.equal(start.job, 1)
  assert.equal(start.turns, 0)
  assert.equal(start.view, 'map')
  await p.evaluate(() => document.fonts.ready)
  await p.evaluate(() => {
    const ring = document.createElement('div')
    ring.setAttribute('aria-hidden', 'true')
    ring.id = 'film-tap'
    ring.style.cssText =
      'pointer-events:none;position:fixed;top:0;left:0;border:2px solid #ffedb9;box-shadow:0 0 0 2px #102923bb,0 0 8px #10292399;background:#fff2bb55;z-index:12;border-radius:50%;width:24px;height:24px;opacity:0'
    document.body.append(ring)
  })
  const plan = [
    [53, '[data-lane="1"]'],
    [94, '[data-act=model]'],
    [139, '[data-lane="0"]'],
  ]
  const marks = new Set([0, 40, 59, 81, 97, 138, 142, 198, 285, 367, 488, 539])
  const log = []
  let xy
  for (let f = 0; f < frames; f++) {
    const active = plan.find(([t]) => f >= t - 17 && f < t + 18)
    if (active && f <= active[0]) {
      const { x, y, width, height } = await p.locator(active[1]).boundingBox()
      xy = { x: x + width * (active[1].includes('lane') ? 0.79 : 0.5), y: y + height * 0.5 }
      if (f === active[0] - 17) await p.mouse.move(xy.x, xy.y)
      if (f === active[0]) {
        await p.mouse.click(xy.x, xy.y)
        if (f === 94) await p.waitForSelector('#screen canvas:visible')
      }
    }
    if (active || f === 0 || plan.some(([t]) => f === t + 18)) {
      await p.evaluate(
        ({ xy, dt, show }) => {
          const el = document.querySelector('#film-tap')
          if (!show) {
            el.style.opacity = 0
            return
          }
          const q = dt < 0 ? 1.1 - 0.53 * Math.exp(dt * 0.244) : 0.57 + dt / 8
          el.style.opacity = String(dt < 0 ? Math.min(1, (dt + 17) * 0.098) : 1 - dt / 18)
          el.style.transform = 'translate(' + (xy.x - 12) + 'px,' + (xy.y - 12) + 'px) scale(' + q + ')'
        },
        { xy, show: !!active, dt: f - (active?.[0] ?? 0) },
      )
    }
    const s = await state(f === 0 || f === 139 ? 0 : 1000 / fps)
    log.push([f, s.view, s.from, s.moving?.phase, s.won])
    if (f >= 53 && f < 139) assert.equal(s.from, 'B')
    assert.equal(s.view, f < 94 ? 'map' : 'model')
    if (f >= 139 && f <= 449) assert.ok(s.moving)
    if (f >= 450) assert.ok(s.won)
    if (!preview || marks.has(f)) {
      const name = String(f).padStart(4, '0') + '.png'
      await p.screenshot({ path: fileURLToPath(new URL(name, base)), animations: 'disabled' })
    }
    if (!preview && f % 60 === 0) console.log('frame', f)
  }
  assert.deepEqual(errors, [])
  await writeFile(new URL('events.json', base), JSON.stringify(log) + '\n')
  console.log(
    preview ? 'Proof' : 'Recorded',
    log.filter((s, i) => i === 0 || s.slice(1).join() !== log[i - 1].slice(1).join()),
  )
} finally {
  await browser.close()
}
