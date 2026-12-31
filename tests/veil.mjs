/** Test the published Tideway and the bundled file independently. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { openBrowser, engine } from './engines.mjs'
const file = process.argv.includes('--file')
const at = file
  ? new URL('../skills/realism-lab/scripts/veil.html', import.meta.url)
  : new URL('veil/', process.env.LAB_URL || 'http://127.0.0.1:4196/')
const clean = (s) => s.replaceAll('\r\n', '\n')
const text = async (name) => clean(await readFile(new URL(name, import.meta.url), 'utf8'))
const html = await text('../docs/veil/index.html')
assert.equal(html, await text('../skills/realism-lab/scripts/veil.html'))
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
  const sizes = [280, 320, 366, 390, 548, 590, 621, 798, 840, 841, 920, 1021, 1250, 1472]
  for (const width of sizes) {
    await p.setViewportSize({ width, height: width < 800 ? 764 : 852 })
    const check = await p.evaluate((languages) => {
      const doc = document.documentElement
      const loc = document.getElementById('lang')
      const list = []
      const box = (x) => x.getBoundingClientRect()
      function name(n) {
        return n.id || n.dataset.t || n.dataset.air || n.outerHTML.slice(0, 40)
      }
      const detect = (lang, mode, zoom) => {
        const flag = (...why) => {
          list.push([lang, mode, zoom, ...why])
        }
        if (doc.scrollWidth > doc.clientWidth + 1) flag('doc', doc.clientWidth, doc.scrollWidth)
        for (const node of document.querySelectorAll(
          'h1,h2,h3,legend,figcaption,.views span,button,select,summary,fieldset,label,p:not(.sr),#score,.panel,.markers,.readings,.velocity',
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
        checkNeighbours('header>*,.watch,#switchboard,#rideNotes,#results,#study,#more,footer')
        checkNeighbours('#switchboard fieldset')
        checkNeighbours('.panel button,.panel input,#score')
        checkNeighbours('#pace legend,.velocity button,.velocity b')
        checkNeighbours('#targets legend,#choices')
      }
      for (let lang of languages) {
        loc.value = lang
        loc.dispatchEvent(new Event('change'))
        for (let mode of ['ride', 'guess', 'frames']) {
          document.getElementById(mode).click()
          document.getElementById('more').open = mode !== 'frames'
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
  if (issues.length) console.log(JSON.stringify(issues))
  assert.equal(issues.length, 0)
  console.log(engine, n, 'localized layouts')
}
async function motions() {
  const p = await page('ko/ride/side/depth/0/4/11/20', false, true)
  const result = await p.evaluate(() => {
    const el = (k) => document.getElementById(k)
    const click = (k) => el(k).click()
    const q = (s) => document.querySelector(s)
    const canvas = (id) => {
      const c = el(id)
      const bytes = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
      return new Uint32Array(bytes.buffer)
    }
    const delta = (a, b) => {
      if (a.length !== b.length) throw Error('Frame size')
      let n = 0
      for (let i = 0; i < a.length; i++) n += a[i] !== b[i]
      return n
    }
    const running = () => document.body.hasAttribute('data-running')
    const check = (value, why) => {
      if (!value) throw Error(why + ' ' + location.hash)
    }
    check(document.documentElement.lang === 'ko', 'Language')
    check(el('url').value.endsWith('#ko/ride/side/depth/0/4/11/20'), 'Route')
    const park = canvas('sideArt')
    window.advance(1000)
    check(0 === delta(park, canvas('sideArt')), 'Opt-in')
    click('run')
    window.advance(200)
    window.advance(125)
    check(running() && el('meter').textContent === '0.500 m', 'First tick')
    check(delta(park, canvas('sideArt')) > 10000, 'Motion')
    click('direction')
    window.advance(125)
    click('run')
    check(!running() && el('meter').textContent === '0.000 m', 'Return')
    check(delta(park, canvas('sideArt')) === 0, 'Initial pose')
    click('forward')
    check(el('url').value.includes('/95933.333/-4/'), 'Submillimetre link')
    click('back')
    check(el('url').value.includes('/0/-4/'), 'Exact link')
    click('near')
    click('posts')
    const diff = []
    for (const mode of ['clear', 'uniform', 'depth', 'permuted']) {
      q('[data-air="' + mode + '"]').click()
      click('far')
      const a = canvas('frontArt')
      click('close')
      const b = canvas('frontArt')
      check(delta(a, b) === 0, 'Deck ' + mode)
      click('posts')
      const mark = canvas('frontArt')
      click('far')
      const other = canvas('frontArt')
      const m = delta(mark, other)
      check(m > 1000 && delta(b, mark) > 1000 && delta(a, other) > 100, 'Posts ' + mode)
      diff.push(m)
      click('posts')
    }
    click('frames')
    check(!running() && el('cab').hidden, 'Study paused')
    let counts = []
    for (const pitch of ['world', 'screen']) {
      q('[data-pitch="' + pitch + '"]').click()
      for (let i = 0; i <= 10; i++) {
        click('f' + i)
        const different = delta(canvas('bandsA'), canvas('bandsB'))
        check(el('f' + i).getAttribute('aria-pressed') === 'true', 'Chosen')
        check(
          different === (pitch === 'screen' ? 69120 * Math.min(i, 10 - i) : 172800),
          'Pixels ' + different,
        )
        check(el('total').textContent.includes(different.toLocaleString('ko')), 'Number')
        check(el('url').value.endsWith('#ko/frames/' + i + '/' + pitch), 'Frame link')
        counts.push(different)
      }
    }
    click('guess')
    q('[data-target="12"]').click()
    const stop = () => {
      click('make')
      check(running() && q('#targets:disabled') && el('more').hidden && !el('quit').hidden, 'Trial')
      window.advance(0)
      for (let j = 0; j < 12; j++) window.advance(250)
      check(
        el('meter').textContent === '2.500 m' || el('meter').textContent === '0.000 m',
        'Hidden advance',
      )
      click('make')
      check(!running() && el('quit').hidden, 'At rest')
    }
    stop()
    check(el('score').textContent.includes('12.00'), 'Exact result')
    const result = el('score').textContent
    click('make')
    window.advance(10)
    window.advance(251)
    check(
      !running() &&
        !el('announce').textContent &&
        el('past').childElementCount === 1 &&
        result !== el('score').textContent,
      'Stall',
    )
    for (let i = 0; i < 7; i++) {
      click('make')
      window.advance(0)
      window.advance((i + 1) * 25)
      click('make')
    }
    check(el('past').childElementCount === 6, 'Most recent')
    click('erase')
    check(el('past').childElementCount === 0 && el('erase').disabled, 'Clear')
    return [diff, counts.length]
  })
  await p.close()
  console.log(engine, result, 'post contrasts and stripe counts')
}

const active = (p) => p.evaluate(() => document.body.hasAttribute('data-running'))
const bounds = async (p, s) => p.locator(s).boundingBox()
const outside = (r, w, h) =>
  !r || r.x < -0.5 || r.y < -0.5 || r.x + r.width > w + 0.5 || r.y + r.height > h + 0.5
async function guards() {
  const p = await page('en/guess/front/depth/0/8/11/12', true, true)
  const w = 375,
    h = 667
  await p.setViewportSize({ width: w, height: h })
  const action = p.locator('#make')
  const go = async () => {
    const r = await action.boundingBox()
    assert.ok(!outside(r, w, h))
    await p.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2)
  }
  const advance = async (ms) => p.evaluate((ms) => window.advance(ms), ms)
  const begin = async () => {
    await go()
    assert.equal(await active(p), true, 'tap')
    await advance(0)
  }
  const end = async () => assert.equal(await active(p), false, 'stays paused')
  const first = await action.boundingBox()
  await begin()
  assert.deepEqual(await action.boundingBox(), first)
  await advance(125)
  await go()
  await end()
  assert.match(await p.locator('#score').textContent(), /1.00 m/)
  assert.equal(await p.locator('#past li').count(), 1)
  await action.focus()
  await p.keyboard.press('Space')
  assert.equal(await active(p), true)
  await p.keyboard.down('Space')
  await p.keyboard.press('Escape')
  await p.keyboard.up('Space')
  await end()
  await begin()
  await p.locator('#quit').focus()
  await p.keyboard.press('Escape')
  await end()
  assert.equal(await p.evaluate(() => document.activeElement.id), 'make')
  await begin()
  const r = await action.boundingBox()
  await p.mouse.move(r.x + 15, r.y + 15)
  await p.mouse.down()
  await p.evaluate(() => {
    for (let i = 0; i < 18; i++) window.advance(250)
  })
  await end()
  assert.match(await p.locator('#score').textContent(), /limit/)
  await p.mouse.up()
  await end()
  assert.equal(await p.locator('#past li').count(), 1)
  await p.evaluate(() => {
    document.activeElement.blur()
    window.scrollTo(0, document.body.scrollHeight)
  })
  assert.ok((await action.boundingBox()).y < 0)
  await p.keyboard.press('Space')
  await end()
  const er = await bounds(p, '#erase')
  await p.mouse.click(er.x + er.width / 2, er.y + er.height / 2)
  await end()
  assert.equal(await p.locator('#past li').count(), 0)
  assert.ok(!outside(await action.boundingBox(), w, h))
  await begin()
  await p.setViewportSize({ width: 667, height: 320 })
  await p.waitForFunction(() => !document.body.hasAttribute('data-running'), null, { polling: 35 })
  assert.equal(await p.locator('#past li').count(), 0)
  assert.ok(!outside(await action.boundingBox(), 667, 320))
  await p.evaluate(() => document.querySelector('.watch').scrollIntoView())
  const v = await action.boundingBox()
  await p.touchscreen.tap(v.x + 20, v.y + 20)
  assert.equal(await active(p), true, 'Short landscape')
  const wide = await bounds(p, '#wide')
  await p.touchscreen.tap(wide.x + 10, wide.y + 10)
  assert.ok(await p.locator('#wide').isDisabled())
  assert.equal(await p.locator('#wide').getAttribute('aria-pressed'), 'false')
  for (const id of ['.screen', '#make', '#quit']) assert.ok(!outside(await bounds(p, id), 667, 320), id)
  await p.keyboard.press('Escape')
  await end()
  await p.touchscreen.tap(wide.x + 10, wide.y + 10)
  assert.equal(await p.locator('#wide').getAttribute('aria-pressed'), 'true')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#wide').getAttribute('aria-pressed'), 'false')
  await p.close()
  console.log(
    engine,
    'touch, Escape, deferred key and pointer release, offscreen space and landscape controls',
  )
}

async function free() {
  const p = await page('en/ride/side/depth/0/4/11/20', true)
  const fragment = async (s) => {
    await p.evaluate((k) => (location.hash = k), s)
    await p.waitForFunction((url) => document.getElementById('url').value.endsWith('#' + url), s)
  }
  const box = (s) => bounds(p, s)
  const c = (s) => p.locator(s)
  const hit = (s) => c(s).tap()
  await p.setViewportSize({ width: 375, height: 667 })
  await hit('#far')
  await hit('#close')
  assert.equal(await c('#meter').textContent(), '8.500 m')
  for (const item of ['.screen', '#far', '#close']) assert.ok(!outside(await box(item), 375, 667), item)
  await hit('#run')
  await p.waitForFunction(() => Number(document.getElementById('seek').value) > 8500)
  await hit('#run')
  assert.equal(await active(p), false)
  await c('#seek').focus()
  await p.keyboard.press('Home')
  await p.keyboard.press('ArrowRight')
  assert.equal(await c('#seek').getAttribute('aria-valuetext'), '0.001 m')
  await p.keyboard.press('End')
  assert.equal(await c('#meter').textContent(), '95.999 m')
  assert.ok((await c('#url').inputValue()).includes('/95999/'))
  await hit('#forward')
  const value = (await c('#url').inputValue()).split('#')[1]
  const picture = () => c('#frontArt').evaluate((c) => c.toDataURL())
  const a = await picture()
  await fragment('ja/frames/10/world')
  const lead = await c('#frameLead').textContent()
  await fragment('ko/frames/0/screen')
  await fragment('ja/frames/10/screen')
  assert.notEqual(lead, await c('#frameLead').textContent())
  await fragment(value)
  assert.ok(a === (await picture()), 'Paused link reproduces art')
  await hit('#run')
  await p.locator('summary').click()
  await p.waitForFunction(() => !document.body.hasAttribute('data-running'))
  await c('#url').focus()
  assert.ok(
    (await c('#url').inputValue()).startsWith(
      'https://dlcksghl159.github.io/realism-lab/veil/#en/ride/',
    ),
  )
  assert.ok(
    await p.evaluate(
      () => document.getElementById('url').selectionEnd === document.getElementById('url').value.length,
    ),
  )
  await p.evaluate(() => {
    location.hash = '__proto__/__proto__/unknown/odd/-5/NaN/22////'
  })
  await p.waitForFunction(() =>
    document.getElementById('url').value.endsWith('#en/ride/side/depth/0/4/11/20'),
  )
  assert.equal(await active(p), false)
  await p.close()
  console.log(engine, 'live clock, link round trip, touch and range controls')
}
try {
  await motions()
  await guards()
  await free()
  await layouts()
  assert.deepEqual(errors, [])
  assert.deepEqual(external, [])
} finally {
  await browser.close()
}
