// Live 3D, player interface, measurement tool. The two overlays are drawn in edit.mjs.
// Run from the repository root with tools/serve.py already running.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises'
import { chromium } from 'playwright'
import { install } from './edit.mjs'

const root = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const url = (path) => new URL(path, root).href
const path = '.local/hud-tour'
const motion = path + '/scene'
const geometry = JSON.parse(await readFile(new URL('sample.json', import.meta.url), 'utf8'))
const phrases = JSON.parse(await readFile(new URL('titles.json', import.meta.url), 'utf8'))
const target = process.argv.slice(2).filter((s) => !s.startsWith('--'))
for (const lang of target) assert.ok(Object.hasOwn(phrases, lang), lang)
const languages = target.length ? target : Object.keys(phrases)
const preview = process.argv.includes('--preview')
const noMotion = process.argv.includes('--plates')
const reuse = process.argv.includes('--reuse')
const width = 1920,
  height = 1080,
  fps = 30
const ms = (f) =>
  f < 90
    ? Math.round(9544 + ((9741 - 9544) * f) / 89)
    : Math.round(9741 + ((9970 - 9741) * (f - 510)) / 89)
const frames = 20 * fps
const reel = Array.from({ length: frames }, (_, i) => i).filter((i) => i < 90 || i >= 510)
const boards = new Set([
  10, 60, 114, 145, 186, 205, 230, 263, 290, 320, 347, 370, 407, 431, 456, 490, 538, 582,
])
const errors = []
function watch(p) {
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' || /X4000/.test(m.text())) errors.push(m.text().slice(0, 180))
  })
}
async function game(b, lang, compact) {
  const p = await b.newPage({
    viewport: compact ? { width: geometry.width, height: geometry.height } : { width, height },
    deviceScaleFactor: compact ? 3 : 1,
  })
  watch(p)
  if (compact)
    await p.route('**/camera.css', (r) =>
      r.fulfill({ contentType: 'text/css', path: 'web/reed/camera.css' }),
    )
  await p.goto(url('reed/' + (lang === 'en' ? '' : 'index.' + lang + '.html') + '?test&sync'))
  await p.waitForFunction(() => window.render_game_to_text)
  await p.evaluate(() => document.fonts.ready)
  await p.keyboard.press('p')
  await p.keyboard.press('j')
  await p.click('#book button[data-entry="landing"]')
  await p.mouse.move(0, 0)
  await p.evaluate(() => {
    window.scrub = (t) => {
      const s = document.getElementById('position')
      s.value = t
      s.dispatchEvent(new Event('input'))
      window.advanceTime(0)
      return Math.round(JSON.parse(window.render_game_to_text()).time * 1000)
    }
    window.scrub(9741)
    window.advanceTime(2450)
  })
  return p
}
async function recordMotion(b) {
  const p = await game(b, 'en', false)
  await p.addStyleTag({ content: '#app > :not(#scene){visibility:hidden!important}' })
  assert.deepEqual(await p.evaluate(() => JSON.parse(render_game_to_text()).buffer), [
    width,
    height,
  ])
  for (const i of reel) {
    if (preview && !boards.has(i)) continue
    const t = ms(i)
    assert.equal(await p.evaluate((t) => scrub(t), t), t)
    await p.screenshot({ path: motion + '/' + i + '.png' })
    if (i % 30 === 0) console.log('Reedlight', i, t)
  }
  await p.close()
}
async function screenPair(b, lang) {
  const p = await game(b, lang, true)
  const pair = []
  let bottom = 0
  for (let i = 0; i < 2; i++) {
    if (i)
      await p.evaluate(
        () =>
          new Promise((ok, no) => {
            const css = document.querySelector('link[rel=stylesheet]')
            css.onload = () => ok()
            css.onerror = no
            css.href = 'camera.css?framed'
          }),
      )
    await p.evaluate(() => document.fonts.ready)
    const frame = await p.evaluate(() => JSON.parse(render_game_to_text()))
    assert.equal(frame.language, lang)
    assert.equal(frame.time, 9.741)
    const measured = await p.locator('#timeline').boundingBox()
    assert.deepEqual(measured, geometry.layouts[i])
    const brief = await p.locator('#brief').boundingBox()
    bottom = Math.max(bottom, brief.y + brief.height)
    pair.push(await p.screenshot())
  }
  await p.close()
  const y = Math.max(531, Math.ceil(((bottom + 7) * height) / geometry.height))
  assert.ok(y + 166 < height * 0.72, lang + ' has no free space for annotation')
  return { pair, y }
}
async function desk(b, lang) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 })
  watch(p)
  await p.goto(url('hud/#' + lang))
  await p.waitForFunction(() => document.getElementById('gap').textContent)
  await p.evaluate(() => document.fonts.ready)
  assert.equal(await p.locator('html').getAttribute('lang'), lang)
  const captures = []
  const tabs = ['#b', '#frames button:nth-child(2)', '#a', '#b', '#frames button:first-child']
  const values = [-11.41, 10.65, 51.21, -4.88, 51.21, 10.65]
  const taps = []
  for (let i = 0; i <= tabs.length; i++) {
    const n = await p.locator('#gap').textContent()
    assert.equal(+n.replace('−', '-').replace(',', '.'), values[i])
    const caption = await p.locator('#grade').textContent()
    await p.mouse.move(0, 0)
    captures.push({ status: caption, value: n, shot: await p.screenshot() })
    if (i === tabs.length) break
    const el = p.locator(tabs[i]),
      r = await el.boundingBox()
    assert.ok(r.y + r.height < 720)
    const x = r.x + r.width * 0.68,
      y = r.y + r.height * 0.4
    taps.push([x * 1.5, y * 1.5])
    await p.mouse.click(x, y)
  }
  const stage = await p.locator('#canvas').boundingBox()
  await p.close()
  return { captures, taps, stage }
}
async function edit(b, lang, { pair, y }, { captures, taps, stage }) {
  const p = await b.newPage({ viewport: { width, height } })
  watch(p)
  const base = url('hud/tour.html')
  await p.route(base, (r) =>
    r.fulfill({
      contentType: 'text/html; charset=utf-8',
      body:
        '<!doctype html><html lang="' +
        lang +
        '"><meta charset="utf-8"><canvas width="1920" height="1080"></canvas></html>',
    }),
  )
  await p.goto(base)
  const src = (buffer) => 'data:image/png;base64,' + buffer.toString('base64')
  await p.evaluate(install, {
    shots: [...pair, ...captures.map((s) => s.shot)].map(src),
    y,
    grades: captures.slice(0, 2).map(({ status, value }) => ({ status, value })),
    taps,
    stage,
    lang,
    words: phrases[lang],
    geometry,
  })
  const name = lang === 'en' ? 'hud' : 'hud.' + lang
  const output = path + '/' + name + '.mp4'
  let ff, done
  if (!preview) {
    ff = spawn(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-nostdin',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(fps),
        '-vcodec',
        'png',
        '-i',
        'pipe:0',
        '-vf',
        'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1',
        '-c:v',
        'libx264',
        '-crf',
        '21',
        '-preset',
        'slow',
        '-pix_fmt',
        'yuv420p',
        '-color_primaries',
        'bt709',
        '-colorspace',
        'bt709',
        '-color_trc',
        'bt709',
        '-movflags',
        '+faststart',
        '-an',
        '-map_metadata',
        '-1',
        output,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true },
    )
    done = once(ff, 'close')
  }
  try {
    let last
    for (let i = 0; i < frames; i++) {
      if (preview && !boards.has(i)) continue
      const motionData = i < 90 || i >= 510 ? src(await readFile(motion + '/' + i + '.png')) : null
      const png = await p.evaluate(([i, r]) => compose(i, r), [i, motionData])
      if (png) last = Buffer.from(png.split(',')[1], 'base64')
      if (boards.has(i)) await writeFile(path + '/' + name + '-' + i + '.png', last)
      if (ff && !ff.stdin.write(last)) await once(ff.stdin, 'drain')
    }
  } finally {
    if (ff) ff.stdin.end()
    await p.close()
  }
  if (ff) {
    assert.equal((await done)[0], 0)
    console.log(name, (await stat(output)).size, 'bytes')
  }
}
const browser = await chromium.launch(
  process.env.LAB_GPU === '1'
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
)
try {
  await mkdir(motion, { recursive: true })
  if (!reuse && !noMotion) await recordMotion(browser)
  for (const lang of languages) {
    const pair = await screenPair(browser, lang),
      tool = await desk(browser, lang)
    console.log(lang, 'verified player HUD and six views of the tool')
    if (!noMotion) await edit(browser, lang, pair, tool)
    assert.deepEqual(errors, [])
  }
} finally {
  await browser.close()
}
