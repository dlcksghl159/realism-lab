import assert from 'node:assert/strict'
import { engine, openBrowser } from './engines.mjs'
const base = new URL('reed/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const b = await openBrowser(
  process.env.LAB_GPU === '1'
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
)
const errors = []
const keys = ['plumage', 'shine', 'lens', 'water', 'wing']
async function launch(url, init = () => {}, settings = {}) {
  const p = await b.newPage({ viewport: { width: 896, height: 634 }, ...settings })
  p.setDefaultTimeout(45000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 200))
  })
  await p.addInitScript(init)
  await p.goto(new URL(url, base).href)
  return p
}
async function seen(p, key, mode) {
  await p.waitForFunction(
    ([k, m]) => {
      const d = document.body.dataset
      return d.ready === 'true' && d.view === k && d.mode === m
    },
    [key, mode],
  )
  assert.equal(await p.locator('[data-study][aria-pressed="true"]').getAttribute('data-study'), key)
  assert.equal(await p.locator('#line').isVisible(), true)
  assert.equal(await p.locator('#run').isVisible(), mode === 'live')
  assert.equal(await p.locator('#offline').isVisible(), mode === 'recorded')
  assert.equal(await p.locator('#loading').isVisible(), false)
  const paper = await p.locator('#paper').getAttribute('href')
  const file = ['light', 'light', 'layers', 'lens', 'shape'][keys.indexOf(key)]
  assert(paper.endsWith('/studies/reed/' + file + '.md'))
  if (mode === 'recorded') {
    assert.deepEqual(
      await p
        .locator('#prints img')
        .evaluateAll((list) =>
          list.map((x) => [x.getAttribute('src'), x.naturalWidth, x.naturalHeight]),
        ),
      ['right', 'left'].map((s) => ['frames/' + key + '-' + s + '.webp', 1440, 900]),
    )
  }
}
async function drag(p) {
  const line = p.locator('#line')
  await line.focus()
  await line.press('Home')
  assert.equal(await line.inputValue(), '0')
  await line.press('ArrowRight')
  assert.equal(await line.inputValue(), '0.5')
  await line.press('End')
  assert.equal(await line.inputValue(), '100')
  await line.scrollIntoViewIfNeeded()
  const box = await line.boundingBox()
  await p.mouse.move(box.x + box.width * 0.8, box.y + box.height * 0.43)
  await p.mouse.down()
  await p.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.43, { steps: 5 })
  await p.mouse.up()
  assert(Math.abs(Number(await line.inputValue()) - 30) < 4, await line.inputValue())
  const info = await line.getAttribute('aria-valuetext')
  for (const id of ['lhs', 'rhs']) assert(info.includes(await p.innerText('#' + id)))
}
const tick = (p) =>
  p.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
  )
const diff = (p) =>
  p.evaluate(() => {
    const read = (id) => {
      const canvas = document.createElement('canvas')
      canvas.width = 320
      canvas.height = 200
      const ctx = canvas.getContext('2d')
      ctx.drawImage(document.getElementById(id), 0, 0, 320, 200)
      return ctx.getImageData(0, 0, 320, 200).data
    }
    const left = read('before'),
      right = read('after')
    let hits = 0
    for (let i = 0; i < left.length; i += 4)
      if (Math.max(...[0, 1, 2].map((c) => Math.abs(left[i + c] - right[i + c]))) >= 2) hits++
    return hits
  })
try {
  const p = await launch('bench.html#wing')
  await seen(p, 'wing', 'live')
  await drag(p)
  const counts = {}
  for (const key of keys) {
    await p.locator('[data-study="' + key + '"]').click()
    await seen(p, key, 'live')
    await tick(p)
    const n = await diff(p)
    assert(n > 20, key + ' has only ' + n + ' changed samples')
    counts[key] = n
    const zoom = p.locator('#zoom'),
      amount = p.locator('#amount')
    const old = await zoom.textContent()
    await zoom.click()
    await tick(p)
    assert.notEqual(await zoom.textContent(), old)
    const init = await amount.inputValue()
    await amount.press('ArrowRight')
    await tick(p)
    assert.notEqual(await amount.inputValue(), init)
    const run = p.locator('#run')
    await run.click()
    await p.waitForFunction(
      (v) => document.getElementById('amount').value !== v,
      await amount.inputValue(),
    )
    await run.click()
    await tick(p)
    assert(!/Pause/.test(await run.textContent()))
  }
  await p.evaluate(() => {
    location.hash = '#lens'
  })
  await seen(p, 'lens', 'live')
  await p.setViewportSize({ width: 375, height: 667 })
  await tick(p)
  await drag(p)
  assert((await diff(p)) > 20)
  const lost = await p.evaluate(() => {
    const ext = document.getElementById('after').getContext('webgl2').getExtension('WEBGL_lose_context')
    if (ext) ext.loseContext()
    return !!ext
  })
  if (lost) await seen(p, 'lens', 'recorded')
  await p.close()
  const block = () => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      if (kind === 'webgl2') return null
      return get.call(this, kind, ...args)
    }
  }
  const q = await launch('./', block, { viewport: { width: 390, height: 844 } })
  await q.waitForSelector('body[data-page="unavailable"] #fallback')
  await q.locator('#fallback').click()
  await seen(q, 'wing', 'recorded')
  await drag(q)
  for (const key of keys) {
    await q.locator('[data-study="' + key + '"]').click()
    await seen(q, key, 'recorded')
  }
  await q.evaluate(() => {
    for (const key of ['lens', 'wing', 'water', 'shine', 'plumage'])
      document.querySelector('[data-study="' + key + '"]').click()
  })
  await seen(q, 'plumage', 'recorded')
  await q.close()
  const plain = await b.newPage({ javaScriptEnabled: false })
  await plain.goto(new URL('bench.html', base).href)
  assert(await plain.locator('.backup img').isVisible())
  assert.equal(await plain.locator('nav').isVisible(), false)
  await plain.close()
  assert.deepEqual(errors, [])
  console.log(engine, { counts, lost }, 'slider, light, zoom, dive, landing and recorded views')
} finally {
  await b.close()
}
