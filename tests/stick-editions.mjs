import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
import { bytes, parseCSV, traceCSV } from '../web/look/trace.mjs'

const site = new URL('look/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const local = new URL('../skills/realism-lab/scripts/stick.html', import.meta.url)
const tags = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'es', 'pt-BR', 'de', 'fr']
const words = {}
for (const tag of tags) {
  const file = new URL('../web/look/i18n/' + tag + '.json', import.meta.url)
  words[tag] = JSON.parse(await readFile(file, 'utf8'))
}
const failures = []
const layouts = [
  [280, 100],
  [280, 200],
  [320, 200],
  [360, 100],
  [412, 150],
  [540, 200],
  [768, 100],
  [865, 100],
  [1024, 150],
  [1366, 100],
  [1920, 200],
]
function overflow() {
  const issues = []
  const selectors =
    'body,main,header,nav,footer,section,button,label,select,h1,h2,p,dialog,pre,' +
    'figure,figcaption,table,td,th,.row,.rail,.coords,.language,#compass,.heads'
  for (const el of document.querySelectorAll(selectors)) {
    if (!el.clientWidth || el.closest('thead')?.getBoundingClientRect().width <= 1) continue
    const rect = el.getBoundingClientRect()
    if (rect.right > innerWidth + 1 || rect.x < -1 || el.scrollWidth > el.clientWidth + 3)
      issues.push(el.id || el.className || el.tagName)
  }
  // A native select can truncate the option text without increasing scrollWidth.
  const sample = document.getElementById('sample')
  const style = getComputedStyle(sample)
  const available = sample.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
  const ctx = document.createElement('canvas').getContext('2d')
  ctx.font = style.font
  if ([...sample.options].some((opt) => ctx.measureText(opt.text).width > available))
    issues.push('sample text')
  return issues
}
function labels(w) {
  const issues = []
  const check = (el, actual, expected) => {
    if (!expected || actual !== expected) issues.push([el.id || el.tagName, actual, expected])
  }
  for (const el of document.querySelectorAll('[data-label]'))
    check(el, el.getAttribute('aria-label'), w[el.dataset.label])
  for (const el of document.querySelectorAll('[data-t], [data-map]'))
    check(el, el.textContent, w[el.dataset.t || el.dataset.map])
  for (const el of document.querySelectorAll('[data-manual]')) {
    const text = w[el.dataset.manual].replace(/\{(\w+)\}/g, (_, k) => (k === 'header' ? 'x,y' : w[k]))
    check(el, el.textContent, text)
  }
  for (const row of document.querySelectorAll('#compare tr'))
    row.querySelectorAll('td').forEach((el, i) =>
      check(el, el.dataset.name, [w.silent, w.maxError, w.peak][i]),
    )
  return issues
}

const browser = await openBrowser()
async function verify(url) {
  const p = await browser.newPage({ locale: 'ko-KR' })
  p.setDefaultTimeout(10000)
  p.on('pageerror', (e) => failures.push(e.message))
  p.on('request', (r) => {
    const path = r.url().split('#')[0]
    if (![url.href, url.href + 'index.html'].includes(path) && !/^(blob|data):/.test(path))
      failures.push(path)
  })
  await p.addInitScript(() => {
    window.pads = []
    Object.defineProperty(navigator, 'getGamepads', { value: () => window.pads })
  })
  const q = (sel) => p.locator(sel)
  const text = (sel) => q(sel).textContent()
  const change = (tag) => q('#lang').selectOption(tag)
  const status = (expected) =>
    p.waitForFunction((s) => document.getElementById('notice').textContent === s, expected)
  const visit = async (fragment = '') => {
    // Force a fresh document, even when only the fragment changes.
    await p.goto('data:text/html,reset')
    await p.goto(url.href + fragment)
  }
  await visit()
  assert.equal(await q('html').getAttribute('lang'), 'en')
  assert.equal(await q('#sample').inputValue(), 'spiral')
  assert.deepEqual(await q('#lang option').evaluateAll((els) => els.map((e) => e.lang)), tags)
  for (const tag of tags) {
    const w = words[tag]
    const hash = '#' + (tag === 'en' ? '' : tag + '/') + 'fine/42'
    await visit(hash)
    assert.equal(await q('#lang').inputValue(), tag)
    assert.equal(await q('html').getAttribute('lang'), tag)
    assert.equal(await text('#counter'), '43 / 360')
    assert.equal(await text('#source'), w.sample + ' · ' + w.circle)
    assert.equal(await text('#prompt'), w.circlePrompt)
    assert.equal(await text('#explain'), w.axesDescription)
    assert.equal(await q('#go').getAttribute('aria-label'), w.play)
    const angle = new Intl.NumberFormat(tag, { minimumFractionDigits: 1 }).format(42) + '°'
    assert.equal(await text('#delta'), w.error.replace('{angle}', angle))
    const reading = w.readingText
      .replace('{current}', '43')
      .replace('{count}', '360')
      .replace('{input}', await text('#before'))
      .replace('{output}', await text('#after'))
    assert.equal(await q('#point').getAttribute('aria-valuetext'), reading)
    assert.deepEqual(await p.evaluate(labels, w), [], tag)
    await change(tag === 'ko' ? 'en' : 'ko')
    assert.equal(new URL(p.url()).hash, tag === 'ko' ? '#fine/42' : '#ko/fine/42')
    await change(tag)
    assert.equal(await text('#counter'), '43 / 360')
    assert.equal(new URL(p.url()).hash, hash)
    await q('.methods [data-map=cut]').click()
    assert.equal(await q('#power').getAttribute('aria-valuetext'), w.off)
    await q('#travel summary').click()
    await q('#pad').click()
    await status(w.padMissing)
    assert.equal(await text('#port'), w.waiting)
    for (const [width, size] of layouts) {
      await p.setViewportSize({ width, height: 780 })
      await p.evaluate((n) => (document.documentElement.style.fontSize = n + '%'), size)
      const issues = await p.evaluate(overflow)
      if (issues.length) failures.push([tag, width, size, issues])
    }
    await q('#help').click()
    await p.setViewportSize({ width: 320, height: 640 })
    const issues = await p.evaluate(overflow)
    if (issues.length) failures.push([tag, 'help', issues])
    await p.setViewportSize({ width: 1280, height: 780 })
  }

  await visit('#ko')
  assert.equal(await text('#source'), words.ko.sample + ' · ' + words.ko.spiral)
  await q('#go').click()
  await change('de')
  assert.equal(await q('#go').getAttribute('aria-label'), words.de.pause)
  await q('#go').click()
  await q('#input').press('ArrowLeft')
  await change('ja')
  await q('#input').press('ArrowUp')
  assert.equal(await text('#source'), words.ja.keys)
  assert.equal(await text('#counter'), '3 / 3')
  await q('#pad').click()
  await p.evaluate(() => {
    window.pads = [
      { mapping: 'standard', id: 'private', connected: true, index: 1, axes: [0, 0, 1, 0] },
    ]
  })
  await status(words.ja.padReady)
  await q('#record').click()
  await change('ko')
  assert.equal(await text('#record'), words.ko.stop)
  assert.equal(await text('#port'), words.ko.padName.replace('{n}', '2'))
  assert.equal(await text('#source'), (await text('#port')) + ' · ' + words.ko.right)
  await q('#record').click()
  await change('fr')
  await status(words.fr.padStopped)
  await q('#close').click()
  const upload = (body) =>
    q('#file').setInputFiles({
      name: 'private.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(body),
    })
  const points = [[0, 0], [0.25, -0.25], [1, 1]]
  await upload('x,y\n0,0\n.25,-.25\n1,1')
  await status(words.fr.imported.replace('{count}', '3'))
  await q('#point').press('ArrowRight')
  await q('#inner').press('ArrowRight')
  await q('#loupe').click()
  await q('.methods [data-map=twice]').click()
  const exportCSV = async () => {
    const [file] = await Promise.all([p.waitForEvent('download'), q('#download').click()])
    return readFile(await file.path(), 'utf8')
  }
  const before = await exportCSV()
  await p.evaluate(() => (location.hash = 'de/fine/42'))
  await status(words.de.imported.replace('{count}', '3'))
  assert.equal(await text('#source'), words.de.local)
  assert.equal(await text('#counter'), '2 / 3')
  assert.equal(await text('#inn'), '0,19')
  assert.equal(await q('#loupe').getAttribute('aria-pressed'), 'true')
  assert.equal(await text('#explain'), words.de.twiceDescription)
  for (const [key, body] of [
    ['csvHeader', 'invalid'],
    ['csvCount', 'x,y'],
    ['csvColumns', 'x,y\n0,0\n1,1,1'],
    ['csvNumber', 'x,y\n0,0\n<img src=private>,0'],
    ['csvStep', 'step,x,y,out_x,out_y\n1,0,0,0,0'],
    ['csvAxis', 'x,y\n0,0\n0,-1.2'],
    ['csvSize', ' '.repeat(bytes + 1)],
  ]) {
    await upload(body)
    await status(words.de[key].replace('{line}', '3'))
    await change('ko')
    await status(words.ko[key].replace('{line}', '3'))
    await change('de')
  }
  assert.equal(await text('#counter'), '2 / 3')
  assert.ok(!(await p.locator('body').innerText()).includes('private'))
  const after = await exportCSV()
  assert.equal(after, before, 'Changing editions and importing invalid rows must preserve the export')
  assert.deepEqual(parseCSV(after), points)
  const csv = traceCSV(points, { inner: 0.19, outer: 0.94, power: 1.4 }, 'twice')
  const lines = after.split('\r\n')
  assert.equal(lines.length, points.length + 2)
  // Engines may differ in the final bit of a normalized diagonal.
  for (const [i, row] of csv.split('\r\n').entries()) {
    if (!i || !row) assert.equal(lines[i], row)
    else {
      const actual = lines[i].split(',')
      const expected = row.split(',')
      assert.deepEqual(actual.slice(0, 3), expected.slice(0, 3))
      for (const j of [3, 4]) {
        assert.equal(String(Number(actual[j])), actual[j])
        assert.ok(Math.abs(Number(actual[j]) - Number(expected[j])) <= Number.EPSILON)
      }
    }
  }
  await visit('#en/fine/0')
  assert.equal(await text('#counter'), '1 / 360')
  await visit('#zh-Hant/fine/359')
  assert.equal(await text('#counter'), '360 / 360')
  await visit('#ko/fine/360')
  assert.equal(await q('#sample').inputValue(), 'spiral')
  await visit('#constructor/fine/42')
  assert.equal(await q('#lang').inputValue(), 'en')
  assert.equal(await q('#sample').inputValue(), 'spiral')
  await p.close()
}
try {
  await verify(local)
  await verify(site)
  assert.deepEqual(failures, [])
  console.log(
    engine,
    'Stick Check, file and site, 9 languages, guide links, live edits, CSV,',
    2 * tags.length * layouts.length,
    'layouts',
  )
} finally {
  await browser.close()
}
