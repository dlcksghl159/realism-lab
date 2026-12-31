/** Test the published Snow Post and the bundled file independently. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { openBrowser, engine } from './engines.mjs'
const file = process.argv.includes('--file')
const at = file
  ? new URL('../skills/realism-lab/scripts/upbeat.html', import.meta.url)
  : new URL('upbeat/', process.env.LAB_URL || 'http://127.0.0.1:4196/')
const clean = (s) => s.replaceAll('\r\n', '\n')
const text = async (name) => clean(await readFile(new URL(name, import.meta.url), 'utf8'))
const html = await text('../docs/upbeat/index.html')
assert.equal(html, await text('../skills/realism-lab/scripts/upbeat.html'))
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
    if (r.method() !== 'GET' || (!r.url().startsWith('data:') && r.url().split('#')[0] !== at.href))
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
  const p = await page('en')
  const issues = []
  let n = 0
  const sizes = process.argv.includes('--short')
    ? [320, 390, 671, 966, 1192, 1450]
    : [
        280, 320, 330, 366, 390, 419, 420, 421, 553, 590, 646, 670, 671, 780, 824, 920, 930, 931, 1022,
        1130, 1131, 1250, 1472, 1600,
      ]
  for (const width of sizes) {
    await p.setViewportSize({ width, height: width < 800 ? 764 : 852 })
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
        if (doc.scrollWidth > doc.clientWidth + 1) flag('doc', doc.clientWidth, doc.scrollWidth)
        for (const node of document.querySelectorAll(
          'h1,h2,h3,nav,button,select,summary,label,p:not(.sr),.panel,.pair,.numbers,.takes,.picks,.new,.transport,.player,.record,.inside,.instrument',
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
        checkNeighbours('header>*,.player,#cross,#edit,#aim,#blind,#about,#copy,footer')
        checkNeighbours('main button,main select,main input,.numbers,#stamp,#pointNote')
        checkNeighbours('.pair strong,.pair span,.pair b,.crossSection,#holds')
        checkNeighbours('#aim label, #aim > input,#aim .knob,.takes,.setting,.rig,.knob>h3')
        const canvas = box(document.getElementById('art'))
        if (Math.abs(canvas.width / canvas.height - 16 / 9) > 0.015) flag('stretched')
        const blank = Array.from(document.querySelectorAll('[data-t]')).filter(
          (n) => !n.textContent.trim() || /undefined|\{\w+\}/.test(n.textContent),
        )
        if (blank.length) flag('translation', blank[0].dataset.t)
      }
      for (let lang of languages) {
        loc.value = lang
        loc.dispatchEvent(new Event('change'))
        for (let mode of ['jump', 'line', 'blind']) {
          document.querySelector('[data-mode=' + mode + ']').click()
          document.getElementById('about').open = true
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
  if (issues.length) console.log(JSON.stringify(issues.slice(0, 4)), JSON.stringify(issues.slice(-2)))
  assert.equal(issues.length, 0)
  console.log(engine, n, 'localized layouts')
}

async function timeChecks() {
  const p = await page('ko', false, true)
  const issues = await p.evaluate(() => {
    const mistakes = []
    const verify = (name, v) => {
      if (!v) mistakes.push(name)
    }
    const el = (id) => document.getElementById(id),
      click = (id) => el(id).click()
    const one = (kind) => document.querySelector(kind)
    const sel = (k, v) => one('[data-' + k + '="' + v + '"]').click()
    function input(k, v, e = 'input') {
      const a = el(k)
      a.value = v
      a.dispatchEvent(new Event(e))
    }
    const active = () => document.body.hasAttribute('data-running')
    const tick = () => Number(el('scrub').value)
    const picture = (id = 'art') => {
      const c = el(id)
      return c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    }
    const diff = (a, b) => a.reduce((n, x, i) => n + Number(x !== b[i]), 0)
    const glyphs = (name) => {
      for (const node of document.querySelectorAll('use')) {
        const link = node.getAttribute('href')
        verify('missing icon ' + link, link && one(link)?.tagName === 'symbol')
        if (node.ownerSVGElement.getBoundingClientRect().width > 0)
          verify('empty icon ' + link, node.getBBox().width > 0 && node.getBBox().height > 0)
      }
      verify('transport ' + name, one('#play use').getAttribute('href') === '#i-' + name)
    }
    glyphs('play')
    const pose = picture()
    verify('first', document.documentElement.lang === 'ko' && tick() === 28 && !active())
    sel('take', 'U')
    verify('new drawing', diff(pose, picture()) > 100)
    click('play')
    advance(0)
    glyphs('pause')
    verify('start at ready', active() && tick() === -12)
    advance(200)
    verify('launch', tick() === 0)
    advance(250)
    verify('quarter', tick() === 15)
    click('play')
    advance(2000)
    verify('pause', !active() && tick() === 15)
    const still = picture()
    click('next')
    verify('step', tick() === 16)
    click('prev')
    verify('return', tick() === 15 && diff(still, picture()) === 0)
    input('rate', '0.25', 'change')
    click('play')
    advance(0)
    advance(1000)
    verify('quarter speed', tick() === 30)
    advance(1999)
    verify('last air', tick() === 59)
    advance(1)
    verify('landing', tick() === 60)
    advance(800)
    glyphs('again')
    verify('end', tick() === 72 && !active() && el('next').disabled)
    click('play')
    advance(0)
    input('duration', '90', 'change')
    verify('duration change', !active() && tick() === -12 && el('scrub').max === '102')
    input('scrub', '45')
    input('duration', '36', 'change')
    verify('relative position', tick() === 18)
    input('duration', '60', 'change')
    const body = picture()
    click('rig')
    verify('rig', diff(body, picture()) > 150000)
    click('rig')
    verify('rig reverse', diff(body, picture()) === 0)
    sel('mode', 'line')
    const target = picture('marks')
    const clean = (id) => el(id).textContent.replace(',', '.')
    verify(
      'first line',
      tick() === 15 && clean('rHeight') === '109.50 px' && clean('dHeight') === '123.57 px',
    )
    verify('first call', el('cross').dataset.same === 'false' && clean('dScore') === '통과')
    sel('point', '1')
    verify(
      'second line',
      tick() === 41 && clean('rHeight') === '126.37 px' && clean('dHeight') === '115.01 px',
    )
    verify('second call', el('cross').dataset.same === 'false' && clean('dScore') === '미달')
    sel('bind', 'pose')
    verify('fix', el('cross').dataset.same === 'true' && clean('rHeight') === clean('dHeight'))
    sel('point', '0')
    verify('repeated marks', diff(target, picture('marks')) === 0)
    input('gate', '30')
    input('height', '146')
    verify('tied game', clean('rScore') === '통과' && clean('dScore') === '미달')
    input('scrub', '10')
    verify('line fixed', tick() === 10 && el('gate').value === '30')
    click('seek')
    verify('back to the line', tick() === 30)
    const beforeLang = picture()
    input('lang', 'fr', 'change')
    verify('translate', diff(beforeLang, picture()) === 0 && document.documentElement.lang === 'fr')
    input('curve', 'linear', 'change')
    sel('take', 'D')
    input('lang', 'en', 'change')
    verify('updated URL', el('url').value.endsWith('#en/line/D/linear/body/60/30/1/0/30/146'))
    sel('mode', 'blind')
    verify('clean link', el('url').value.endsWith('upbeat/#en/blind'))
    for (const b of document.querySelectorAll('[data-choice]')) verify('disabled', b.disabled)
    const played = []
    for (const i of [0, 1, 2]) {
      sel('cut', i)
      advance(0)
      advance(450)
      glyphs('pause')
      verify('same frame', tick() === 15)
      played.push(picture())
      if (i === 1) {
        click('play')
        advance(100)
        click('play')
        advance(0)
      }
      advance(1000)
      glyphs('again')
      verify('played ' + i, !active() && tick() === 72)
      verify('withhold', el('blind').innerText.indexOf('Original') === -1)
    }
    verify(
      'different drawings',
      diff(played[0], played[1]) > 100 &&
        diff(played[1], played[2]) > 100 &&
        diff(played[0], played[2]) > 100,
    )
    sel('choice', 2)
    const names = () => Array.from(document.querySelectorAll('[data-cut] span'), (t) => t.innerText)
    verify('unmask', names().sort().join('/') === 'Original/Quicker fall/Quicker rise')
    verify(
      'lock',
      one('[data-choice="2"]').disabled &&
        one('[data-choice="2"]').getAttribute('aria-pressed') === 'true',
    )
    click('reshuffle')
    verify('reset', names().every((t) => t === 'Watch') && one('[data-choice]').disabled)
    input('scrub', '71')
    click('play')
    advance(0)
    advance(120)
    verify('skip not counted', one('[data-cut]').dataset.seen === 'false')
    input('lang', 'ja', 'change')
    sel('cut', 1)
    advance(0)
    window.dispatchEvent(new Event('pagehide'))
    verify('pause on hide', !active() && tick() === -12)
    return mistakes
  })
  assert.deepEqual(issues, [])
  await p.close()
  console.log(engine, 'three clocks, exact markers, shuffle, pause, replay and reveal')
}

async function interact() {
  const p = await page('ko/line', true)
  const active = () => p.evaluate(() => document.body.hasAttribute('data-running'))
  const gate = () => p.locator('#gate').inputValue()
  const frame = () => p.locator('#scrub').inputValue()
  const range = await p.locator('#screen').boundingBox()
  // Browser touch injection may quantize the requested point in CSS pixels.
  // Measure delivery independently from converting it into a height on the board.
  const x = Math.round(range.x + range.width / 2)
  const y = Math.round(range.y + range.height * 0.54)
  await p.locator('#screen').evaluate((el) => {
    el.addEventListener(
      'click',
      (e) => {
        const r = el.getBoundingClientRect()
        window.tapReading = [e.clientX, e.clientY, r.left, r.top, r.width, r.height]
      },
      { capture: true, once: true },
    )
  })
  await p.touchscreen.tap(x, y)
  const [dx, dy, left, top, width, pixels] = await p.evaluate(() => window.tapReading)
  assert.ok(Math.abs(dy - y) <= 1 && Math.abs(dx - x) <= 1)
  assert.equal(+(await gate()), Math.round(((dx - left - width / 2) / ((width * 440) / 960)) * 60) + 30)
  assert.ok(Math.abs(+(await gate()) - 30) <= 1)
  assert.equal(await gate(), await frame())
  const goal = +(await p.locator('#height').inputValue())
  assert.equal(goal, Math.round(((top + (397 * pixels) / 540 - dy) * 540) / pixels))
  await p.locator('[data-point="1"]').tap()
  assert.equal(await gate(), '41')
  await p.locator('#height').focus()
  await p.keyboard.press('ArrowUp')
  assert.equal(await p.locator('#height').inputValue(), '122')
  assert.equal(await frame(), '41')
  await p.locator('#screen').focus()
  await p.keyboard.press('ArrowRight')
  assert.equal(await frame(), '42')
  await p.keyboard.press('ArrowLeft')
  assert.equal(await frame(), '41')
  await p.locator('#rig').check()
  const href = await p.locator('#url').inputValue()
  assert.ok(href.endsWith('#ko/line/U/cubic/body/60/41/1/1/41/122'))
  const again = await page(href.split('#')[1])
  assert.equal(await again.locator('#url').inputValue(), href)
  assert.equal(await again.locator('#rig').isChecked(), true)
  await again.close()
  await p.locator('[data-mode="jump"]').tap()
  await p.locator('#rate').selectOption('0.25')
  await p.locator('#screen').tap()
  assert.ok(await active())
  await p.waitForFunction(() => Number(document.getElementById('scrub').value) >= -10)
  await p.keyboard.press('Escape')
  assert.ok(!(await active()))
  const stop = await frame()
  await p.waitForTimeout(45)
  assert.equal(await frame(), stop)
  await p.locator('#restart').tap()
  await p.locator('#rate').selectOption('1')
  await p.locator('#play').focus()
  await p.keyboard.press('Space')
  assert.ok(await active())
  await p.waitForFunction(() => !document.body.hasAttribute('data-running'))
  assert.equal(await frame(), '72')
  await p.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { value: null, configurable: true })
  })
  await p.locator('#copy').tap()
  assert.equal(await p.locator('#url').isVisible(), true)
  assert.equal(
    await p.evaluate(
      () => document.getElementById('url').selectionEnd === document.getElementById('url').value.length,
    ),
    true,
  )
  await p.evaluate(() => {
    location.hash = 'constructor/__proto__/X/null/invalid/1/NaN/8/undefined/5000/5.6'
  })
  await p.waitForFunction(() =>
    document.getElementById('url').value.endsWith('#en/jump/N/cubic/pose/60/28/1/0/15/116'),
  )
  await p.close()
  console.log(engine, 'touch, link round trip, rejected clipboard, keyboard and real playback')
}
try {
  if (!process.argv.includes('--layouts')) {
    await timeChecks()
    await interact()
  }
  if (!process.argv.includes('--play')) await layouts()
  assert.deepEqual(errors, [])
  assert.deepEqual(external, [])
} finally {
  await browser.close()
}
