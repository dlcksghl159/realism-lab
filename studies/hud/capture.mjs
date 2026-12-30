/** Export two real views and the geometry under the time control.
 * Run against python tools/serve.py from the repository root.
 * The archived WebPs are illustrations. GPU output can vary. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { measureHud } from '../../skills/realism-lab/scripts/landmarks.mjs'

const folder = new URL('./', import.meta.url)
const url = new URL('reed/index.ko.html?test&sync', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const write = process.argv.includes('--write')
const browser = await chromium.launch(
  process.env.LAB_GPU === '1'
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
)
const sample = { width: 667, height: 375, poses: [], layouts: [] }
const { width, height } = sample
try {
  const p = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 })
  const problems = []
  p.on('pageerror', (err) => problems.push(err.message))
  p.on('console', (m) => {
    if (m.type() === 'warning' && /X4000/.test(m.text())) problems.push(m.text())
  })
  await p.route('**/camera.css', (r) =>
    r.fulfill({ contentType: 'text/css', path: 'web/reed/camera.css' }),
  )
  await p.goto(url.href)
  await p.waitForFunction(() => window.render_game_to_text)
  await p.evaluate(() => document.fonts.ready)
  await p.keyboard.press('p')
  const rect = async () =>
    p.evaluate(() => {
      const { x, y, width, height } = document.getElementById('timeline').getBoundingClientRect()
      return { x, y, width, height }
    })
  sample.layouts.push(await rect())
  await p.evaluate(
    () =>
      new Promise((ok, no) => {
        const l = document.querySelector('link[rel=stylesheet]')
        l.onload = () => ok()
        l.onerror = no
        l.href = 'camera.css?framed'
      }),
  )
  await p.evaluate(() => document.fonts.ready)
  sample.layouts.push(await rect())
  for (const [key, time, part] of [
    ['landing', 9741, 'legs'],
    ['flight', 7580, 'left'],
  ]) {
    await p.keyboard.press('j')
    await p.click('#book button[data-entry="' + key + '"]')
    const pixels = await p.evaluate((time) => {
      const slider = document.getElementById('position')
      slider.value = time
      slider.dispatchEvent(new Event('input'))
      advanceTime(2450)
      const scene = document.getElementById('scene')
      const canvas = document.createElement('canvas')
      canvas.width = scene.width
      canvas.height = scene.height
      canvas.getContext('2d').drawImage(scene, 0, 0)
      document.getElementById('snap').click()
      return canvas.toDataURL('image/webp', 0.92)
    }, time)
    await p.waitForFunction(() => !JSON.parse(render_game_to_text()).storage.active)
    const state = await p.evaluate(() => JSON.parse(render_game_to_text()))
    assert.equal(state.result.key, key)
    assert.equal(Math.round(state.result.time * 1000), time)
    const { metrics: m } = state
    assert.ok(m[part].inside)
    const spot = {
      x: (m[part].x * width) / m.width,
      y: (m[part].y * height) / m.height,
      radius: m[part].r * Math.min(width / m.width, height / m.height),
    }
    const obj = { key, time, ...spot }
    const gaps = sample.layouts.map(
      ({ x, y, width: w, height: h }) =>
        measureHud(
          [0, 0, width, height],
          [{ id: part, ...spot }],
          [{ id: 'bar', rect: [x, y, x + w, y + h] }],
        ).closest.gap,
    )
    console.log(
      key,
      m.width,
      m.height,
      gaps.map((n) => n.toFixed(2)),
    )
    assert.ok(gaps[0] < 0 && gaps[1] > 0)
    sample.poses.push(obj)
    assert.ok(pixels.startsWith('data:image/webp;base64,'))
    if (write)
      await writeFile(new URL(key + '.webp', folder), Buffer.from(pixels.split(',')[1], 'base64'))
  }
  assert.deepEqual(problems, [])
} finally {
  await browser.close()
}
const data = new URL('sample.json', folder)
if (write) await writeFile(data, JSON.stringify(sample, null, 2) + '\n')
else {
  const prior = JSON.parse(await readFile(data, 'utf8'))
  assert.deepEqual(sample.layouts, prior.layouts)
  for (const [i, p] of sample.poses.entries()) {
    const q = prior.poses[i]
    assert.equal(p.key, q.key)
    assert.equal(p.time, q.time)
    for (const k of ['x', 'y', 'radius']) assert.ok(Math.abs(p[k] - q[k]) <= 0.05, k)
  }
}
