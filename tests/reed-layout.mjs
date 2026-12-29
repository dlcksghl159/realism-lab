import assert from 'node:assert/strict'
import { engine, openBrowser } from './engines.mjs'

const base = new URL('reed/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const b = await openBrowser(
  process.env.LAB_GPU === '1'
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
)
const sizes = [
  [320, 568],
  [360, 640],
  [375, 667],
  [390, 844],
  [412, 915],
  [480, 720],
  [540, 820],
  [640, 800],
  [768, 1024],
  [810, 1080],
  [1024, 1366],
  [640, 640],
  [740, 740],
  [768, 768],
  [800, 720],
  [800, 640],
  [900, 601],
  [1024, 768],
  [1280, 720],
  [1366, 768],
  [1680, 1050],
  [1920, 1080],
  [2340, 1080],
  [2560, 1440],
  [3440, 1440],
  [568, 320],
  [640, 360],
  [667, 375],
  [740, 360],
  [844, 390],
  [915, 412],
  [932, 430],
  [1024, 530],
  [1280, 560],
  [381, 615],
  [380, 665],
  [600, 330],
  [741, 606],
  [740, 606],
  [780, 605],
  [781, 606],
  [770, 780],
  [620, 640],
  [621, 530],
  [930, 612],
  [1140, 638],
  [448, 448],
  [518, 442],
  [664, 604],
  [601, 600],
  [603, 605],
  [799, 605],
  [801, 606],
  [900, 606],
]
const errors = []
const make = async (path, fonts) => {
  const p = await b.newPage({ viewport: { width: 852, height: 506 } })
  p.setDefaultTimeout(55000)
  p.on('pageerror', (e) => errors.push(e.message))
  if (!fonts) await p.route(/\.woff2(\?|$)/, (r) => r.abort())
  await p.goto(new URL(path, base).href)
  await p.evaluate(() => document.fonts.ready)
  return p
}
const view = (stage) => {
  const $ = (id) => document.querySelector(id)
  const info = [innerWidth, innerHeight, stage]
  const failures = []
  const bench = !!$('#pair')
  const boxes = []
  const check = (names, text = false) => {
    for (const node of document.querySelectorAll(names)) {
      const id = node.id || node.getAttribute('data-study') || node.className || node.tagName
      const r = node.getBoundingClientRect()
      if (!r.width || !r.height) continue
      const fail = (err) => failures.push([...info, id, err])
      if (
        r.x < -0.6 ||
        r.right > innerWidth + 0.6 ||
        r.y < -0.6 ||
        (!bench && r.bottom > innerHeight + 0.6)
      )
        fail('outside')
      if (!text) {
        if (r.width < 23.5 || r.height < 23.5) fail('under 24')
        if (!bench && !node.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)))
          fail('center blocked')
      }
      if (node.clientWidth > 0 && node.scrollWidth > node.clientWidth + 2)
        fail('overflow ' + (node.scrollWidth - node.clientWidth))
      for (const [other, q] of boxes) {
        const w = Math.min(q.right, r.right) - Math.max(q.left, r.left)
        const h = Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top)
        if (w > 1 && h > 1) fail('intersects ' + other + ' ' + Math.round(w) + '×' + Math.round(h))
      }
      boxes.push([id, r])
    }
  }
  if (bench) {
    check('nav button,header a,.adjust button,#amount')
    check('#pair,figcaption,.kicker,#title,#explain,.read,#offline,.fact,footer', true)
  } else {
    check('#app button,#lens,#position')
    check('.name,.request,.message,#moment,#how', true)
  }
  if (document.documentElement.scrollWidth > innerWidth + 1) failures.push([...info, 'page overflow'])
  return failures
}
let count = 0
async function sweep(p, label) {
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    errors.push(...(await p.evaluate(view, label)))
    count++
  }
}
try {
  for (const fonts of [true, false]) {
    const p = await make('?test', fonts)
    await p.waitForFunction(() => window.render_game_to_text)
    const step = (ms) => p.evaluate((ms) => advanceTime(ms), ms)
    const key = (k) => p.keyboard.press(k)
    const settle = () => p.waitForFunction(() => !JSON.parse(render_game_to_text()).storage.active)
    const state = () => p.evaluate(() => JSON.parse(render_game_to_text()))
    await sweep(p, 'open ' + fonts)
    await key('p')
    await step(0)
    await key('Space')
    await settle()
    assert.equal((await state()).goal, 'flight')
    await sweep(p, 'success ' + fonts)
    await step(2351)
    await sweep(p, 'flight ' + fonts)
    await key('j')
    await p.locator('[data-entry="landing"]').click()
    assert.equal((await state()).goal, 'landing')
    assert.equal(await p.innerText('#assignment'), 'Touchdown')
    assert(await p.locator('#brief').isVisible())
    await key('t')
    await step(0)
    assert.equal((await state()).time, 9.69)
    await sweep(p, 'landing ' + fonts)
    await p.evaluate(() => {
      const t = document.getElementById('position')
      t.value = 7750
      t.dispatchEvent(new Event('input'))
      advanceTime(0)
      document.getElementById('find').click()
      advanceTime(0)
      document.getElementById('snap').click()
    })
    await settle()
    assert.equal((await state()).result.headline, 'Below the surface')
    assert(await p.locator('#feedback').isVisible())
    assert(!(await p.locator('#hint').isVisible()))
    await sweep(p, 'miss ' + fonts)
    await p.close()
    const q = await make('bench.html?still#wing', fonts)
    await q.waitForSelector('[data-ready=true]')
    await sweep(q, 'recorded ' + fonts)
    await q.close()
  }
  console.log(engine, count, 'viewport and state combinations', errors.length, 'issues')
  if (errors.length) console.log(errors.slice(0, 26))
  assert.equal(errors.length, 0)
} finally {
  await b.close()
}
