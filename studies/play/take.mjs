/** Render the web game at fixed presentation times. This records a replay,
 * not the throughput of a browser. Serve docs/ on port 4178 first.
 */
import { strict as assert } from 'node:assert'
import { chromium } from 'playwright'
import { fileURLToPath } from 'node:url'
import { mkdir, writeFile, access, readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const site = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const clean = process.argv.includes('--clean')
const draft = process.argv.includes('--draft')
const resume = process.argv.includes('--resume')
const label = (clean ? 'room' : 'order') + (draft ? '-draft' : '')
const dest = new URL('../../.local/bar-play/takes/' + label + '/', import.meta.url)
await mkdir(dest, { recursive: true })
const hash = (data) => createHash('sha256').update(data).digest('hex')
const w = 1920,
  h = 1080,
  fps = 30
const total = 420
const cuts = [
  // Start frame, view, initial yaw, elevation, yaw per second.
  [0, 0, -0.065, 0.015, 0.043],
  [43, 1, 0.09, 0.012, -0.039],
  [72, 2, -0.12, 0.015, 0.045],
  [150, 3, 0.06, 0.142, -0.034],
  [226, 2, 0.12, 0.043, -0.036],
  [330, 0, 0.22, 0.085, -0.045],
]
const edges = [36, 277]
const draftFrames = [
  0, 35, 36, 41, 44, 59, 73, 98, 151, 180, 225, 228, 275, 277, 278, 280, 295, 301, 330, 418,
]
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
})
try {
  const page = await browser.newPage({
    viewport: { width: w, height: h },
    deviceScaleFactor: 1,
    locale: 'en-US',
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  await page.goto(new URL('play/?check=1', site).href, { timeout: 120000 })
  const manifest = await page.evaluate(async (clean) => {
    await window.advanceTime(0)
    await document.fonts.ready
    const a = window.checkBar.app
    if (clean) window.checkBar.clean()
    const gl = a.renderer.getContext()
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const gpu = gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
    if (!a.quality || a.software) throw Error('Hardware rendering required')
    return { gpu, assets: await (await fetch('manifest.json')).json() }
  }, clean)
  manifest.browser = browser.version()
  const recipe = { w, h, fps, total, cuts, edges, clean, draft, manifest }
  const signature = hash(JSON.stringify(recipe))
  if (resume) assert.equal(signature, (await readFile(new URL('take.sha256', dest), 'utf8')).trim())
  else await writeFile(new URL('take.sha256', dest), signature + '\n')
  const frames = []
  let last = 0
  for (let i = 0; i < total; i++) {
    const name = String(i).padStart(4, '0') + '.jpg'
    const file = new URL(name, dest)
    if (draft && !draftFrames.includes(i) && !edges.includes(i)) continue
    const exists =
      resume &&
      (await access(file).then(
        () => true,
        () => false,
      ))
    if (exists && !edges.includes(i) && i !== total - 1) {
      frames.push({ frame: i, jpg: hash(await readFile(file)) })
      continue
    }
    const [from, camera, yaw, elevation, rate] = cuts.filter((c) => i >= c[0]).at(-1)
    const state = await page.evaluate(
      async (args) => {
        const [ms, edge, index, angle, tilt] = args
        const b = window.checkBar
        b.select(index)
        Object.assign(b.app.status, { angle, tilt })
        if (edge) {
          b.game.update(ms / 1000)
          b.act()
          await window.advanceTime(0)
        } else await window.advanceTime(ms)
        const gl = b.app.renderer.getContext()
        if (gl.isContextLost() || gl.getError() !== 0) throw Error('WebGL error')
        const s = JSON.parse(window.render_game_to_text())
        if (s.paused) throw Error('Tab lost visibility')
        return s
      },
      [((i - last) * 1000) / fps, edges.includes(i), camera, yaw + ((i - from) / fps) * rate, elevation],
    )
    last = i
    if (i > 302) assert(state.pass)
    const data = await page.screenshot({
      path: fileURLToPath(file),
      type: 'jpeg',
      quality: 97,
      animations: 'disabled',
    })
    if (data.byteLength < 125000) throw Error('Check blank frame ' + i)
    frames.push({ frame: i, jpg: hash(data), state })
    if (i % 30 === 0 || edges.includes(i)) console.log(label, i, state.phase, state.ml.toFixed(3))
    assert.deepEqual(errors, [])
  }
  await writeFile(
    new URL('take.json', dest),
    JSON.stringify({ signature, ...recipe, frames }, null, 2) + '\n',
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
