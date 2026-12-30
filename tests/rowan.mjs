/** Check the shipped Pages and single-file builds, including the two in-game choices. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { openBrowser, engine } from './engines.mjs'
import { frame } from '../web/rowan/grid.mjs'
import { rgba } from '../web/rowan/paint.mjs'

const home = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const editions = JSON.parse(await readFile(new URL('../web/rowan/words.json', import.meta.url), 'utf8'))
const browser = await openBrowser({ channel: 'chromium' })
const faults = []
let layouts = 0,
  draws = 0
const urls = [
  new URL('rowan/', home),
  new URL('../skills/realism-lab/scripts/rowan.html', import.meta.url),
]

async function run(url) {
  const offline = url.protocol === 'file:'
  const p = await browser.newPage({
    viewport: { width: 1176, height: 812 },
    // WebKit offline mode can block top-level file: navigation. Reject all HTTP(S) requests below.
    offline: offline && engine !== 'webkit',
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(5500)
  p.on('pageerror', (e) => faults.push(e.message))
  p.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) faults.push([r.status(), r.url()])
  })
  if (offline) await p.route(/^https?:/i, (route) => route.abort('internetdisconnected'))
  if (offline)
    p.on('request', (r) => {
      if (/^https?:/i.test(r.url())) faults.push('Offline request ' + r.url())
    })
  const id = (s) => p.locator('#' + s)
  const click = (s) => id(s).click()
  const key = (k) => p.keyboard.press(k)
  const focus = () => p.evaluate(() => document.activeElement.id)
  const state = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
  const choose = (tag) => id('language').selectOption(tag)
  const ready = () =>
    p.evaluate(async () => {
      document.body.getBoundingClientRect()
      await document.fonts.ready
    })
  const jump = async (hash) => {
    await p.goto(url.href + '#' + hash)
    await p.waitForFunction(
      (a) => JSON.parse(window.render_game_to_text()).language === a,
      hash.split('/')[0],
    )
    await ready()
  }
  async function checkArt() {
    const s = await state()
    const actual = await p.evaluate(() => {
      const canvas = document.querySelector('#valley')
      const { width: w, height: h } = canvas
      let b64 = ''
      const bytes = canvas.getContext('2d').getImageData(0, 0, w, h).data
      for (let i = 0; i < bytes.length; i += 4096)
        b64 += String.fromCharCode(...bytes.slice(i, i + 4096))
      return [
        w,
        h,
        btoa(b64),
        [...document.querySelectorAll('.plant')].map((b) => b.getAttribute('aria-pressed')),
      ]
    })
    assert.deepEqual(actual.slice(0, 2), s.grid)
    assert.equal(actual[2] === Buffer.from(rgba(frame(s))).toString('base64'), true, JSON.stringify(s))
    assert.deepEqual(
      actual[3],
      s.plants.map((_, i) => String(s.chosen.includes(i + 1))),
    )
    assert.equal(await id('count').textContent(), String(s.chosen.length))
    draws++
  }
  await jump('zh-Hant/fixed')
  assert.equal((await state()).marks, 19)
  assert.equal((await state()).step, 4)
  await click('again')
  assert.equal(await id('keep').textContent(), editions['zh-Hant'].keep)
  await click('keep')
  await jump('en/small')
  assert.equal((await state()).layout, 'original')
  assert.equal((await state()).step, 4)
  await jump('en/gray')
  assert.equal((await state()).policy, 'hue')
  assert((await state()).bw)
  // Start a fresh document so the switches above do not prescribe the next row.
  await jump('en')
  await p.reload()
  await ready()
  await p.locator('.plant').first().click()
  assert.equal((await state()).marks, 1)
  await choose('zh-Hant')
  const t = editions['zh-Hant']
  const old = await state()
  assert.equal(old.marks, 1)
  assert.equal(old.ripe, 37)
  await id('language').focus()
  await key('2')
  assert.equal((await state()).marks, 1)
  await p.locator('.skip').focus()
  await key('Enter')
  assert.equal(await focus(), 'choice')
  assert.equal(new URL(p.url()).hash, '#zh-Hant')
  for (const next of ['keep', 'escape', 'replace']) {
    await click('again')
    await ready()
    const sample = await p.evaluate(() => ({
      lang: document.documentElement.lang,
      loaded: [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family),
      parts: ['h1', '#question', '#why', '#keep', '#replace'].map((q) => {
        const el = document.querySelector(q)
        const { width, height } = el.getBoundingClientRect()
        return [
          el.textContent,
          getComputedStyle(el).fontFamily,
          width > 0 && height > 0,
          el.scrollWidth - el.clientWidth,
        ]
      }),
    }))
    assert.equal(sample.lang, 'zh-Hant')
    for (const family of ['Hilltc', 'Berrytc'])
      assert(sample.loaded.includes(family), JSON.stringify(sample))
    for (const [i, word] of [t.title, t.prompt, t.explain, t.keep, t.replace].entries()) {
      const [label, stack, visible, overflow] = sample.parts[i]
      assert.equal(label, word)
      assert(stack.includes(i < 2 ? 'Hilltc' : 'Berrytc'), stack)
      assert(visible && overflow <= 1, JSON.stringify(sample))
    }
    assert.equal(await focus(), 'keep')
    await key('2')
    assert.deepEqual(await state(), { ...old, confirming: true })
    if (next === 'keep') await key('Enter')
    if (next === 'escape') await key('Escape')
    if (next === 'replace') {
      await key('Tab')
      assert.equal(await focus(), 'replace')
      await key('Enter')
    }
    await p.waitForFunction(() => !document.getElementById('decision').open)
    assert.equal(await focus(), 'again')
    if (next !== 'replace') assert.deepEqual(await state(), old)
  }
  const fresh = await state()
  assert.notEqual(fresh.ripe, old.ripe)
  assert(fresh.ripe > 0 && fresh.ripe < 63)
  assert.equal(fresh.marks, 0)
  await id('numbers').uncheck()
  await id('again').focus()
  await key('4')
  assert.equal((await state()).marks, 0)
  await id('numbers').check()
  await id('again').focus()
  for (const n of fresh.ready) await key(String(n))
  await click('check')
  assert.equal((await state()).report, t.all)
  await click('check')
  assert.equal((await state()).marks, 0)
  await key('1')
  await click('check')
  assert((await state()).tested)
  await click('again')
  assert(!(await state()).confirming)
  for (const [tag, preset] of [
    ['ko', 'gray'],
    ['en', 'edge'],
    ['ja', 'small'],
    ['fr', 'fixed'],
  ]) {
    await jump(tag + '/' + preset)
    const s = await state()
    if (s.step === 4) assert.equal(s.layout, preset === 'small' ? 'original' : 'reserve')
    else assert(s.bw && s.policy === (preset === 'gray' ? 'hue' : 'edge'))
    await checkArt()
  }
  await click('reserve')
  assert.equal((await state()).layout, 'original')
  await checkArt()
  await click('reserve')
  await click('gray')
  await id('leaf').focus()
  await key('Home')
  for (const [policy, step] of [
    ['hue', 1],
    ['shape', 2],
    ['edge', 3],
    ['star', 4],
  ]) {
    await p.locator('[data-policy=' + policy + ']').click()
    await p.locator('[data-step="' + step + '"]').click()
    const s = await state()
    assert.equal(s.step, step)
    assert.equal(s.wind, step - 1)
    assert.equal(s.policy, policy)
    assert.equal(s.marks, 19)
    await checkArt()
    await id('leaf').focus()
    await key('ArrowRight')
  }
  await click('read')
  assert.equal(await id('answer').textContent(), editions.fr.ready.replace('{list}', '1 · 2 · 4 · 5'))
  assert.equal(await id('read').getAttribute('aria-expanded'), 'true')
  await p.locator('summary').click()
  for (const width of [320, 375, 410, 576, 754, 920, 1280]) {
    await p.setViewportSize({ width, height: 811 })
    for (const index of [0, 5]) {
      const b = p.locator('.plant').nth(index)
      const before = await state()
      await b.click()
      assert.equal((await state()).marks, before.marks ^ (1 << index))
      await b.click()
      assert.deepEqual(await state(), before)
    }
    for (const [tag, words] of Object.entries(editions)) {
      await choose(tag)
      await ready()
      assert.equal((await state()).language, tag)
      assert.equal((await state()).marks, 19)
      const issues = await p.evaluate(async (words) => {
        const problems = []
        const root = document.documentElement
        const report = (...s) => problems.push([root.style.fontSize, ...s])
        const b = document.getElementById('decision')
        for (const percent of [100, 200]) {
          root.style.fontSize = percent + '%'
          document.getElementById('again').click()
          root.getBoundingClientRect()
          await document.fonts.ready
          if (!b.open || document.activeElement.id !== 'keep') report('missing confirmation')
          if (
            document.querySelector('#keep').textContent !== words.keep ||
            document.querySelector('#replace').textContent !== words.replace
          )
            report('choice text')
          if (root.scrollWidth > root.clientWidth + 1)
            report('body', root.scrollWidth, root.clientWidth)
          const name = (n) => n.id || n.className || n.tagName
          for (const e of document.querySelectorAll(
            'button,a:not(.skip),dialog,select,header,footer,.control,h1,h2,.run,.tally,.keys,summary,.example,.choice span,#answer,figure',
          )) {
            if (!e.getClientRects().length) continue
            const rect = e.getBoundingClientRect()
            if (rect.left < -1 || rect.right > root.clientWidth + 1)
              report(name(e), rect.left, rect.right)
            if (e.scrollWidth - e.clientWidth > 1)
              report('overflow', name(e), e.scrollWidth - e.clientWidth)
            if (e.matches('button') && e.scrollHeight - e.clientHeight > 1)
              report('height', name(e), e.scrollHeight - e.clientHeight)
          }
          const area = document.querySelector('#valley').getBoundingClientRect()
          let prev = -1
          for (const [i, c] of [...document.querySelectorAll('.plant')].entries()) {
            const r = c.getBoundingClientRect()
            const cx = area.x + (area.width * (42 + 60 * i)) / 384
            const label = c.firstChild.getBoundingClientRect()
            if (
              r.left < prev - 0.1 ||
              Math.abs(cx - (r.x + r.width * 0.5)) > 0.5 ||
              r.width < 44 ||
              r.height < 44 ||
              label.width <= 0 ||
              label.left < r.left - 1 ||
              label.right > r.right + 1 ||
              label.bottom > r.bottom + 1
            )
              report('target', i, r.width, r.height, label.bottom - r.bottom)
            prev = r.right
          }
          document.querySelector('#keep').click()
          if (b.open) report('open')
        }
        root.style.removeProperty('font-size')
        return problems
      }, words)
      if (issues.length) faults.push([offline, width, tag, issues])
      layouts += 2
    }
  }
  await p.close()
  console.log(
    engine,
    offline ? 'installed' : 'page',
    layouts,
    'layouts so far',
    draws,
    'frame comparisons',
    faults.length,
    'issues',
  )
}
try {
  for (const url of urls) await run(url)
  assert.equal(faults.length, 0, JSON.stringify(faults.slice(0, 9)))
} finally {
  await browser.close()
}
