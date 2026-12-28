/** Public page, comparison, captions, input archive, recovery and normal-speed boot. */
import { strict as assert } from 'node:assert'
import { readFile } from 'node:fs/promises'
import { engine } from './engines.mjs'
import { launch } from './harbor_driver.mjs'
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const url = (page) => new URL(page, base).href
const browser = await launch()
const errors = []
const sizes = [
  [1520, 920],
  [1128, 700],
  [945, 651],
  [892, 691],
  [768, 1024],
  [660, 780],
  [412, 915],
  [390, 844],
  [360, 740],
  [320, 565],
  [844, 390],
  [640, 360],
  [568, 320],
]
const ctx = await browser.newContext({
  viewport: { width: 1333, height: 785 },
  reducedMotion: 'reduce',
  acceptDownloads: true,
})
async function tab() {
  const p = await ctx.newPage()
  if (process.env.LAB_VERBOSE) {
    p.on('console', (m) => console.log(m.text().slice(0, 120)))
    p.setDefaultTimeout(11000)
    await p.addInitScript(() => {
      for (const e of ['loadedmetadata', 'seeked', 'error', 'pause', 'play', 'stalled', 'canplay'])
        document.addEventListener(
          e,
          (ev) => {
            const el = ev.target
            if (el.tagName === 'VIDEO')
              console.log(
                e,
                el.id,
                el.readyState,
                el.paused,
                el.currentTime,
                el.videoWidth,
                el.videoHeight,
              )
          },
          true,
        )
    })
  }
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' || /SCRIPT ERROR|SHADER ERROR|^ERROR:/.test(m.text()))
      errors.push(m.text().slice(0, 180))
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  return p
}
async function layout(p, items) {
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    await p.evaluate(() => document.fonts.ready)
    const problems = await p.evaluate((items) => {
      const root = document.documentElement
      const bad = []
      if (root.scrollWidth > root.clientWidth + 1)
        bad.push(['document', root.scrollWidth, root.clientWidth])
      for (const el of document.querySelectorAll(items)) {
        const box = el.getBoundingClientRect()
        if (!box.width || !box.height) continue
        if (
          box.left < -1 ||
          box.right > root.clientWidth + 1 ||
          (el.tagName !== 'SELECT' && el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0)
        )
          bad.push([
            el.tagName,
            el.id,
            el.className,
            Math.round(box.left),
            Math.round(box.right),
            el.scrollWidth,
            el.clientWidth,
          ])
      }
      return bad
    }, items)
    assert.deepEqual(problems, [], engine + ' at ' + width + ' ' + JSON.stringify(problems))
  }
  await p.setViewportSize({ width: 1260, height: 770 })
}
async function exerciseStudy() {
  const p = await tab()
  const q = (s) => p.locator(s)
  await p.goto(url('farwater.html'))
  await p.waitForFunction(() => document.querySelector('#late').dataset.state === 'success')
  await layout(
    p,
    'header,main,section,h1,h2,.frames,.study,nav,select,a,button,figure,details,.test,.result',
  )
  assert.equal(await q('#old').getAttribute('data-state'), 'mixed')
  assert.equal(await q('track[kind="captions"]').count(), 2)
  await p.evaluate(() => {
    for (const v of document.querySelectorAll('video')) {
      v.muted = true
      v.textTracks[0].mode = 'showing'
    }
  })
  await q('#posterPlay').click()
  await p.waitForFunction(() => document.querySelector('#movie').currentTime > 0.13)
  for (const [tick, id] of [
    [51, 'movie'],
    [166, 'movie'],
    [296, 'game'],
  ]) {
    if (id === 'game') await q('[data-reel=run]').click()
    const t = (tick + (id === 'game' ? 56 : 792)) / 60
    await q('[data-tick="' + tick + '"]').click()
    await p.waitForFunction(
      ({ id, t }) => {
        const el = document.getElementById(id)
        return (
          !el.seeking &&
          !el.paused &&
          el.readyState >= 2 &&
          el.currentTime > t &&
          el.currentTime < t + 1.75
        )
      },
      { id, t },
    )
    const current = await q('#' + id).evaluate((v) => {
      v.pause()
      return v.currentTime
    })
    await p.waitForFunction((id) => document.getElementById(id).textTracks[0].cues?.length >= 8, id)
    const summary = await q('#' + id).evaluate((v) => [
      v.videoWidth,
      v.videoHeight,
      Math.round(30 * v.duration),
      v.textTracks[0].mode,
    ])
    if (engine === 'webkit') {
      // This port reports the display size during streaming.
      assert(summary[0] >= 320 && Math.abs(summary[0] / summary[1] - 16 / 9) < 0.01)
    } else assert.deepEqual(summary.slice(0, 2), [1920, 1080])
    const count = id === 'game' ? 326 : 768
    assert(Math.abs(summary[2] - count) <= (engine === 'firefox' ? 1 : 0))
    assert.equal(summary[3], 'showing')
    const other = id === 'game' ? 'movie' : 'game'
    const dest = current + (id === 'game' ? 736 : -736) / 60
    await q(id === 'game' ? '[data-reel=film]' : '[data-reel=run]').click()
    await p.waitForFunction(
      ({ other, dest }) => {
        const el = document.getElementById(other)
        return el.paused && !el.seeking && el.readyState >= 2 && Math.abs(el.currentTime - dest) < 0.08
      },
      { other, dest },
    )
    await q(id === 'game' ? '[data-reel=run]' : '[data-reel=film]').click()
  }
  assert.equal(await q('#movieStatus').innerText(), '')
  await q('#game').evaluate((v) => v.pause())
  for (const btn of await q('[data-view]').all()) {
    const name = await btn.getAttribute('data-view')
    await btn.click()
    await p.waitForFunction(
      (name) =>
        document.querySelector('#right').src.endsWith('/' + name + '-b.webp') &&
        !document.querySelector('#wipe').hasAttribute('aria-busy'),
      name,
    )
    const sizes = await q('.wipe img').evaluateAll(async (a) =>
      Promise.all(
        a.map(async (el) => {
          await el.decode()
          return el.naturalWidth
        }),
      ),
    )
    assert.deepEqual(sizes, [1600, 1600])
    await q('#showA').click()
    assert.equal(await q('#split').inputValue(), '100')
    await q('#showB').click()
    assert.equal(await q('#split').inputValue(), '0')
    await q('#splitView').click()
    await q('#split').press('ArrowLeft')
    assert.equal(await q('#split').inputValue(), '49')
    assert.equal(await q('#viewStatus').innerText(), '')
  }
  const link = new URL(p.url())
  assert.equal(link.searchParams.get('view'), 'marker')
  assert.equal(link.searchParams.get('split'), '49')
  await p.reload()
  await p.waitForFunction(
    () =>
      document.querySelector('#left').src.endsWith('marker-a.webp') &&
      document.querySelector('#split').value === '49',
  )
  const totals = await p.evaluate(() => {
    const one = (id) => document.getElementById(id)
    const n = { total: 0, quick: 0, mixed: 0, success: 0 }
    for (const station of one('station').options)
      for (const jump of one('jump').options) {
        one('station').value = station.value
        one('jump').value = jump.value
        one('jump').dispatchEvent(new Event('change'))
        const scrub = one('press')
        for (let i = 0; i <= Number(scrub.max); i++) {
          scrub.value = i
          scrub.dispatchEvent(new Event('input'))
          n.total++
          if (one('fast').dataset.state === 'success') n.quick++
          if (one('old').dataset.state === 'mixed') n.mixed++
          if (one('late').dataset.state === 'success') n.success++
        }
      }
    return n
  })
  assert.deepEqual(totals, { total: 288, quick: 71, mixed: 115, success: 186 })
  await q('#station').selectOption('2')
  await q('#jump').selectOption('-9')
  await q('#press').press('Home')
  assert.match(await q('#context').innerText(), /never in range/)
  await p.reload()
  await p.waitForFunction(() =>
    document.querySelector('#context').textContent.includes('never in range'),
  )
  await p.goto(url('farwater.html#run'))
  assert(await q('#game').isVisible())
  await p.close()
  console.log(engine, sizes.length, 'layouts, paired frames, seeks, captions, timing and shared links')
}
async function shell() {
  const p = await tab()
  const network = []
  p.on('request', (r) => {
    if (/far[.](?:wasm|pck|js)|bundle[.]json/.test(r.url())) network.push(r.url())
  })
  await p.goto(url('harbor/'))
  await layout(p, 'header,footer,section,h1,nav,button,a,.task')
  assert.deepEqual(network, [])
  await p.route('**/bundle.json*', (r) => r.fulfill({ json: {} }))
  await p.locator('#start').click()
  await p.waitForSelector('body.error')
  assert.equal((await p.locator('#start').innerText()).trim(), 'Reload')
  await p.unroute('**/bundle.json*')
  await Promise.all([p.waitForEvent('load'), p.locator('#start').click()])
  assert(!(await p.locator('#start').isDisabled()))
  await p.locator('#start').click()
  await p.waitForSelector('body.in-game,body.error', { timeout: process.env.LAB_URL ? 185000 : 90000 })
  assert.equal(
    await p.locator('body').getAttribute('class'),
    'in-game',
    await p.locator('#load').textContent(),
  )
  assert.equal(await p.evaluate(() => document.activeElement.id), 'canvas')
  assert.equal(await p.evaluate(() => window.realismTrace === undefined), true)
  assert(network.some((u) => u.includes('far.wasm.gz')))
  assert(network.some((u) => u.includes('far.pck.gz')))
  const before = await p.locator('canvas').screenshot()
  await p.keyboard.down('w')
  await p.waitForTimeout(330)
  await p.keyboard.up('w')
  await p.keyboard.press('p')
  await p.waitForTimeout(320)
  assert.notDeepEqual(await p.locator('canvas').screenshot(), before)
  for (const k of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter', 'e', 'e']) {
    await p.keyboard.press(k)
    await p.waitForTimeout(110)
  }
  const request = p.waitForEvent('download', { timeout: 25000 })
  await p.keyboard.press('f')
  const photo = await request
  assert.match(photo.suggestedFilename(), /^Farwater-crane-\d+\.png$/)
  const png = await readFile(await photo.path())
  assert.equal(png.toString('ascii', 1, 4), 'PNG')
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1260, 770])
  await p.close()
  console.log(engine, 'user-initiated load, retry, normal-speed WebGL and photo export')
}
try {
  if (!process.argv.includes('--game')) await exerciseStudy()
  if (!process.argv.includes('--study')) await shell()
  assert.deepEqual(errors.slice(0, 6), [])
} finally {
  if (errors.length) console.error(errors.slice(0, 4))
  await browser.close()
}
