/** One public notebook, every destination, mobile reflow and failure modes. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { openBrowser, engine } from './engines.mjs'
import {
  index,
  find,
  scopes,
  languages,
  examples,
  exampleArt,
  guides,
  prompt,
} from '../docs/library/catalog.js'
const root = new URL('library/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const rows = index(JSON.parse(readFileSync(new URL('../docs/notebook.json', import.meta.url))))
const widths = [
  1930, 1500, 1440, 1312, 1188, 1121, 1080, 1024, 961, 920, 832, 816, 815, 768, 740, 681, 663, 662, 600,
  518, 450, 411, 390, 361, 341, 320,
]
const browser = await openBrowser({ channel: 'chromium' })
const errors = []
const p = await browser.newPage({
  viewport: { width: 1280, height: 720 },
  reducedMotion: 'reduce',
  locale: 'ko-KR',
})
p.setDefaultTimeout(14500)
p.on('pageerror', (e) => errors.push(e.message))
p.on('response', (r) => {
  if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
})
await p.addInitScript(() => {
  let text = ''
  Object.defineProperty(navigator, 'clipboard', {
    value: {
      writeText: async (value) => {
        if (document.body.dataset.deny) throw Error('Unavailable')
        text = value
      },
      readText: async () => text,
    },
  })
})
const q = (selector) => p.locator(selector)
async function open(search = '') {
  await p.goto(root.href + search, { waitUntil: 'load' })
  await p.evaluate(() => document.fonts.ready)
  await p.waitForFunction(() => document.querySelector('#list .note'))
}
const identity = () => q('#id').textContent()
const count = async () => parseInt(await q('#count').textContent())
const copy = () => p.evaluate(() => navigator.clipboard.readText())
async function size(width) {
  await p.setViewportSize({ width, height: 801 })
  await p.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  )
}
function layout() {
  const w = document.documentElement.clientWidth
  const overflow = []
  if (document.body.scrollWidth > w + 1) overflow.push(['body', document.body.scrollWidth, w])
  for (const node of document.querySelectorAll(
    'nav, .search,.suggestions,footer,.filters,select,#layout,#entry,h1,h2,h3,button,p,a,.note,#source,#example,.pages,.actions,.entry-top,summary',
  )) {
    const r = node.getBoundingClientRect()
    if (
      r.width &&
      node.className !== 'skip' &&
      (r.left < -0.75 || r.right > w + 1 || node.scrollWidth > node.clientWidth + 2)
    )
      overflow.push([
        node.id,
        node.tagName,
        node.clientWidth,
        node.scrollWidth,
        node.textContent.trim().slice(0, 26),
      ])
  }
  return overflow
}
async function checkFit(label) {
  assert.deepEqual(await p.evaluate(layout), [], engine + ' ' + label)
}
try {
  await open()
  assert.equal(await count(), rows.length)
  assert.equal(await q('#list .note').count(), 8)
  assert.equal(await identity(), 'p340')
  await q('#paste').click()
  assert.equal(await copy(), prompt(rows.find((r) => r.id === 'p340')))
  await q('#preview summary').click()
  assert.equal(await q('#full').textContent(), await copy())
  await q('#share').click()
  const link = new URL(await copy())
  assert.equal(link.searchParams.get('note'), 'p340')
  assert.equal(link.hash, '#results')
  await p.keyboard.press('/')
  assert.equal(await q('#q').evaluate((e) => document.activeElement === e), true)
  await q('#q').fill('저세상개발자')
  assert.equal(await count(), 47)
  assert.ok((await q('#citation').getAttribute('href')).includes('&t='))
  await q('#q').press('Enter')
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('Enter')
  assert.equal(await identity(), 'n2')
  await p.keyboard.press('Escape')
  assert.equal(await q('#row-n2').evaluate((e) => document.activeElement === e), true)
  await q('#next').click()
  assert.equal(await q('#page').inputValue(), '2')
  await p.goBack()
  await p.waitForFunction(() => document.getElementById('id').textContent === 'n2')
  await p.goForward()
  await p.waitForFunction(() => document.getElementById('page').value === '2')
  await q('#page').selectOption('6')
  assert.equal(await q('#next').isDisabled(), true)
  await q('#prev').click()
  assert.equal(await q('#page').inputValue(), '5')
  await q('#lang').selectOption('en')
  assert.equal(await count(), 0)
  await q('#all').click()
  await q('#topic').selectOption('combat')
  assert.equal(await count(), find(rows, { topic: 'combat' }).length)
  await q('#scope').selectOption('article')
  assert.equal(await count(), find(rows, { topic: 'combat', scope: 'article' }).length)
  await q('#reset').click()
  await q('.suggestions button').first().click()
  assert.equal(await q('#q').inputValue(), 'Hitstop')
  assert.equal(await count(), find(rows, { q: 'hitstop' }).length)
  await open('?topic=interface&note=p342#results')
  assert.equal(await identity(), 'p342')
  const entry = rows.find((r) => r.id === 'p342')
  assert.equal(await q('#citation').getAttribute('href'), entry.href)
  await q('#preview summary').click()
  for (const w of widths) {
    await size(w)
    assert.equal(await q('#entry').evaluate((e) => e.parentElement.tagName), w <= 815 ? 'LI' : 'DIV')
    await checkFit(w)
  }
  await q('#list .note').last().click()
  assert.equal(await q('button.note[aria-pressed=true]').getAttribute('data-id'), await identity())
  await q('#share').click()
  const target = await copy()
  const wanted = await identity()
  await p.goto(target)
  await p.waitForFunction((id) => document.getElementById('id').textContent === id, wanted)
  await p.evaluate(() => (document.body.dataset.deny = '1'))
  await q('#paste').click()
  assert.equal(await q('#manual').inputValue(), prompt(rows.find((r) => r.id === wanted)))
  await q('#share').click()
  assert.equal(new URL(await q('#manual').inputValue()).searchParams.get('note'), wanted)
  await q('#q').fill('<img onerror=throw>')
  assert.equal(await count(), 0)
  await open('?topic=__proto__&note=invalid&lang=oops&page=-12')
  assert.equal(await count(), rows.length)
  assert.ok(await q('#notice').isVisible())
  await size(1379)
  await q('#reset').click()
  // Inspect the actual rendered note for every row without opening third-party pages.
  const visited = await p.evaluate(
    (ids) => {
      const $ = (id) => document.getElementById(id)
      return ids.map((id) => {
        $('q').value = id
        $('q').dispatchEvent(new Event('input'))
        return [
          $('id').textContent,
          $('name').textContent,
          $('citation').href,
          $('idea').textContent,
          $('guide').href.split('/').pop(),
          $('example').href,
          $('full').textContent,
          $('scopeText').textContent,
        ]
      })
    },
    rows.map((r) => r.id),
  )
  for (const [i, n] of rows.entries()) {
    assert.deepEqual(visited[i], [
      n.id,
      n.tag,
      new URL(n.href).href,
      n.en,
      n.guide + '.md',
      new URL('../' + n.related, root).href,
      prompt(n),
      scopes[n.kind] + ' · ' + languages[n.lang],
    ])
    assert.ok(guides[n.guide])
  }
  const images = await p.evaluate(
    async (list) => {
      const result = []
      for (const path of list) {
        const img = new Image()
        img.src = path
        await img.decode()
        result.push(img.naturalWidth)
      }
      return result
    },
    ['field.webp', ...new Set(Object.values(examples).map(([_, image]) => exampleArt(image)))],
  )
  assert.ok(images.every((w) => w > 0))
  await p.route('**/notebook.json', (route) => route.abort())
  await p.reload({ waitUntil: 'load' })
  await p.waitForFunction(() => document.getElementById('count').textContent === 'Notes unavailable')
  await p.unroute('**/notebook.json')
  await q('#all').click()
  await p.waitForFunction(() => document.querySelector('#list .note'))
  assert.deepEqual(errors, [])
  console.log(
    engine,
    visited.length,
    'entries and prompts,',
    images.length,
    'art files,',
    widths.length,
    'layouts, filters, clipboard and recovery',
  )
} finally {
  await browser.close()
}
