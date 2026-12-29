import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
import { example, parseCSV, traceCSV } from '../web/look/trace.mjs'

const site = new URL('look/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const local = new URL('../skills/realism-lab/scripts/stick.html', import.meta.url)
assert.deepEqual(
  await readFile(local),
  await readFile(new URL('../docs/look/index.html', import.meta.url)),
)
const browser = await openBrowser()
const { equal: eq, deepEqual: same, ok } = assert
const failures = []
async function visit(url, opts = {}) {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 }, ...opts })
  p.setDefaultTimeout(14000)
  p.on('request', (r) => {
    if (
      ![url.href, url.href + 'index.html'].includes(r.url()) &&
      !r.url().startsWith('blob:') &&
      !r.url().startsWith('data:')
    )
      failures.push(r.url().split('?')[0])
  })
  p.on('pageerror', (e) => failures.push(e.message))
  await p.addInitScript(() => {
    window.pads = []
    window.polls = 0
    Object.defineProperty(navigator, 'getGamepads', {
      value: () => {
        window.polls++
        if (!window.pads) throw new Error('denied')
        return window.pads
      },
    })
  })
  await p.goto(url.href)
  await p.waitForFunction(() => document.querySelector('#counter').textContent.includes('720'))
  return p
}
const file = (body) => ({ name: 'not-a-setting.csv', mimeType: 'text/csv', buffer: Buffer.from(body) })
async function walk(url) {
  const p = await visit(url)
  const q = (s) => p.locator(s),
    t = (s) => q(s).textContent(),
    click = (s) => q(s).click(),
    key = (s) => p.keyboard.press(s)
  const input = (id, n) =>
    q(id).evaluate((e, n) => {
      e.value = n
      e.dispatchEvent(new Event('input'))
    }, n)
  const until = (sel, text) =>
    p.waitForFunction(([s, k]) => document.querySelector(s).textContent.includes(k), [sel, text])
  const download = async () => {
    const [f] = await Promise.all([p.waitForEvent('download'), click('#download')])
    const body = await readFile(await f.path(), 'utf8')
    ok(!body.includes('private'))
    return body
  }
  eq(await p.evaluate(() => window.polls), 0)
  eq(
    await q('#input').evaluate((c) => {
      const arr = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
      let n = 0
      for (let i = 0; i < arr.length; i += 4)
        if (arr[i + 1] > 175 && arr[i + 2] > 100 && arr[i] < 150) n++
      return n > 75
    }),
    true,
  )
  await click('#go')
  await p.waitForFunction(
    () =>
      Number(document.querySelector('#point').value) > 2 &&
      Number(document.querySelector('#point').value) < 600,
  )
  await click('#go')
  eq(await q('#go').getAttribute('aria-label'), 'Play path')
  await click('#demo')
  eq(await q('#loupe').getAttribute('aria-pressed'), 'true')
  eq(await q('#point').inputValue(), '43')
  eq(await t('#delta'), 'Error 42.0°')
  eq(await t('#compare tr:nth-child(2) td:first-of-type'), '12')
  await click('.methods [data-map=twice]')
  eq(await t('#processed'), '0.000')
  eq(await t('#delta'), 'Silent')
  eq(await t('#compare [data-map=twice] >> xpath=../../td[1]'), '360')
  await click('#compare [data-map=radial]')
  eq(await t('#delta'), 'Error 0.0°')
  eq(await t('#processed'), '0.092')
  await q('#point').focus()
  await key('Home')
  eq(await t('#counter'), '1 / 360')
  await key('End')
  eq(await t('#counter'), '360 / 360')
  await click('.methods [data-map=cut]')
  ok(await q('#outer').isDisabled())
  ok(await q('#power').isDisabled())
  await click('#reset')
  await input('#inner', 61)
  await input('#outer', 22)
  eq(await t('#inn'), '0.21')
  await input('#inner', 45)
  eq(await t('#outv'), '0.46')
  await click('#reset')
  eq(await t('#inn'), '0.18')
  eq(await t('#pow'), '1.40')
  await click('#help')
  ok(await q('#manual').isVisible())
  await key('Escape')
  await q('#manual').waitFor({ state: 'hidden' })
  await p.waitForFunction(() => document.activeElement.id === 'help')
  await q('#sample').selectOption('ledge')
  eq(await t('#counter'), '21 / 41')
  const csv = await download()
  same(parseCSV(csv), example('ledge'))
  await q('#file').setInputFiles(file(csv))
  await until('#source', 'CSV')
  eq(await t('#counter'), '1 / 41')
  await q('#file').setInputFiles(file('x,y\n1.1,0'))
  await until('#notice', 'per axis')
  eq(await t('#counter'), '1 / 41')
  await q('#file').setInputFiles(file('x,y\n.123,-.875'))
  await until('#counter', '1 / 1')
  ok(await q('#point').isDisabled())
  ok(await q('#go').isDisabled())
  await q('#file').setInputFiles(
    file(traceCSV(example('drift'), { inner: 0.18, outer: 0.94, power: 1 }, 'cut')),
  )
  await until('#counter', '1 / 360')
  await q('#input').focus()
  await key('ArrowDown')
  await key('Shift+ArrowLeft')
  same(parseCSV(await download()), [
    [0, 0],
    [0, 0.01],
    [-0.1, 0.01],
  ])
  await q('#input').scrollIntoViewIfNeeded()
  const r = await q('#input').boundingBox()
  const mid = r.y + r.height * 0.5
  await p.mouse.move(r.x + r.width * 0.5, mid)
  await p.mouse.down()
  await p.mouse.move(r.x + r.width * 0.83, mid, { steps: 12 })
  await p.mouse.up()
  eq(await t('#source'), 'Hand · Drag')
  const points = parseCSV(await download())
  ok(points.length >= 2 && points.at(-1)[0] > 0.72 && points.at(-1)[0] < 0.81)
  ok(await q('#go').isEnabled())
  eq(await p.evaluate(() => window.polls), 0)
  await click('#pad')
  await until('#notice', 'No standard')
  ok(await q('#record').isDisabled())
  await p.evaluate(() => {
    const pad = {
      mapping: 'standard',
      id: 'private name',
      connected: true,
      index: 1,
      axes: [0, 0, -0.25, 0.25],
    }
    window.pads = [
      { ...pad, index: 0, mapping: '' },
      pad,
      null,
      { ...pad, index: 3, axes: [0.5, -0.1, 0.75, 0] },
    ]
  })
  await p.waitForFunction(() => document.querySelector('#port').options.length === 2)
  await click('#record')
  await until('#source', 'Pad 2')
  await p.waitForFunction(() => Number(document.querySelector('#point').max) >= 3)
  await p.evaluate(() => {
    window.pads[1].axes = [0, 0, 0.8, 0]
  })
  await until('#before', '+0.800')
  await p.evaluate(() => {
    window.pads[1] = null
  })
  await until('#notice', 'changed')
  eq(await t('#record'), 'Record')
  const record = parseCSV(await download())
  same(record[0], [-0.25, 0.25])
  same(record.at(-1), [0.8, 0])
  await q('#which').selectOption('0')
  await click('#record')
  await until('#source', 'Pad 4')
  await p.evaluate(() => dispatchEvent(new Event('blur')))
  ok(await q('#live').isHidden())
  same(parseCSV(await download())[0], [0.5, -0.1])
  await p.evaluate(() => {
    window.pads = null
  })
  await click('#pad')
  await until('#notice', 'unavailable')
  ok(await q('#live').isHidden())
  await click('#travel summary')
  ok(await q('#compass').isVisible())
  await p.close()
}
async function layout(url) {
  const p = await visit(url, { hasTouch: true })
  const raw = p.locator('#input')
  await raw.tap()
  eq(await p.locator('#source').textContent(), 'Hand · Drag')
  await p.locator('#sample').selectOption('spiral')
  await p.locator('#travel summary').tap()
  const issues = []
  for (let big of [100, 150, 200]) {
    await p.addStyleTag({ content: 'html{font-size:' + big + '%!important}' })
    for (let [width, height] of [
      [280, 610],
      [320, 565],
      [340, 700],
      [360, 780],
      [375, 667],
      [390, 844],
      [412, 780],
      [430, 920],
      [540, 840],
      [599, 800],
      [621, 816],
      [680, 344],
      [768, 1000],
      [834, 1130],
      [864, 765],
      [865, 1024],
      [1024, 768],
      [1190, 790],
      [1280, 720],
      [1366, 768],
      [1440, 900],
      [1600, 900],
      [1920, 1080],
      [2200, 1260],
    ]) {
      await p.setViewportSize({ width, height })
      const result = await p.evaluate(() => {
        let items = []
        const out = (el) => el.id || el.className || el.tagName
        for (const el of document.querySelectorAll(
          'body,main,button,label,select,h1,h2,table,.row,.plots,figure,figcaption,.coords,.rail,.caption,.comment,nav,p,header,footer,td,th',
        )) {
          if (el.clientWidth === 0 || el.closest('thead')?.getBoundingClientRect().width <= 1) continue
          const r = el.getBoundingClientRect()
          if (r.right > innerWidth + 1 || r.x < -1 || el.scrollWidth > el.clientWidth + 3)
            items.push([
              out(el),
              Math.round(Math.max(r.right - innerWidth, -r.x, el.scrollWidth - el.clientWidth)),
            ])
        }
        return items
      })
      if (result.length) issues.push([width, big, result.slice(0, 9)])
    }
  }

  same(issues, [])
  await p.close()
}
try {
  await walk(local)
  await walk(site)
  await layout(site)
  same(failures, [])
  console.log(
    engine,
    'Stick Check, file and site, no external requests, live changes, CSV, two simulated pads, disconnect, touch and 72 layouts',
  )
} finally {
  await browser.close()
}
