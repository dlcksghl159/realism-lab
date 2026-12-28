import { createHash } from 'node:crypto'
/** Compare first callbacks in new browser processes. The archived measurements
 * are specific to one machine. Normal runs write a new local trace instead. */
import { build } from 'esbuild'
import { chromium } from 'playwright'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { frameStamp } from '../../skills/realism-lab/scripts/frame.mjs'
import { TickQueue } from '../../skills/realism-lab/scripts/ticks.mjs'

const variants = 'ABCD'
const blocks = ['ABDC', 'BCAD', 'CDBA', 'DACB']
const entry = new URL('../../web/moon/', import.meta.url)
const output = fileURLToPath(new URL('../../.local/moon/start/', import.meta.url))
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
await mkdir(output, { recursive: true })
const url = (mode) => new URL('moon/' + (mode === 'west' ? '?drop=90' : ''), base).href

const normalize = 'time = frameStamp(previous, time, previous || performance.now())'
const prepare = 'if (!software) await prepare(view)'
const insertion = "const drop = timing(query.get('drop'))"

async function bundle(code) {
  let content = await readFile(new URL('player.js', entry), 'utf8')
  assert(content.includes(normalize) && content.includes(insertion))
  content = content
    .replace(normalize, '')
    .replace(prepare, '')
    .replace(/^import \{ prepare \} from .+$/m, '')
  if ('BD'.includes(code))
    content = content.replace('input.poll(time)', 'input.poll(time)\n      ' + normalize)
  if ('CD'.includes(code)) {
    content = "import { prepare } from './prepare.js'\n" + content
    content = content.replace(insertion, prepare + '\n  ' + insertion)
  }
  const result = await build({
    stdin: { contents: content, sourcefile: 'player.js', resolveDir: fileURLToPath(entry) },
    format: 'esm',
    write: false,
    bundle: true,
    minify: true,
    loader: { '.glsl': 'text' },
    target: 'es2022',
    legalComments: 'none',
  })
  return result.outputFiles[0].text
}
const viewport = { width: 1920, height: 1080 }
function observer(q) {
  if (location.protocol === 'about:') return
  localStorage.setItem(
    'moonwinder-options-v1',
    JSON.stringify({ prefs: { quality: 'Detail', sound: false } }),
  )
  const trace = (window.startup = { heart: [], log: [] })
  const us = (n) => Math.round(n * 1000)
  const raf = window.requestAnimationFrame.bind(window)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) trace.hidden = true
  })
  function beat() {
    trace.heart.push(us(performance.now()))
    if (!trace.ready) raf(beat)
  }
  beat()
  window.requestAnimationFrame = function (cb) {
    if (!document.body?.hasAttribute('data-ready') || trace.done) return raf(cb)
    if (!trace.ready) trace.ready = us(performance.now())
    return raf((t) => {
      const begin = us(performance.now())
      cb.call(window, t)
      const end = us(performance.now())
      const state = JSON.parse(window.render_game_to_text())
      if (state.failed || state.panel || state.quality !== 2 || document.hidden || state.software)
        trace.error = 'bad state'
      trace.log.push([us(t), begin, end, state.tick])
      if (q === 'west' ? state.tick >= 120 : begin >= trace.ready + 1000000) trace.done = true
    })
  }
}
function trials() {
  const out = []
  for (const lag of [0, 10, 100, 4000])
    for (const fixed of [false, true]) {
      const line = new TickQueue()
      line.advance(50, () => {})
      const saved = line.tick
      let prior = 0,
        elapsed = 50
      const deltas = []
      for (const raw of [8000 - lag, 8017, 8033, 8050, 8067, 8083, 8100]) {
        const t = fixed ? frameStamp(prior, raw, 8000) : raw
        if (prior) elapsed += Math.min(100, t - prior)
        prior = t
        line.advance(elapsed, () => {})
        deltas.push(line.tick - saved)
      }
      out.push({ lag, fixed, deltas })
    }
  return out
}

const sources = Object.fromEntries(
  await Promise.all(Array.from(variants, async (v) => [v, await bundle(v)])),
)
async function visit(mode, key, block, snap = false) {
  const b = await chromium.launch({
    channel: 'chromium',
    args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
  })
  try {
    const p = await b.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: 'no-preference' })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(String(r.status()))
    })
    await p.route('**/moon/moon.js', (r) =>
      r.fulfill({ body: sources[key], contentType: 'text/javascript' }),
    )
    if (!snap) await p.addInitScript(observer, mode)
    else
      await p.addInitScript(() => {
        if (location.protocol === 'about:') return
        localStorage.setItem(
          'moonwinder-options-v1',
          JSON.stringify({ prefs: { quality: 'Detail', sound: false } }),
        )
        const start = setInterval(async () => {
          if (!window.advanceTime) return
          clearInterval(start)
          await window.advanceTime(0)
          window.snapshotReady = true
        }, 0)
      })
    await p.goto(url(mode), { waitUntil: 'domcontentloaded', timeout: 90000 })
    if (snap) {
      await p.waitForFunction(() => window.snapshotReady, null, { polling: 200, timeout: 90000 })
      const state = await p.evaluate(() => JSON.parse(window.render_game_to_text()))
      assert.equal(state.tick, 0)
      assert.equal(state.seconds, 0)
      const image = await p.screenshot({
        path: resolve(output, mode + '-' + key + '.png'),
        animations: 'disabled',
      })
      return createHash('sha256').update(image).digest('hex')
    }
    await p.waitForFunction(
      () => window.startup.done || window.startup.error || document.body.hasAttribute('data-failed'),
      null,
      { polling: 220, timeout: 90000 },
    )
    const info = await p.evaluate(() => {
      const gl = document.getElementById('surface').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      return {
        ...window.startup,
        device: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
        parallel: !!gl.getExtension('KHR_parallel_shader_compile'),
      }
    })
    assert(!info.hidden && !info.error && info.done && info.log.length > 1)
    assert.deepEqual(errors, [])
    const row = { mode, key, block, version: b.version(), ...info }
    await writeFile(resolve(output, [mode, block, key].join('-') + '.json'), JSON.stringify(row))
    const worst = Math.max(...row.heart.slice(1).map((t, i) => t - row.heart[i]))
    console.log(mode, block, key, Math.round(row.ready / 1000), Math.round(worst / 1000), row.log[1][3])
    return row
  } finally {
    await b.close()
  }
}
const stamps = trials()
if (process.argv.includes('--check')) {
  assert(stamps.every((r) => !r.fixed || r.deltas.join() === '0,2,3,6,8,9,12'))
  console.log(
    'Compared',
    blocks.length,
    'orders',
    variants,
    'and',
    stamps.length,
    'stale timestamp cases',
  )
} else {
  const rows = [],
    checks = []
  for (const mode of ['west', 'title'])
    for (const [i, order] of blocks.entries()) {
      for (const key of order) rows.push(await visit(mode, key, i + 1))
    }
  for (const mode of ['west', 'title'])
    for (const key of variants) {
      checks.push({ mode, key, sha256: await visit(mode, key, 0, true) })
    }
  const result = { viewport, stamps, checks, rows }
  const name = process.argv.includes('--write')
    ? fileURLToPath(new URL('start-runs.json.gz', import.meta.url))
    : resolve(output, 'start-runs.json.gz')
  await writeFile(name, gzipSync(JSON.stringify(result) + '\n', { level: 9 }))
  console.log(
    'Matched snapshots',
    checks.map((r) => r.sha256.slice(0, 10)),
  )
}
