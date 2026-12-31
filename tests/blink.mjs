/** Test the published Night Shift and the bundled file independently. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { openBrowser, engine } from './engines.mjs'
const file = process.argv.includes('--file')
const at = file
  ? new URL('../skills/realism-lab/scripts/blink.html', import.meta.url)
  : new URL('blink/', process.env.LAB_URL || 'http://127.0.0.1:4196/')
const clean = (s) => s.replaceAll('\r\n', '\n')
const text = async (name) => clean(await readFile(new URL(name, import.meta.url), 'utf8'))
const html = await text('../docs/blink/index.html')
assert.equal(html, await text('../skills/realism-lab/scripts/blink.html'))
const langs = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'fr', 'de', 'es', 'pt-BR']
const errors = [],
  external = []
const browser = await openBrowser({ channel: 'chromium' })
async function page(tag, mobile = false, controlled = false) {
  const p = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1320, height: 840 },
    hasTouch: mobile,
    reducedMotion: 'reduce',
    offline: file && engine !== 'webkit',
  })
  p.setDefaultTimeout(17000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (r) => {
    if (
      r.method() !== 'GET' ||
      (!/^((blob)|(data)):/i.test(r.url()) && r.url().split('#')[0] !== at.href)
    )
      external.push(r.url())
  })
  await p.route(/^https?:/i, (r) =>
    r.request().url().split('#')[0] === at.href ? r.continue() : r.abort(),
  )
  if (controlled)
    await p.addInitScript(() => {
      let time = 10,
        uid = 0
      const jobs = new Map()
      Object.defineProperty(performance, 'now', { value: () => time })
      window.requestAnimationFrame = (cb) => {
        jobs.set(++uid, cb)
        return uid
      }
      window.cancelAnimationFrame = (id) => jobs.delete(id)
      window.advance = (ms) => {
        time += ms
        const run = [...jobs.values()]
        jobs.clear()
        for (const cb of run) cb(time)
      }
    })
  const r = await p.goto(at.href + '#' + tag, { waitUntil: 'load' })
  if (!file) assert.equal(clean(await r.text()), html)
  await p.locator('body[data-ready]').waitFor({ state: 'attached' })
  assert.equal(await p.evaluate(() => document.body.hasAttribute('data-running')), false)
  return p
}
async function layouts() {
  const p = await page('en/paint/-1/2/G1/R/96/35/43/0/0')
  const issues = []
  let n = 0
  const sizes = process.argv.includes('--short')
    ? [280, 320, 390, 736, 780, 1031, 1221, 1450]
    : [
        280, 300, 320, 341, 354, 355, 374, 375, 390, 420, 480, 481, 590, 690, 760, 761, 781, 875, 928,
        1030, 1031, 1150, 1220, 1221, 1340, 1510, 1600, 1810,
      ]
  for (const width of sizes) {
    await p.setViewportSize({ width, height: width < 800 ? 764 : 852 })
    // A media query change arrives at the rendering step after resize.
    await p.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    const check = await p.evaluate((languages) => {
      const doc = document.documentElement
      const loc = document.getElementById('lang')
      const list = []
      const box = (x) => x.getBoundingClientRect()
      function name(n) {
        return n.id || n.dataset.t || n.dataset.mode || n.outerHTML.slice(0, 40)
      }
      const detect = (lang, mode, zoom) => {
        const flag = (...why) => {
          list.push([lang, mode, zoom, ...why])
        }
        const first = document.querySelector('.gallery').children[1]
        if (!first.classList.contains(matchMedia('(max-width:760px)').matches ? 'details' : 'settings'))
          flag('focus order')
        if (doc.scrollWidth > doc.clientWidth + 1) flag('doc', doc.clientWidth, doc.scrollWidth)
        for (const node of document.querySelectorAll(
          'h1,h2,h3,button,select,summary,label,p:not(.sr),.caption,.gallery,.quick,.details,.scene,.settings,.row,.seg,.transport,figcaption,.methods,.find,.facts,.story,.compact',
        )) {
          const r = box(node)
          if (!r.width || !r.height || node.classList.contains('sr')) continue
          if (
            r.left < -0.5 ||
            r.right > doc.clientWidth + 0.5 ||
            node.scrollWidth > node.clientWidth + 2 ||
            node.scrollHeight > node.clientHeight + 2
          )
            flag(name(node), node.clientWidth, node.scrollWidth, node.clientHeight, node.scrollHeight)
        }
        const checkNeighbours = (selector) => {
          const nodes = [...document.querySelectorAll(selector)].filter((n) => box(n).width > 0)
          for (let j = 0; j < nodes.length; j++)
            for (let i = 0; i < j; i++) {
              const a = box(nodes[i]),
                b = box(nodes[j])
              if (
                Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
                Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
              )
                flag('overlap', name(nodes[i]), name(nodes[j]))
            }
        }
        checkNeighbours('header>*,.scene,.settings,.details,.story,details,footer')
        checkNeighbours('main button,main input,main select,#pose,#count,#tech,#keys')
        checkNeighbours('.row>span,.row>.seg,.details h2,#xy,figure,.facts>div,#observation')
        checkNeighbours('.methods svg,.methods span,.methods b:not(:empty)')
        const canvas = box(document.getElementById('portrait'))
        if (Math.abs(canvas.width / canvas.height - 1) > 0.01) flag('stretched')
        for (const fig of document.querySelectorAll('.crop canvas')) {
          const r = box(fig)
          if (Math.abs(r.width / r.height - 23 / 11) > 0.02) flag('lens shape')
        }
        for (const use of document.querySelectorAll('use')) {
          const id = use.getAttribute('href')
          if (document.querySelector(id)?.tagName !== 'symbol') flag('missing icon', id)
        }
        const blank = Array.from(document.querySelectorAll('[data-t]')).filter(
          (n) => !n.textContent.trim() || /undefined|\{\w+\}/.test(n.textContent),
        )
        if (blank.length) flag('translation', blank[0].dataset.t)
      }
      for (let lang of languages) {
        loc.value = lang
        loc.dispatchEvent(new Event('change'))
        for (let mode of [0, 1, 2]) {
          document.querySelector('[data-case="' + mode + '"]').click()
          if (mode === 1) {
            document.getElementById('native').click()
            document.getElementById('target').click()
          }
          document.querySelector('details').open = true
          for (let zoom of ['', '200%']) {
            doc.style.fontSize = zoom
            detect(lang, mode, zoom)
          }
          doc.style.fontSize = ''
        }
      }
      return list
    }, langs)
    n += 6 * langs.length
    if (check.length) issues.push([width, check.length, check.slice(0, 3)])
  }
  await p.close()
  if (issues.length) console.log(JSON.stringify(issues.slice(0, 3)), JSON.stringify(issues.slice(-2)))
  assert.equal(issues.length, 0)
  console.log(engine, n, 'localized layouts')
}

async function measure() {
  const p = await page('ko/paint/-1/2/G1/R/96/35/43/0/0', false, true)
  const issues = await p.evaluate(() => {
    const mistakes = []
    const check = (t, yes) => {
      if (!yes) mistakes.push(t)
    }
    const el = (id) => document.getElementById(id),
      one = (s) => document.querySelector(s)
    const click = (id) => el(id).click(),
      sel = (key, v) => one('[data-' + key + '="' + v + '"]').click()
    const change = (id, v, e = 'change') => {
      el(id).value = v
      el(id).dispatchEvent(new Event(e))
    }
    const image = (id) => {
      const c = el(id)
      return c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    }
    const diff = (a, b) => a.reduce((n, x, i) => n + Number(x !== b[i]), 0)
    const positions = () => el('xy').textContent.split(',').map(Number)
    const total = () => Number(el('sensitive').textContent)
    const gap = () => Number(el('error').textContent)
    const pose = () => Number(el('scrub').value)
    const running = () => document.body.hasAttribute('data-running')
    const glyph = (name) => {
      const u = one('#play use')
      check('glyph ' + name, u.getAttribute('href') === '#i-' + name && u.getBBox().width > 0)
    }
    function pixel(id, x, y) {
      return Array.from(el(id).getContext('2d').getImageData(x, y, 1, 1).data).slice(0, 3)
    }
    const hex = (rgb) =>
      '#' +
      rgb
        .map((v) => v.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
    function match(tag) {
      const [x, y] = positions()
      const w = el('portrait').width
      const d = w / 96
      const a = x - Math.max(0, Math.min(w - 23 * d, x - Math.floor((23 * d) / 2)))
      const b = y - Math.max(0, Math.min(w - 11 * d, y - Math.floor((11 * d) / 2)))
      const key = el('target').getAttribute('aria-pressed') === 'true' ? 'original' : 'inspect'
      const v = pixel('portrait', x, y)
      check(
        tag + ' sample',
        hex(v) === hex(pixel(key, a, b)) && hex(v) === el(key + 'Code').textContent,
      )
    }
    glyph('play')
    check('start', pose() === 2 && gap() === 81 && total() === 63 && !running())
    check('red', pixel('inspect', 11, 5)[0] === 115 && pixel('original', 11, 5)[0] === 34)
    match('first')
    const before = image('portrait')
    click('target')
    match('ref')
    const ref = image('portrait')
    check('comparison', diff(ref, before) > 0)
    sel('method', 'D2')
    check('fix', gap() === 0 && el('target').getAttribute('aria-pressed') === 'false')
    match('fix')
    sel('method', 'G1')
    check('exact return', diff(before, image('portrait')) === 0)
    click('worst')
    let worst = 0
    for (let i = 0; i < before.length; i++) worst = Math.max(worst, Math.abs(before[i] - ref[i]))
    check('worst', gap() === worst)
    match('worst')
    sel('case', 1)
    check('second', gap() === 46 && pose() === 9)
    sel('method', 'D2')
    check('residual', gap() === 24)
    sel('case', 2)
    check('alarm', pose() === 5 && total() === 18 && gap() === 106)
    for (const art of ['paint', 'round'])
      for (const sign of [1, -1]) {
        sel('art', art)
        sel('sign', sign)
        for (const i of [4, 5]) {
          change('scrub', i, 'input')
          for (const mode of ['ordinary', 'D1', 'D2', 'G1', 'G2', 'alarm']) {
            sel('method', mode)
            sel('aim', 'R')
            const r = image('portrait')
            sel('aim', 'L')
            const l = image('portrait')
            let n = 0
            for (let j = 0; j < l.length; j += 4)
              if (l[j] !== r[j] || l[j + 1] !== r[j + 1] || l[j + 2] !== r[j + 2]) n++
            check([art, sign, i, mode], n === total() && (mode === 'alarm') === n > 0)
            // A sealed lid can still have a blend error. Change only gaze.
            if (mode !== 'alarm') check('still', diff(l, r) === 0)
            match(mode)
          }
        }
      }
    sel('case', 0)
    sel('method', 'alarm')
    check('open test matches reference', gap() === 0 && el('worst').disabled)
    sel('method', 'G1')
    click('play')
    advance(0)
    glyph('pause')
    advance(249)
    check('two steps', pose() === 4 && running())
    advance(1)
    check('three steps', pose() === 5)
    click('play')
    advance(1000)
    check('stop', pose() === 5 && !running())
    click('prev')
    click('next')
    click('play')
    advance(0)
    advance(1000)
    glyph('again')
    check('end', pose() === 12 && !running() && el('next').disabled)
    click('play')
    advance(0)
    check('again', pose() === 0 && running() && el('prev').disabled)
    change('lang', 'fr')
    check('language', !running() && document.documentElement.lang === 'fr')
    change('scrub', 2, 'input')
    check('no locale change to pixels', diff(before, image('portrait')) === 0)
    click('focus')
    check('connected link', el('url').value.endsWith('#fr/paint/-1/2/G1/R/96/-/-/0/0'))
    click('native')
    check('native', Math.abs(el('portrait').getBoundingClientRect().width - 96) < 0.5)
    return mistakes
  })
  assert.deepEqual(issues, [])
  await p.close()
  console.log(engine, 'source colors, gaze masks, clock, reference and selection')
}

async function interact() {
  const p = await page('ko', true)
  const running = () => p.evaluate(() => document.body.hasAttribute('data-running'))
  const ready = () =>
    p.waitForFunction(
      () => !document.body.hasAttribute('data-loading') && document.body.dataset.size === '288',
      null,
      { timeout: 60000 },
    )
  const link = () => p.locator('#url').inputValue()
  const xy = () => p.locator('#xy').textContent()
  const btn = async (s) => p.locator(s).tap()
  await ready()
  assert.equal(await p.locator('#portrait').getAttribute('width'), '288')
  const before = await p.locator('#portrait').evaluate((c) => c.toDataURL())
  await btn('#native')
  assert.equal((await p.locator('#portrait').boundingBox()).width, 288)
  await btn('#native')
  await btn('[data-case="0"]')
  const r = await p.locator('#portrait').boundingBox()
  const x = Math.round(r.x + r.width * 0.31),
    y = Math.round(r.y + r.height * 0.61)
  await p.locator('#portrait').evaluate((c) => {
    c.addEventListener(
      'click',
      (e) => {
        const k = c.getBoundingClientRect()
        window.tap = [e.clientX, e.clientY, k.left, k.top, k.width]
      },
      { capture: true, once: true },
    )
  })
  await p.touchscreen.tap(x, y)
  const [u, v, ox, oy, w] = await p.evaluate(() => window.tap)
  assert.ok(Math.abs(u - x) <= 1 && Math.abs(v - y) <= 1)
  const a = Math.floor(((u - ox) * 96) / w),
    b = Math.floor(((v - oy) * 96) / w)
  assert.equal(await xy(), a + ', ' + b)
  await p.locator('#portrait').focus()
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('ArrowUp')
  assert.equal(await xy(), a + 1 + ', ' + (b - 1))
  await p.locator('#pick').selectOption('D2')
  await p.locator('#gaze').selectOption('L')
  assert.ok((await link()).endsWith('#ko/paint/-1/2/D2/L/96/' + (a + 1) + '/' + (b - 1) + '/0/0'))
  await btn('#target')
  assert.equal(await p.locator('#target').getAttribute('aria-pressed'), 'true')
  await btn('#native')
  const href = await link()
  const second = await page(href.split('#')[1])
  assert.equal(await second.locator('#url').inputValue(), href)
  assert.equal(await second.locator('#native').getAttribute('aria-pressed'), 'true')
  await second.close()
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: null, configurable: true })
  })
  await btn('#copy')
  assert.equal(await p.locator('#url').isVisible(), true)
  assert.equal(await p.locator('#url').evaluate((e) => e.selectionEnd === e.value.length), true)
  await btn('[data-case="0"]')
  await p.locator('#portrait').focus()
  await p.keyboard.press('Space')
  assert.equal(await running(), true)
  await p.keyboard.press('Escape')
  assert.equal(await running(), false)
  await btn('#reset')
  await ready()
  const same = () => p.locator('#portrait').evaluate((c, data) => c.toDataURL() === data, before)
  assert.equal(await same(), true)
  await p.evaluate(() => {
    // Replace a running preload, two reoriented portraits and a link change.
    document.getElementById('play').click()
    document.querySelector('[data-art=round]').click()
    document.querySelector('[data-sign="1"]').click()
    document.getElementById('next').click()
    location.hash = '#fr/round/-1/5/alarm/L/288/0/0/1/0'
  })
  await p.waitForFunction(() => document.documentElement.lang === 'fr')
  await ready()
  assert.equal(await xy(), '0, 0')
  assert.equal(await running(), false)
  assert.ok((await link()).endsWith('#fr/round/-1/5/alarm/L/288/0/0/1/0'))
  assert.ok(Number(await p.locator('#sensitive').textContent()) > 0)
  await p.locator('#portrait').focus()
  await p.keyboard.press('ArrowLeft')
  await p.keyboard.press('ArrowUp')
  assert.equal(await xy(), '0, 0')
  await btn('#reset')
  await ready()
  assert.equal(await same(), true)
  await p.locator('#play').focus()
  await p.keyboard.press('Space')
  await p.waitForFunction(() => document.body.hasAttribute('data-running'))
  await p.waitForFunction(
    () => !document.body.hasAttribute('data-running') && document.body.dataset.pose === '12',
    null,
    { timeout: 90000 },
  )
  await ready()
  assert.equal(await p.locator('#scrub').inputValue(), '12')
  await btn('#play')
  await p.waitForFunction(() => Number(document.getElementById('scrub').value) < 12)
  await p.keyboard.press('Escape')
  assert.equal(await running(), false)
  await p.evaluate(() => {
    location.hash = 'constructor/__proto__/4/24/target/other/900/0/1024/110/invalid'
  })
  await p.waitForFunction(() =>
    document.getElementById('url').value.endsWith('#en/paint/-1/2/G1/R/96/-/-/0/0'),
  )
  await p.close()
  console.log(engine, 'touch, key, link, fallback clipboard, interrupted load and 288 px playback')
}
try {
  if (!process.argv.includes('--layouts')) {
    await measure()
    await interact()
  }
  if (!process.argv.includes('--play')) await layouts()
  assert.deepEqual(errors, [])
  assert.deepEqual(external, [])
} finally {
  await browser.close()
}
