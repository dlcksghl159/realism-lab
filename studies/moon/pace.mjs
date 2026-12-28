/** Real requestAnimationFrame timestamps and game progress. No manual clock. */
import assert from 'node:assert/strict'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import { chromium } from 'playwright'

const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const scratch = fileURLToPath(new URL('../../.local/moon/pace/', import.meta.url))
await mkdir(scratch, { recursive: true })
const url = new URL('moon/?drop=90', base)
const manifest = process.argv.includes('--served')
  ? await (await fetch(new URL('moon/manifest.json', base))).json()
  : JSON.parse(await readFile(new URL('../../docs/moon/manifest.json', import.meta.url)))
const tiers = ['Detail', 'Balanced', 'Light', 'Auto']
const order = [
  [0, 1, 3, 2],
  [1, 2, 0, 3],
  [2, 3, 1, 0],
  [3, 0, 2, 1],
]
const viewport = { width: 1920, height: 1080 }
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
})
const record = {
  browser: browser.version(),
  system: process.platform,
  viewport,
  bundle: manifest.files['moon.js'].sha256,
  fields: ['stamp_us', 'callback_us', 'tick', 'width', 'height', 'tier'],
  rows: [],
}
const preview = process.argv.includes('--preview')
const trace = async (tier, block) => {
  const tab = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' })
  tab.on('pageerror', (e) => console.error(e.message))
  try {
    await tab.addInitScript((quality) => {
      if (location.protocol === 'about:') return
      localStorage.setItem('moonwinder-options-v1', JSON.stringify({ prefs: { quality, sound: false } }))
      let ready = 0,
        canvas,
        active = true
      const data = (window.cadence = { rows: [] })
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) data.hidden = true
      })
      const micro = (n) => Math.round(1000 * n)
      const request = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = function (callback) {
        if (!active || !document.body?.hasAttribute('data-ready')) return request(callback)
        if (!ready) {
          ready = data.ready = micro(performance.now())
          canvas = document.getElementById('surface')
        }
        return request((t) => {
          const start = performance.now()
          callback.call(window, t)
          const elapsed = performance.now() - start
          if (!active) return
          const state = JSON.parse(window.render_game_to_text())
          if (state.failed || state.panel || document.hidden) {
            data.error = 'unexpected state'
            active = false
            return
          }
          data.rows.push([
            micro(t),
            micro(elapsed),
            state.tick,
            canvas.width,
            canvas.height,
            state.quality,
          ])
          if (state.result) {
            data.result = state.result
            data.moons = state.moons
            active = false
          }
        })
      }
    }, tier)
    await tab.goto(url.href, { waitUntil: 'domcontentloaded' })
    // Native timer polling avoids adding a competing animation callback.
    await tab.waitForFunction(
      () => window.cadence?.result || window.cadence?.error || document.body.hasAttribute('data-failed'),
      null,
      { polling: 400, timeout: 155000 },
    )
    const data = await tab.evaluate(() => {
      const gl = document.getElementById('surface').getContext('webgl2')
      const info = gl?.getExtension('WEBGL_debug_renderer_info')
      return {
        ...window.cadence,
        device: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : 'unavailable',
      }
    })
    assert(!data.hidden && !data.error)
    assert.equal(data.result, 'won')
    assert.equal(data.rows.at(-1)[2], 3290)
    assert(data.rows.every((r, i, a) => !i || r[0] > a[i - 1][0]))
    const row = { tier, block, ...data }
    await writeFile(resolve(scratch, block + '-' + tier + '.json'), JSON.stringify(row))
    if (!record.rows.length)
      console.log(
        'Renderer',
        row.device,
        'browser',
        browser.version(),
        'dials',
        JSON.stringify(data.moons),
      )
    const intervals = data.rows
      .slice(1)
      .map((r, i) => (r[0] - data.rows[i][0]) / 1000)
      .sort((a, b) => a - b)
    console.log(
      block,
      tier,
      data.rows.length,
      Math.round(intervals.reduce((s, x) => s + x, 0)),
      'ms',
      intervals[Math.floor(0.95 * intervals.length)],
      'p95',
      intervals.at(-1),
      'max',
      Array.from(new Set(data.rows.map((k) => k[5]))),
    )
    return row
  } finally {
    await tab.close()
  }
}
try {
  for (const [i, block] of (preview ? order.slice(0, 1) : order).entries())
    for (const id of block) {
      const row = await trace(tiers[id], i + 1)
      record.rows.push(row)
      if (preview) break
    }
  if (!preview) {
    const dest = process.argv.includes('--write')
      ? fileURLToPath(new URL('pace-runs.json.gz', import.meta.url))
      : resolve(scratch, 'pace-runs.json.gz')
    await writeFile(dest, gzipSync(JSON.stringify(record) + '\n', { level: 9 }))
  }
} finally {
  await browser.close()
}
