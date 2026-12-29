import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { openBrowser, engine } from '../../tests/engines.mjs'
import { kingfisher } from '../../web/reed/actor.mjs'

const cpu = kingfisher()
const suite = [
  ['profile', 1220, 'Portrait', 'seek', 1740],
  ['blink', 1740, 'Mid-blink', 'seek', 1220],
  ['open', 7580, 'In flight', 'seek', 9741],
  ['underwater', 7750, 'Below the surface', 'seek', 7927],
  ['clear', 7927, 'Waterline', 'pan', 0],
  ['landing', 9741, 'Touchdown', 'zoom', 53],
  ['crop', 1220, 'Portrait', 'zoom', 399],
  ['turn', 1220, 'Portrait', 'pan', 0],
  ['rotate', 1220, 'Portrait', 'rotate', 0],
]
const frames = [
  [640, 360],
  [1440, 900],
  [390, 844],
]

function location(frame, point) {
  const { yaw, pitch, fov } = frame.pose
  const degree = Math.PI / 180
  const a = yaw * degree,
    b = pitch * degree,
    d = (frame.height * 0.5) / Math.tan(fov * degree * 0.5)
  const x = point.x,
    y = point.y - 158,
    z = point.z - 1850
  const across = x * Math.cos(a) + z * Math.sin(a)
  const flat = x * Math.sin(a) - z * Math.cos(a)
  const vertical = y * Math.cos(b) + flat * Math.sin(b)
  const depth = flat * Math.cos(b) - y * Math.sin(b)
  return [frame.width * 0.5 + (d * across) / depth, frame.height * 0.5 - (d * vertical) / depth]
}
function check(exposure) {
  const { result, metrics: marks } = exposure
  cpu.step(result.time)
  const points = cpu.markers()
  let worst = 0
  for (const k of ['a', 'b', 'left', 'right']) {
    const [u, v] = location(result, points[k])
    const delta = Math.hypot(u - marks[k].x, v - marks[k].y)
    assert(delta < 0.001, 'projection ' + k + ' ' + delta)
    worst = Math.max(worst, delta)
  }
  return worst
}

// All mutations between A and B execute in the same browser task.
// The copy of A precedes any undrawn commands.
function pair({ id, time, command, value, before }) {
  const by = (k) => document.getElementById(k)
  const canvas = by('scene')
  const report = () => JSON.parse(window.render_game_to_text())
  function set(key, n) {
    by(key).value = n
    by(key).dispatchEvent(new Event('input'))
  }
  function pixels(el) {
    const c = document.createElement('canvas')
    c.width = el.naturalWidth || el.width
    c.height = el.naturalHeight || el.height
    const g = c.getContext('2d', { willReadFrequently: true })
    g.drawImage(el, 0, 0)
    return {
      w: c.width,
      h: c.height,
      data: new Uint32Array(g.getImageData(0, 0, c.width, c.height).data.buffer),
    }
  }
  function changed(a, b) {
    if (a.w !== b.w || a.h !== b.h) return -1
    let delta = 0
    for (let i = 0; i < a.data.length; i++) if (a.data[i] !== b.data[i]) delta++
    return delta
  }
  window.comparePhoto = async (label) => {
    const img = by('last').querySelector('img')
    await img.decode()
    const png = pixels(img)
    return changed(window[label], png)
  }
  canvas.style.width = canvas.style.height = ''
  by('home').click()
  if (!report().grid) by('guides').click()
  if (!report().still) by('pause').click()
  set('position', time)
  window.advanceTime(0)
  if (id === 'underwater' || id === 'clear') {
    by('find').click()
    set('lens', 175)
    window.advanceTime(0)
  }
  const a = report()
  window.refA = pixels(canvas)
  const issue = () => {
    if (command === 'seek') set('position', value)
    if (command === 'zoom') set('lens', value)
    if (command === 'pan') {
      // A held key will shift the next projection.
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
    }
    if (command === 'rotate') {
      canvas.style.width = innerHeight + 'px'
      canvas.style.height = innerWidth + 'px'
    }
  }
  if (before) issue()
  by('snap').click()
  if (!before) issue()
  window.advanceTime(command === 'pan' ? 990 : 0)
  document.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowRight' }))
  const b = report()
  window.refB = pixels(canvas)
  return { a, b, diff: changed(window.refA, window.refB) }
}
function options() {
  return process.argv.includes('--d3d11') || process.env.LAB_GPU === '1'
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }
}
const url = new URL('reed/?test', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const b = await openBrowser(options())
const rows = []
const errors = []
let maximum = 0,
  different = 0
try {
  const preview = process.argv.includes('--quick')
  const page = await b.newPage()
  page.setDefaultTimeout(65000)
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(url.href)
  await page.waitForFunction(() => window.render_game_to_text)
  console.log(engine, b.version())
  await page.waitForTimeout(200)
  console.log('encoder', await page.evaluate(() => JSON.parse(render_game_to_text()).writer))
  const verify = async (key, pose) => {
    await page.waitForFunction(() => !JSON.parse(render_game_to_text()).storage.active)
    const report = await page.evaluate(() => JSON.parse(render_game_to_text()))
    const d = await page.evaluate((k) => window.comparePhoto(k), key)
    assert.equal(d, 0, 'PNG ' + key)
    const r = report.result
    assert.deepEqual([r.width, r.height], pose.buffer)
    assert.equal(r.time, pose.time)
    assert.equal(r.id, pose.frame)
    assert.deepEqual(r.pose, pose.pose)
    maximum = Math.max(maximum, check(report))
    return { report, d }
  }
  for (const [w, h] of preview ? frames.slice(0, 1) : frames) {
    await page.setViewportSize({ width: w, height: h })
    for (const [id, time, headline, command, value] of suite) {
      for (const before of [true, false]) {
        const { a, b: next, diff } = await page.evaluate(pair, { id, time, command, value, before })
        const { report: exposure, d: da } = await verify('refA', a)
        const r = exposure.result,
          m = exposure.metrics
        assert.equal(r.headline, headline, [id, w, h, before, r.headline].join(' '))
        assert.ok(diff !== 0, 'control should change the picture')
        if (id === 'underwater') {
          assert.ok(m.a.inside && m.b.inside)
          assert.equal(m.a.pixels + m.b.pixels, 0)
        }
        if (id === 'open') {
          assert.ok(m.left.pixels || m.right.pixels)
        }
        await page.evaluate(() => {
          document.getElementById('snap').click()
        })
        const { report: other, d: db } = await verify('refB', next)
        if (r.headline !== other.result.headline) different++
        rows.push({
          case: id,
          width: w,
          height: h,
          order: before ? 'input first' : 'shutter first',
          command,
          a: r.headline,
          b: other.result.headline,
          a_error: da,
          b_error: db,
          different_pixels: diff,
          x: m[m.eye].x.toFixed(3),
          y: m[m.eye].y.toFixed(3),
          eye_in: +(m.a.inside || m.b.inside),
          eye_pixels: m[m.eye].pixels,
          eye_fraction: m[m.eye].fraction.toFixed(5),
          tip_l: m.left.pixels,
          tip_r: m.right.pixels,
          legs: m.legs.pixels,
        })
      }
    }
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
const output = process.argv.find((s) => s.endsWith('.csv'))
if (output)
  await writeFile(
    output,
    [Object.keys(rows[0]).join(','), ...rows.map((s) => Object.values(s).join(','))].join('\n') + '\n',
  )
console.log({ pairs: rows.length, photos: rows.length * 2, marks: rows.length * 8, maximum, different })
