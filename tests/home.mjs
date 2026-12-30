/** Check the language-aware homepage in a browser. Pass one or more tags to focus a run. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'
import { edition, languages, read } from '../web/prompts/guide.mjs'

const tags = Object.keys(languages)
const selected = process.argv.slice(2).length ? process.argv.slice(2) : tags
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const home = (tag) => new URL(tag === 'en' ? './' : 'index.' + tag + '.html', base).href
const browser = await openBrowser()
const errors = []
const collected = []
const sizes = [
  [320, 568],
  [344, 800],
  [375, 812],
  [390, 844],
  [400, 780],
  [412, 915],
  [508, 815],
  [511, 690],
  [600, 450],
  [700, 920],
  [701, 390],
  [800, 540],
  [880, 810],
  [881, 760],
  [935, 720],
  [1000, 800],
  [1041, 768],
  [1121, 800],
  [1261, 755],
  [1280, 720],
  [1440, 910],
  [1920, 1080],
]

async function openEdition(tag, url = home(tag), extra = {}) {
  const p = await browser.newPage({
    reducedMotion: 'reduce',
    locale: 'en-US',
    viewport: { width: 1280, height: 785 },
    ...extra,
  })
  p.on('pageerror', (e) => errors.push(tag + ' ' + e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  await p.addInitScript(() => {
    const gate = (window.testCopy = { mode: 'allow', value: '' })
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText(s) {
          gate.value = s
          if (gate.mode === 'delayed')
            return new Promise((yes, no) => {
              gate.yes = yes
              gate.no = no
            })
          return gate.mode === 'allow' ? Promise.resolve() : Promise.reject(new Error('test'))
        },
      },
    })
  })
  await p.goto(url)
  if (extra.javaScriptEnabled !== false) {
    await p.waitForFunction(() => document.querySelector('#prompt-index').hash !== '#controls')
    await p.evaluate(() => document.fonts.ready)
  }
  return p
}

function measure() {
  const one = (s) => document.querySelector(s)
  const box = (e) => e.getBoundingClientRect()
  const visible = (e) => e.getClientRects().length > 0 && box(e).width > 0 && box(e).height > 0
  const issues = []
  const W = document.documentElement.clientWidth
  const hits = (a, b) =>
    Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
  const name = (e) => e.id || e.className || e.innerText?.trim().slice(0, 16) || e.tagName
  if (document.documentElement.scrollWidth > W + 1)
    issues.push('page ' + document.documentElement.scrollWidth)
  for (const group of [
    'header .wordmark, header nav>a, .locale summary, .links>.git, .links>.install',
    'h1, .intro, .eyebrow, .switch, .primary, .watch',
    '#games h2, #games .section-title p, .browse button',
    '#guide h2, #prompt-index, .topics button, [data-page], .lookup, #recipe',
    '#question, #answer, .snippet, #edit-prompt, #more',
    '.cases>a',
    '#install h2, .installer, #method, #command',
    'footer>a',
  ]) {
    const items = Array.from(document.querySelectorAll(group))
      .filter(visible)
      .map((e) => [name(e), box(e), e])
    items.forEach(([n, r, e], i) => {
      if (r.left < -1 || r.right > W + 1) issues.push(n + ' outside')
      if (e.scrollWidth - e.clientWidth > 2 && e.clientWidth > 0 && e.id !== 'command')
        issues.push(n + ' width ' + (e.scrollWidth - e.clientWidth))
      for (const [label, other] of items.slice(i + 1))
        if (hits(r, other)) issues.push(n + ' overlaps ' + label)
    })
  }
  // Measure the actual text box. The headline block can be wider than its glyphs.
  for (const element of document.querySelectorAll('.switch button')) {
    const label = document.createRange()
    label.selectNodeContents(element)
    const rows = new Set(Array.from(label.getClientRects(), (r) => Math.round(r.top)))
    if (rows.size > 1) issues.push(element.textContent.trim() + ' split label')
  }
  const title = one('h1')
  const range = document.createRange()
  range.selectNodeContents(title)
  const text = range.getBoundingClientRect()
  const lines = Math.round(text.height / parseFloat(getComputedStyle(title).lineHeight))
  if (lines > 2 && !document.documentElement.style.fontSize) issues.push('headline ' + lines + ' lines')
  for (const e of document.querySelectorAll(
    '.locale summary,.switch button,.installer button,.snippet button,nav a,.choices a,.primary,.watch,.edit-prompt,.inspect,.text-link,.topics button,.directory button,.game h3,.game p',
  )) {
    if (!visible(e)) continue
    if (e.scrollHeight > e.clientHeight + 2 && e.clientHeight > 0)
      issues.push(name(e) + ' height ' + (e.scrollHeight - e.clientHeight))
    if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0)
      issues.push(name(e) + ' labels ' + (e.scrollWidth - e.clientWidth))
  }
  return issues
}

async function layouts(p, tag) {
  for (const scale of [100, 133, 200]) {
    const before = await p.evaluate((value) => {
      document.documentElement.style.fontSize = value === 100 ? '' : value + '%'
      return parseFloat(getComputedStyle(document.querySelector('#prompt')).fontSize)
    }, scale)
    assert(Math.abs(before - (14 * scale) / 100) < 0.5, 'Prompt text zoom ' + before)
    for (const [width, height] of sizes) {
      await p.setViewportSize({ width, height })
      await p.evaluate(() => {
        window.scrollTo(0, 0)
        document.querySelector('.locale').open = false
      })
      const issues = await p.evaluate(measure)
      if (issues.length) collected.push([tag, width, scale, issues])
      if (scale === 100 ? [320, 511, 701, 881, 1440].includes(width) : [320, 701].includes(width)) {
        await p.locator('.locale summary').click()
        const menu = await p.locator('.choices').boundingBox()
        assert(
          menu &&
            menu.x >= -1 &&
            menu.y >= -1 &&
            menu.x + menu.width <= width + 1 &&
            menu.y + menu.height <= height + 1,
          tag + ' ' + width + ' ' + JSON.stringify(menu),
        )
        await p.keyboard.press('Escape')
        assert((await p.locator('.locale summary:focus').count()) === 1)
      }
    }
  }
  await p.evaluate(() => {
    document.documentElement.style.fontSize = ''
  })
}

async function checkBook(p, tag) {
  const book = await edition(tag),
    local = tag !== 'en',
    end = local ? '.' + tag : ''
  const q = (s) => p.locator(s)
  const play = local ? 'reed/index' + end + '.html' : 'reed/'
  assert.equal(await q('html').getAttribute('lang'), tag)
  assert.deepEqual(
    await q('.wake-callout a').evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
    [
      'wake/watch.html#' + tag,
      'wake/#' + tag + '&take=a&s=90&cross=60&t=3.335125&ink=1',
      'wake/watch.html#' + tag,
    ],
  )
  assert.equal(await q('.wake-callout img').getAttribute('src'), 'media/wake/dusk.webp')
  assert.equal(
    await q('.reed-callout a[href^="cover/"]').getAttribute('href'),
    'cover/#' + tag + '/200/eye',
  )
  assert.equal(await q('link[hreflang]').count(), tags.length + 1)
  assert.equal(await q('.locale a[aria-current]').getAttribute('lang'), tag)
  assert.equal(await q('.primary').getAttribute('href'), play)
  assert.equal(await q('.game').first().getAttribute('href'), play)
  assert.equal(await q('.game').count(), 9)
  assert.equal(await q('video track').getAttribute('srclang'), tag)
  assert.equal(await q('video track').getAttribute('src'), 'reed/reedlight' + end + '.vtt')
  assert.equal(await q('dialog a').first().getAttribute('href'), 'reed/film' + end + '.html#description')
  assert.equal(await q('.cases>a').count(), 24)
  assert.equal(await q('header .git').getAttribute('href'), book.install.split('#')[0])
  const items = await p.evaluate(() => {
    const one = (s) => document.querySelector(s)
    return [...document.querySelectorAll('[data-page]')].map((b) => {
      one('[data-topic="' + b.dataset.group + '"]').click()
      b.click()
      one('[data-copy=prompt]').click()
      return [
        b.dataset.page,
        one('#place').textContent,
        one('#prompt').textContent,
        window.testCopy.value,
        one('#prompt-index').getAttribute('href'),
        one('#edit-prompt').getAttribute('href'),
        one('#lesson-frame').getAttribute('src'),
        one('#more').getAttribute('href'),
        one('#answer').textContent,
      ]
    })
  })
  const answers = local ? JSON.parse(await read('web/home/methods/' + tag + '.json')) : null
  assert.equal(items.length, book.issues.length)
  book.issues.forEach((a, j) => {
    const [id, place, command, copied, index, edit, image, href, answer] = items[j]
    assert.deepEqual(
      [id, place, command, copied, new URL(index, base).href, new URL(edit, base).href, image, href],
      [
        a.id,
        a.n + ' / 90',
        a.command,
        a.command,
        base + 'prompts/' + (local ? tag + '.html' : '') + '#' + a.id,
        base + 'guide/#' + tag + '/q-' + a.id,
        a.image,
        a.destination.replace(/^\.\.\//, ''),
      ],
      tag + ' ' + a.id,
    )
    if (local) assert.equal(answer, answers[id])
  })
  assert.equal(new Set(items.map((a) => a[8])).size, 90)
}

async function roundTrip(tag, next) {
  const p = await openEdition(tag, home(tag) + '?guide=camera&unrelated=private#guide')
  const q = (s) => p.locator(s)
  const a = q('.locale a[lang="' + next + '"]')
  const chosen = async (page) => {
    const on = (s) => page.locator(s + '[aria-pressed=true]')
    assert.equal(await on('[data-page]').getAttribute('data-page'), 'camera')
    assert.equal(await on('[data-install]').getAttribute('data-install'), 'terminal')
    assert.equal(await on('[data-look]').getAttribute('data-look'), 'basic')
  }
  await q('[data-install=terminal]').click()
  await q('[data-look=basic]').click()
  await p.waitForSelector('#showcase[data-mode=basic]')
  await q('.locale summary').click()
  const address = new URL(await a.getAttribute('href'), base)
  assert.equal(address.href, home(next) + '?guide=camera&view=basic&install=terminal#guide')
  await a.click()
  await p.waitForURL(address.href)
  await p.waitForSelector('#showcase[data-mode=basic]')
  await chosen(p)
  assert.equal(await q('html').getAttribute('lang'), next)
  await q('[data-copy=command]').click()
  assert.equal(await p.evaluate(() => testCopy.value), await q('#command').innerText())
  assert.match(await q('#command').innerText(), /^npx skills add /)
  await p.goBack()
  await p.waitForSelector('html[lang="' + tag + '"]')
  await p.close()
}

async function copies(p, tag) {
  const { ui } = await edition(tag)
  const q = (s) => p.locator(s)
  const copy = q('[data-copy=prompt]')
  await p.evaluate(() => {
    testCopy.mode = 'delayed'
  })
  await copy.click()
  await q('[data-topic=ui]').click()
  await p.evaluate(() => testCopy.yes())
  assert.equal(await copy.locator('span').textContent(), ui.copy)
  await copy.click()
  await q('[data-page=camera]').click()
  await p.evaluate(() => testCopy.no())
  assert.equal(await copy.locator('span').textContent(), ui.copy)
  assert(!(await p.evaluate(() => getSelection().toString())))
  await p.evaluate(() => {
    testCopy.mode = 'deny'
  })
  await copy.click()
  assert.equal(await copy.locator('span').textContent(), ui.manual)
  assert.equal(await p.evaluate(() => getSelection().toString()), await q('#prompt').innerText())
  await p.evaluate(() => {
    testCopy.mode = 'allow'
  })
  await copy.click()
  assert.equal(await copy.locator('span').textContent(), ui.copied)
  assert.equal(await p.evaluate(() => testCopy.value), await q('#prompt').innerText())
  await p.evaluate(() => {
    testCopy.mode = 'delayed'
  })
  await q('[data-copy=command]').click()
  await q('[data-install=terminal]').click()
  await p.evaluate(() => testCopy.no())
  const copyWords = JSON.parse(await read('web/home/words/' + tag + '.json'))
  assert.equal(await q('[data-copy=command] span').textContent(), copyWords.status.command)
}

try {
  for (const tag of selected) {
    const p = await openEdition(tag)
    await layouts(p, tag)
    if (!process.env.HOME_LAYOUT_ONLY) {
      await checkBook(p, tag)
      await copies(p, tag)
      const next = selected[(selected.indexOf(tag) + 1) % selected.length]
      if (next !== tag) await roundTrip(tag, next)
    }
    await p.close()
    console.log(engine, tag, 'done')
  }
  if (collected.length) console.log('Layout', JSON.stringify(collected.slice(0, 60)))
  assert.equal(collected.length, 0)
  assert.deepEqual([...new Set(errors)], [])
  console.log(engine, selected.length * sizes.length * 3, 'viewports, no collisions')
} finally {
  await browser.close()
}
