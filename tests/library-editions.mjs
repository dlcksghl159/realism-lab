/** Keep each translated experiment attached to the original evidence and controls. */
import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { openBrowser, engine } from './engines.mjs'
import { file, read, languages, git } from '../web/prompts/guide.mjs'
import { find, index } from '../docs/library/catalog.js'
import { makePrompt, normalize, readEdition } from '../docs/library/edition.js'

const root = new URL('library/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const urlFor = (tag) => new URL(tag === 'en' ? './' : tag + '.html', root).href
const base = JSON.parse(await read('web/library/words/en.json'))
const rows = index(JSON.parse(await read('docs/notebook.json')))
const dirs = await readdir(file('web/library/words/'))
const tags = Object.keys(languages).filter((k) => dirs.includes(k + '.json'))
const requested = process.argv.slice(2)
const selected = tags.filter((t) => t !== 'en' && (!requested.length || requested.includes(t)))
assert(selected.length)
const widths = [1512, 1180, 1137, 1040, 980, 836, 816, 815, 700, 663, 662, 520, 496, 490, 411, 390, 354, 320]
const errors = []
const browser = await openBrowser()
const page = await browser.newPage({
  viewport: { width: 1320, height: 845 },
  reducedMotion: 'reduce',
  locale: 'en-US',
})
page.on('pageerror', (err) => errors.push(err.message))
page.on('response', (r) => {
  if (r.status() >= 400) errors.push([r.url(), r.status()])
})
page.setDefaultTimeout(24000)
await page.addInitScript(() => {
  const c = (window.attempt = { mode: 'allow', value: '' })
  Object.defineProperty(navigator, 'clipboard', {
    value: {
      writeText: async (value) => {
        c.value = value
        if (c.mode === 'deny') throw Error('denied')
        if (c.mode === 'hold') await new Promise((resolve) => (c.resume = resolve))
      },
    },
  })
})
const $ = (s) => page.locator(s)
const ready = async (tag) => {
  await page.waitForFunction(
    (t) => document.documentElement.lang === t && document.querySelector('#list .note'),
    tag,
  )
  await page.evaluate(() => document.fonts.ready)
}
const open = async (tag, extra = '') => {
  await page.goto(urlFor(tag) + extra)
  await ready(tag)
}
const swap = async (tag) => {
  await $('#edition').selectOption(tag)
  await ready(tag)
  assert.equal(new URL(page.url()).pathname, new URL(urlFor(tag)).pathname)
  assert.equal(await $('#edition').inputValue(), tag)
}
const id = () => $('#id').textContent()
const copy = () => page.evaluate(() => window.attempt.value)
const count = async () => Number((await $('#count').textContent()).replace(/\D/g, ''))
const result = () => page.locator('#list .note').evaluateAll((els) => els.map((e) => e.dataset.id))

function inspect(ids) {
  const el = (id) => document.getElementById(id)
  return ids.map((key) => {
    el('q').value = key
    el('q').dispatchEvent(new Event('input'))
    return [
      el('id').textContent,
      el('name').textContent,
      el('idea').textContent,
      el('original').querySelector('strong').textContent,
      el('original').querySelector('p').textContent,
      el('full').textContent,
      el('guide').href,
      el('guide').querySelector('span').textContent,
      el('guide').title,
      el('technical').href,
      el('group').textContent,
      el('citation').href,
      el('scopeText').textContent,
      el('example').href,
      el('example').querySelector('strong').textContent,
    ]
  })
}
async function measure([w, zoom]) {
  const raf = () => new Promise((r) => requestAnimationFrame(r))
  document.documentElement.style.fontSize = zoom + '%'
  await raf()
  await raf()
  const W = document.documentElement.clientWidth
  const errs = []
  if (document.body.scrollWidth > W + 1) errs.push('body')
  // A word or period can wrap alone while every box still fits. Check the
  // final two characters with the full stop in these short localized titles.
  const title = document.querySelector('#title')
  const glyph = document.createTreeWalker(title, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  const centers = []
  while (glyph.nextNode()) {
    const text = glyph.currentNode
    for (let i = 0; i < text.length; i++) {
      if (/[\s\u00ad]/u.test(text.data[i])) continue
      range.setStart(text, i)
      range.setEnd(text, i + 1)
      const rect = [...range.getClientRects()].filter((r) => r.width).at(-1)
      if (rect) centers.push(rect.y + rect.height / 2)
    }
  }
  const tail = centers.slice(-3)
  if (tail.length < 3 || Math.max(...tail) - Math.min(...tail) > parseFloat(getComputedStyle(title).lineHeight) * 0.5)
    errs.push('orphan in the heading')
  const groups = [
    'header a,header label,.logo',
    '.eyebrow,#title,.intro p,.search,.suggestions',
    '.suggestions button,.suggestions span',
    '.filters label,#count,#reset',
    '.note',
    '.note .num,.note .author,.note > svg',
    '.entry-top span:not(button span),#share',
    '#paste,#guide',
    '#name,#idea,#original,#preview,#source,#example',
    '#source > div:first-child,#more',
    '.pages button,.pages label',
    'footer a',
  ]
  for (const group of groups) {
    const seen = []
    for (const e of document.querySelectorAll(group)) {
      const r = e.getBoundingClientRect()
      if (!r.width || !r.height) continue
      const name = e.id || e.tagName + '.' + e.className
      if (r.left < -1 || r.right > W + 1 || (e.clientWidth && e.scrollWidth > e.clientWidth + 2))
        errs.push([name, Math.round(r.left), Math.round(r.right), e.clientWidth, e.scrollWidth])
      for (const [label, other] of seen) {
        if (
          Math.min(r.right, other.right) - Math.max(r.left, other.left) > 1 &&
          Math.min(r.bottom, other.bottom) - Math.max(r.top, other.top) > 1
        )
          errs.push(name + ' / ' + label)
      }
      seen.push([name, r])
    }
  }
  const ordinal = document.querySelector('#list li:last-of-type .num')
  if (ordinal.clientHeight > parseFloat(getComputedStyle(ordinal).lineHeight) + 1)
    errs.push('wrapped number ' + ordinal.textContent)
  const parent = document.querySelector('#entry').parentElement
  if (w <= 815 ? parent.tagName !== 'LI' : parent.id !== 'desktop') errs.push('reading order')
  if (document.getElementById('edition').getBoundingClientRect().height < 43) errs.push('language menu')
  return errs
}
async function check(tag, testFailure) {
  const words = JSON.parse(await read('web/library/words/' + tag + '.json'))
  const fields = JSON.parse(await read('web/prompts/field/' + tag + '.json'))
  const { ui } = words
  const raw = await read('docs/library/text/' + tag + '.tsv')
  const data = readEdition(raw, rows)
  assert.throws(() => readEdition(raw.replace('\nn0\t', '\nother\t'), rows))
  assert.throws(() => readEdition(raw.slice(0, raw.length / 2), rows))
  assert.equal(readEdition(raw.replace(/\r?\n/g, '\r\n'), rows).size, rows.length)
  await open(tag)
  assert.equal(await count(), rows.length)
  assert.deepEqual(await $('#edition option').evaluateAll((a) => a.map((e) => e.lang)), tags)
  assert.equal(await $('#edition').inputValue(), tag)
  assert.equal(await $('#lang').inputValue(), '')
  assert.equal(await $('#about a[download]').getAttribute('href'), 'text/' + tag + '.tsv')
  assert.equal(await $('header .logo').getAttribute('href'), '../index.' + tag + '.html')
  const seen = await page.evaluate(
    inspect,
    rows.map((r) => r.id),
  )
  for (const [i, row] of rows.entries()) {
    const translated = data.get(row.id)
    assert.deepEqual(
      seen[i],
      [
        row.id,
        translated.title,
        translated.test,
        row.tag,
        row.en,
        makePrompt(ui, row, translated),
        new URL('../guide/#' + tag + '/' + row.guide, root).href,
        words.guides[row.guide],
        fields.checks[row.guide][0],
        git + '/blob/main/skills/realism-lab/references/' + row.guide + '.md',
        words.topics[row.topic],
        new URL(row.href).href,
        words.scopes[row.kind] + ' · ' + words.languages[row.lang],
        new URL('../' + row.related, root).href,
        words.examples[row.related],
      ],
      tag + '/' + row.id,
    )
  }
  const sample = rows[885]
  const input = $('#q')
  const local = data.get(sample.id)
  await input.fill(local.title)
  assert.equal(await id(), sample.id)
  await $('#original summary').click()
  assert.equal(await $('#original p').isVisible(), true)
  await $('#paste').click()
  assert.equal(await copy(), makePrompt(ui, sample, local))
  await $('#share').click()
  const share = await copy()
  assert.equal(share, urlFor(tag) + '?note=' + sample.id + '#results')
  await page.evaluate(() => (window.attempt.mode = 'deny'))
  await $('#paste').click()
  assert.equal(await $('#manual').inputValue(), makePrompt(ui, sample, local))
  await page.evaluate(() => (window.attempt.mode = 'hold'))
  await $('#paste').click()
  await input.fill('n2')
  await page.evaluate(() => window.attempt.resume())
  assert.equal(await $('#feedback').textContent(), '')
  assert(await $('#manual').isHidden())
  await input.evaluate((e) => {
    e.dispatchEvent(new CompositionEvent('compositionstart'))
    e.value = 'p934'
    e.dispatchEvent(new InputEvent('input', { isComposing: true }))
  })
  assert.equal(await id(), 'n2')
  await input.dispatchEvent('compositionend')
  assert.equal(await id(), 'p934')
  await input.fill('저세상개발자')
  assert.equal(await count(), 47)
  const keys = ['hit', 'slide', 'pad', 'pixels']
  for (const [i, key] of keys.entries()) {
    const btn = $('.suggestions button').nth(i)
    await btn.click()
    const hits = find(rows, { q: base.ui[key] })
    assert(hits.length)
    assert.equal(await count(), hits.length)
    assert.deepEqual(
      await result(),
      hits.slice(0, 8).map((r) => r.id),
    )
  }
  // Exercise the shipped ranking code in the active browser for every title.
  // A localized quick filter can accidentally shadow a legitimate heading.
  const ranking = await page.evaluate(async () => {
    const root = document.baseURI
    const { index } = await import(new URL('catalog.js', root).href)
    const { normalize, readEdition, search } = await import(new URL('edition.js', root).href)
    const lang = document.documentElement.lang
    const { chips } = JSON.parse(document.getElementById('words').textContent)
    const shortcuts = new Map(chips[lang].map((x, i) => [normalize(x), chips.en[i]]))
    const rows = index(await (await fetch('../notebook.json')).json())
    const localized = readEdition(await (await fetch('text/' + lang + '.tsv')).text(), rows)
    const lost = []
    for (const row of rows) {
      const q = localized.get(row.id).title
      const top = search(rows, { q }, localized, shortcuts)[0]?.id
      if (row.id !== top) lost.push([row.id, q, top])
    }
    return { n: localized.size, lost }
  })
  assert.deepEqual(ranking, { n: rows.length, lost: [] }, tag + ' ' + JSON.stringify(ranking.lost))
  await input.fill(local.title)
  await $('#topic').selectOption(sample.topic)
  await $('#scope').selectOption(sample.scope)
  await $('#lang').selectOption(sample.lang)
  const prev = await result()
  for (const next of ['en', tag]) {
    await swap(next)
    assert.equal(await id(), sample.id)
    assert.deepEqual(await result(), prev)
    assert.equal(await input.inputValue(), local.title)
    assert.equal(await $('#lang').inputValue(), sample.lang)
    assert.equal(await $('#scope').inputValue(), sample.scope)
    assert.equal(await $('#topic').inputValue(), sample.topic)
    assert.equal(new URL(page.url()).searchParams.get('in'), next === tag ? null : tag)
    assert.equal(await $('#name').textContent(), next === tag ? local.title : sample.tag)
  }
  await page.goto(share)
  await ready(tag)
  assert.equal(await id(), sample.id)
  assert.equal(await count(), rows.length)
  await $('#page').selectOption('125')
  await $('#list .note').last().click()
  assert.equal(await id(), 'p1000')
  await $('#original summary').click()
  await $('#preview summary').click()
  const failures = []
  for (const zoom of [100, 200]) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 797 })
      const problems = await page.evaluate(measure, [width, zoom])
      if (problems.length) failures.push([tag, width, zoom, problems])
    }
  }
  if (failures.length) errors.push([failures.length, ...failures.slice(0, 4)])
  await page.setViewportSize({ width: 1320, height: 845 })
  if (testFailure) {
    const path = '**/text/' + tag + '.tsv'
    await page.route(path, (route) => route.fulfill({ body: 'id\ttitle\ttest\n' }))
    await page.reload()
    await page.waitForFunction((m) => document.querySelector('#count').textContent === m, ui.unavailable)
    assert.equal(await $('#empty h3').textContent(), ui.error)
    assert(await $('#layout').isHidden())
    await page.unroute(path)
    await $('#all').click()
    await ready(tag)
    assert.equal(await id(), 'p1000')
    await open(tag, '?q=p886&in=__proto__')
    assert.equal(await id(), 'p886')
  }
  console.log(
    engine,
    tag,
    seen.length,
    'translated records, prompts and title searches,',
    widths.length * 2,
    'layouts,',
    failures.length,
    'warnings',
  )
}
try {
  assert.equal(normalize('ÉCRAN À ｃａｆｅ'), 'ecran a cafe')
  assert.notEqual(normalize('ガード'), normalize('カード'))
  assert.equal(normalize('게 임'), '게 임')
  for (const [i, tag] of selected.entries()) await check(tag, i === 0)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
