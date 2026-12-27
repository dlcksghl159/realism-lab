/** Record an actual keyboard run, then take the other route alongside the first run.
 * Only public controls, the fixed presentation clock, and state readback are used.
 * Serve docs at port 4178. All sound effects go to an offline Web Audio graph.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
const site = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const draft = process.argv.includes('--draft')
const out = new URL('../../.local/route/' + (draft ? 'rushes' : 'takes') + '/', import.meta.url)
await mkdir(out, { recursive: true })
const width = 1920,
  height = 1080,
  fps = 30,
  rate = 48000,
  total = 690
const hash = (b) => createHash('sha256').update(b).digest('hex')
const cue = [
  [980, 'w'],
  [720, '', 'e'],
  [455, 'wd'],
]
const chapters = [
  {
    first: 30,
    path: 'jump',
    button: '#start',
    inputs: [
      ...cue,
      [2130, 'w'],
      [318, 'w', 'Space'],
      [376, 'w'],
      [323, 'wa'],
      [286, 'a'],
      [1670, 'w'],
      [692, 'wd'],
      [1460, '', 'e'],
    ],
  },
  {
    first: 330,
    path: 'bridge',
    button: '#race',
    inputs: [
      ...cue,
      [1130, 'w'],
      [1000, 'wd'],
      [248, 'd'],
      [1090, 'w'],
      [1515, 'a'],
      [1844, 'w'],
      [546, 'wd'],
      [1460, '', 'e'],
    ],
  },
]
// The very same motor and contact graph as the game. The context's clock follows
// the film, so capturing one frame slowly never changes a sound's duration.
function offline({ rate, total, fps }) {
  const c = new OfflineAudioContext(1, (total * rate) / fps, rate)
  window.filmTime = 0
  const proxy = new Proxy(c, {
    get(target, k) {
      if (k === 'currentTime') return window.filmTime
      if (k === 'resume') return async () => {}
      const x = Reflect.get(target, k, target)
      return typeof x === 'function' ? x.bind(target) : x
    },
  })
  window.AudioContext = class {
    constructor() {
      return proxy
    }
  }
  window.dumpEffects = async () => {
    const audio = await c.startRendering()
    const signal = audio.getChannelData(0)
    const bytes = new Uint8Array(signal.buffer)
    const pieces = []
    for (let i = 0; i < bytes.length; i += 24576)
      pieces.push(btoa(String.fromCharCode(...bytes.subarray(i, i + 24576))))
    return pieces.join('')
  }
}
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
})
try {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
    locale: 'en-US',
    reducedMotion: 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.addInitScript(offline, { rate, total, fps })
  await page.goto(new URL('route/?manual', site).href, { timeout: 120000 })
  const manifest = await page.evaluate(async () => {
    await window.advanceTime(0)
    await document.fonts.ready
    const gl = document.querySelector('canvas').getContext('webgl2')
    const gpu = gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
    if (/swiftshader|llvmpipe|software/i.test(gpu)) throw Error('Hardware required')
    return { gpu, assets: await (await fetch('manifest.json')).json() }
  })
  const frames = []
  let held = '',
    j = 0,
    at = 0,
    prev = 0,
    chapter = null,
    last = null
  async function tick(ms) {
    assert(ms >= prev - 1e-5)
    const state = await page.evaluate(
      async ([delta, seconds]) => {
        window.filmTime = seconds
        await window.advanceTime(delta)
        const gl = document.querySelector('canvas').getContext('webgl2')
        if (gl.isContextLost() || gl.getError() !== 0) throw Error('WebGL error')
        return JSON.parse(window.render_game_to_text())
      },
      [Math.max(ms - prev, 0), (chapter?.first || 0) / fps + ms / 1000],
    )
    prev = ms
    return state
  }
  for (let i = 0; i < total; i++) {
    const begin = chapters.find((c) => c.first === i)
    if (begin) {
      assert.equal(held, '')
      chapter = begin
      await page.evaluate((t) => (window.filmTime = t), i / fps)
      await page.click(begin.button)
      await page.mouse.move(0, 0)
      j = at = prev = 0
    }
    const ms = chapter ? ((i - chapter.first) * 1000) / fps : 0
    while (chapter && j < chapter.inputs.length && at <= ms + 1e-6) {
      if (at > prev + 1e-6) await tick(at)
      const [duration, keys, tap] = chapter.inputs[j++]
      for (const k of held) if (!keys.includes(k)) await page.keyboard.up(k)
      for (const k of keys) if (!held.includes(k)) await page.keyboard.down(k)
      if (tap) await page.keyboard.press(tap)
      held = keys
      at += duration
    }
    const state = await tick(ms)
    assert.equal(state.quality, 'full')
    assert.equal(state.falls, 0)
    assert.equal(state.late, 0)
    assert.equal(state.route, null)
    assert.deepEqual(errors, [])
    if (i === 329 || i === total - 1) {
      assert.equal(state.mode, 'result')
      assert.equal(state.crossing, chapter.path)
      assert.equal(state.jumps, chapter.path === 'jump' ? 1 : 0)
      assert.equal(state.ghost, chapter.path === 'bridge')
      assert.equal(Math.round(state.seconds * 120), state.bests[chapter.path])
    }
    if (i % 30 === 0 || i === 329 || i === total - 1)
      console.log(i, state.mode, state.phase, state.crossing, state.seconds.toFixed(3))
    if (draft && i % 15 !== 0 && ![329, 689, 160, 172].includes(i)) continue
    const key = state.mode === 'run' ? null : [state.mode, chapter?.first].join('-')
    const buffer =
      key && last?.key === key
        ? last.bytes
        : await page.screenshot({ type: 'jpeg', quality: 97, animations: 'disabled' })
    last = { key, bytes: buffer }
    assert(buffer.length > 100000)
    await writeFile(new URL(String(i).padStart(4, '0') + '.jpg', out), buffer)
    const {
      mode,
      phase,
      tick: t,
      seconds,
      crossing,
      x,
      y,
      z,
      heading,
      carried,
      jumps,
      ghost,
      camera,
      bests,
    } = state
    frames.push({
      i,
      jpg: hash(buffer),
      mode,
      phase,
      tick: t,
      seconds,
      crossing,
      x,
      y,
      z,
      heading,
      carried,
      jumps,
      ghost,
      camera,
      bests,
    })
  }
  const raw = Buffer.from(await page.evaluate(() => window.dumpEffects()), 'base64')
  assert.equal(raw.length, (4 * rate * total) / fps)
  await writeFile(new URL('effects.f32', out), raw)
  assert.deepEqual(errors, [])
  const recipe = {
    width,
    height,
    rate,
    fps,
    total,
    draft,
    chapters,
    browser: browser.version(),
    manifest,
    script: hash(Buffer.from((await readFile(new URL(import.meta.url), 'utf8')).replace(/\r\n/g, '\n'))),
    sound: hash(raw),
    frames,
  }
  await writeFile(new URL('take.json', out), JSON.stringify(recipe, null, 1) + '\n')
} finally {
  await browser.close()
}
