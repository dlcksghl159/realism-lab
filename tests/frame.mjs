/** Exercise local-only and deployed copies without sending an image to a server. */
import { strict as assert } from 'node:assert'
import { readFile } from 'node:fs/promises'
import { openBrowser, engine } from './engines.mjs'
const b = await openBrowser()
const root = new URL('frame/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const local = new URL('../skills/realism-lab/scripts/frame.html', import.meta.url)
const errors = []
const assets = await Promise.all(
  [0, 1, 2].map((i) => readFile(new URL('../studies/frame/roof-' + i + '.png', import.meta.url))),
)
const fixture = (i = 1) => ({
  name: 'private-name-' + i + '.png',
  mimeType: 'image/png',
  buffer: assets[i],
})
async function start(url, extra = {}) {
  const p = await b.newPage({ viewport: { width: 1366, height: 768 }, ...extra })
  p.setDefaultTimeout(12000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => {
    if (!r.isNavigationRequest() && !r.url().startsWith('blob:') && !r.url().startsWith('data:'))
      errors.push(r.url().slice(0, 150))
  })
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url().slice(0, 110))
  })
  await p.goto(url.href)
  await p.waitForFunction(() => document.querySelector('#ratio').textContent === '15.55')
  return p
}
const layout = async (p) => {
  const result = await p.evaluate(() => {
    const root = document.documentElement
    const bad = []
    if (root.scrollWidth > root.clientWidth + 1)
      bad.push('page overflow ' + innerWidth + '/' + root.scrollWidth)
    for (const el of document.querySelectorAll('button,input,select,canvas,summary')) {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) continue
      if (r.x < -1 || r.right > root.clientWidth + 1 || r.y + scrollY < -1)
        bad.push(el.tagName + ' ' + el.id + ' at ' + r.x + ' to ' + r.right)
      if (el.tagName === 'BUTTON' && r.height < 32) bad.push('small ' + el.id)
    }
    const view = document.querySelector('#image').getBoundingClientRect()
    const mat = document.querySelector('#mat').getBoundingClientRect()
    if (
      view.left < mat.left - 1 ||
      view.right > mat.right + 1 ||
      view.bottom > mat.bottom + 1 ||
      view.top < mat.top - 1
    )
      bad.push('clipped')
    return bad
  })
  assert.deepEqual(result, [])
}
async function check(url) {
  const p = await start(url)
  const ratio = () => p.locator('#ratio').textContent()
  const coord = () => p.locator('#cx').inputValue()
  const set = (files) => p.locator('#files').setInputFiles(files)
  const click = (q) => p.locator(q).click()
  const tab = (i) => click('#tabs button:nth-child(' + (i + 1) + ')')
  for (let i = 0; i < 3; i++) {
    await tab(i)
    const mismatch = await p.evaluate(async (str) => {
      const src = document.querySelector('#image')
      const ref = document.createElement('canvas')
      ref.width = 320
      ref.height = 180
      const img = new Image()
      img.src = 'data:image/png;base64,' + str
      await img.decode()
      ref.getContext('2d').drawImage(img, 0, 0)
      const get = (c) => c.getContext('2d').getImageData(0, 0, 320, 180).data
      const a = get(src),
        b = get(ref)
      return a.reduce((s, x, j) => s + (x !== b[j] ? 1 : 0), 0)
    }, assets[i].toString('base64'))
    assert.equal(mismatch, 0)
    assert.equal(await ratio(), i ? '15.55' : '1.58')
  }
  await tab(1)
  await click('[data-half="1"]')
  for (let [i, r] of ['4.83', '1.00', '3.61', '1.00'].entries()) {
    await p.selectOption('#phase', String(i))
    assert.equal(await ratio(), r)
  }
  assert.match(await p.locator('#context').textContent(), /share/)
  for (const mode of ['blur', 'gray', 'four', 'color']) {
    await click('[data-view="' + mode + '"]')
    assert.equal(await ratio(), '1.00')
  }
  await p.selectOption('#phase', '0')
  await click('[data-half="0"]')
  await click('#b')
  await p.locator('#loupe').focus()
  await p.keyboard.press('ArrowLeft')
  assert.equal(await ratio(), '1.00')
  await p.keyboard.press('Shift+ArrowRight')
  assert.equal(await coord(), '221')
  await p.fill('#cx', '9999')
  await p.keyboard.press('Enter')
  assert.equal(await coord(), '319')
  await p.fill('#cy', '-3')
  await p.keyboard.press('Tab')
  assert.equal(await p.locator('#cy').inputValue(), '0')
  await click('#a')
  await click('#pins')
  assert.ok(await p.isVisible('#markers'))
  await set([fixture(0), fixture(1)])
  await p.waitForFunction(() => document.querySelector('#name').textContent.endsWith('-0.png'))
  for (const [k, n] of [
    ['cx', '211'],
    ['cy', '76'],
  ]) {
    await p.fill('#' + k, n)
    await p.keyboard.press('Tab')
  }
  await click('#b')
  for (const [k, n] of [
    ['cx', '212'],
    ['cy', '76'],
  ]) {
    await p.fill('#' + k, n)
    await p.keyboard.press('Tab')
  }
  assert.equal(await ratio(), '1.58')
  await tab(1)
  assert.equal(await ratio(), '15.55')
  const [download] = await Promise.all([p.waitForEvent('download'), click('#save')])
  const data = await readFile(await download.path(), 'utf8')
  assert.ok(!data.includes('private-name') && data.length < 2048)
  const j = JSON.parse(data)
  assert.equal(j.example, false)
  assert.equal(j.slot, 2)
  assert.equal(j.view.pixels[0].hex, '#FFF3C2')
  assert.equal(j.source.pixels[1].hex, '#1A1732')
  assert.equal(j.source.ratio.toFixed(2), '15.55')
  assert.deepEqual(j.view, j.source)
  await set([fixture(), fixture(), fixture()])
  await p.waitForFunction(() => document.querySelector('#load').textContent.includes('one or two'))
  await set([{ ...fixture(), buffer: Buffer.from('no image') }])
  await p.waitForFunction(() => document.querySelector('#load').textContent.includes('Could not read'))
  assert.equal(await ratio(), '15.55')
  await set([{ ...fixture(), mimeType: 'image/svg+xml' }])
  await p.waitForFunction(() => document.querySelector('#load').textContent.includes('Choose PNG'))
  await set([fixture(1), fixture(2)])
  await p.waitForFunction(() => document.querySelector('#load').textContent === '')
  await set([fixture(0)])
  await p.waitForFunction(() => document.querySelector('#tabs').hidden)
  assert.equal(await p.locator('#name').textContent(), 'private-name-0.png')
  await click('#reset')
  await p.waitForFunction(() => document.querySelector('#name').textContent === 'Rooftop Post')
  await click('[data-half="1"]')
  await click('summary')
  for (const [width, height] of [
    [320, 564],
    [360, 760],
    [390, 810],
    [610, 800],
    [700, 430],
    [861, 650],
    [1000, 720],
    [1220, 668],
    [1400, 900],
    [2096, 984],
  ]) {
    await p.setViewportSize({ width, height })
    await p.evaluate(
      () => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok()))),
    )
    await layout(p)
  }
  await p.close()
}
try {
  for (const url of [local, root]) await check(url)
  const p = await start(root, { hasTouch: true, viewport: { width: 370, height: 700 } })
  const r = await p.locator('#image').boundingBox()
  await p.touchscreen.tap(r.x + r.width * 0.5, r.y + r.height * 0.5)
  assert.ok(Math.abs(Number(await p.locator('#cx').inputValue()) - 160) <= 2)
  assert.ok(Math.abs(Number(await p.locator('#cy').inputValue()) - 90) <= 2)
  await p.locator('#loupe').tap()
  await layout(p)
  await p.close()
  assert.deepEqual(errors, [])
  console.log(
    engine,
    'Frame Check in file and site modes, 3 reference captures, 10 sizes, 4 phases, touch, errors, export and request log',
  )
} finally {
  await b.close()
}
