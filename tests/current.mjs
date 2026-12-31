/** Test the published First Light and the bundled file independently. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { openBrowser, engine } from './engines.mjs'
const file = process.argv.includes('--file')
const at = file
  ? new URL('../skills/realism-lab/scripts/current.html', import.meta.url)
  : new URL('current/', process.env.LAB_URL || 'http://127.0.0.1:4196/')
const clean = (s) => s.replaceAll('\r\n', '\n')
const text = async (name) => clean(await readFile(new URL(name, import.meta.url), 'utf8'))
const html = await text('../docs/current/index.html')
assert.equal(html, await text('../skills/realism-lab/scripts/current.html'))
const langs = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'fr', 'de', 'es', 'pt-BR']
const errors = [],
  external = []
const browser = await openBrowser({ channel: process.env.LAB_GPU === '1' ? 'chrome' : 'chromium' })
async function page(tag, mobile = false, controlled = false, init) {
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
  if (init) await p.addInitScript(init)
  const r = await p.goto(at.href + '#' + tag, { waitUntil: 'load' })
  if (!file) assert.equal(clean(await r.text()), html)
  await p.locator('body[data-ready]').waitFor({ state: 'attached' })
  assert.equal(await p.locator('#player').getAttribute('data-job'), 'paused')
  return p
}
async function layouts() {
  const p = await page('en/cut')
  await p.evaluate(() => document.fonts.ready)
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
          'h1,h2,h3,button,select,#langName,summary,label,p:not(.sr),#player,#window,#transport,.identity,.tabs,.tools,.views,.rates,.buttons,.trace,.vector,#settings,.line,.language,#counter,footer a',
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
        checkNeighbours('header>*,#player,.compare,#readings,#settings,#notes,footer')
        checkNeighbours('main button,main input,header button,#lang,#stamp,#notes summary')
        checkNeighbours('.trace .line>*,.compare .line>*,#settings>div,#settings>label')
        checkNeighbours('footer a')
        const canvas = box(document.getElementById('view'))
        if (Math.abs(canvas.width / canvas.height - 16 / 9) > 0.01)
          flag('stretched', canvas.width, canvas.height)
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
        document.getElementById('notes').open = true
        for (let zoom of ['', '200%']) {
          doc.style.fontSize = zoom
          let home = null
          for (let mode of ['0', '6', '7']) {
            document.querySelector('[data-rate="' + mode + '"]').click()
            detect(lang, mode, zoom)
            const scene = box(document.querySelector('#scene'))
            const stable = [scene.left, scene.top, scene.width, scene.height]
            if (!home) home = stable
            if (stable.some((v, i) => Math.abs(v - home[i]) > 1))
              list.push([lang, mode, zoom, 'shift', home.map(Math.round), stable.map(Math.round)])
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

async function theatre() {
  const p = await page('en/cut')
  await p.evaluate(() => document.fonts.ready)
  const issues = []
  let checks = 0
  await p.locator('#full').click()
  for (const [width, height] of [
    [280, 580],
    [320, 680],
    [375, 820],
    [844, 390],
    [500, 320],
    [1024, 768],
    [1221, 858],
    [1450, 910],
  ]) {
    await p.setViewportSize({ width, height })
    const rows = await p.evaluate((langs) => {
      const doc = document.documentElement,
        lang = document.querySelector('#lang')
      const list = []
      for (let tag of langs) {
        lang.value = tag
        lang.dispatchEvent(new Event('change'))
        for (let size of ['', '200%']) {
          doc.style.fontSize = size
          const port = document.getElementById('player')
          const issue = (...what) => list.push([tag, size, ...what])
          if (port.scrollWidth > port.clientWidth + 1) issue('port', port.clientWidth, port.scrollWidth)
          const obstacles = []
          for (const node of port.querySelectorAll('button,input,#stamp,canvas')) {
            const r = node.getBoundingClientRect()
            if (
              r.x < -0.5 ||
              r.right > port.clientWidth + 0.5 ||
              r.y < -0.5 ||
              r.bottom > port.scrollHeight + 0.5 ||
              r.width <= 1 ||
              r.height <= 1 ||
              node.scrollWidth > node.clientWidth + 2
            ) {
              issue(
                node.id,
                Math.round(r.x),
                Math.round(r.y),
                Math.round(r.width),
                Math.round(r.height),
                port.clientWidth,
                port.clientHeight,
              )
            }
            if (node.id === 'view') continue
            for (const [a, n] of obstacles)
              if (
                Math.min(r.bottom, a.bottom) - Math.max(r.top, a.top) > 1 &&
                Math.min(r.right, a.right) - Math.max(r.x, a.x) > 1
              )
                issue('overlap', n, node.id)
            obstacles.push([r, node.id])
          }
          doc.style.fontSize = ''
        }
      }
      return list
    }, langs)
    checks += 2 * langs.length
    if (rows.length) issues.push([width, rows.length, rows.slice(0, 3)])
  }
  await p.close()
  if (issues.length) console.log(JSON.stringify(issues))
  assert.deepEqual(issues, [])
  console.log(engine, checks, 'large views')
}
async function transport(tag) {
  const p = await page(tag, false, true)
  await p.evaluate(() => document.fonts.ready)
  const click = (s) => p.locator(s).dispatchEvent('click')
  const clock = (ms) => p.evaluate((n) => window.advance(n), ms)
  const canvas = () =>
    p.evaluate(() => {
      const v = document.getElementById('view')
      const g = document.createElement('canvas')
      g.width = 160
      g.height = 90
      const c = g.getContext('2d')
      c.drawImage(v, 0, 0, 160, 90)
      const pixels = c.getImageData(0, 0, 160, 90).data
      const colors = new Set()
      let h = 0
      for (let i = 0; i < pixels.length; i += 4) {
        const rgb = pixels[i] * 65536 + pixels[i + 1] * 256 + pixels[i + 2]
        h = Math.imul(h ^ rgb, 16777619)
        colors.add(rgb)
      }
      const r = v.getBoundingClientRect()
      return [h, colors.size, r.left, r.top, r.width, r.height]
    })
  const is = async (tick, job, moving, signs) => {
    const view = await p.evaluate(() => {
      const id = (s) => document.getElementById(s)
      return [
        +id('player').dataset.tick,
        id('player').dataset.job,
        id('boat').getAttribute('aria-pressed') === 'true',
        [+id('sign2').dataset.sign, +id('sign12').dataset.sign],
        +id('seek').value,
        id('counter').hidden,
      ]
    })
    assert.deepEqual(view, [tick, job, moving, signs, tick, job !== 'pair'])
  }
  const kind = await p.locator('#player').getAttribute('data-kind')
  if (tag.endsWith('cut')) assert.equal(kind, 'section')
  else if (engine === 'chromium' && process.env.LAB_GPU === '1') assert.equal(kind, 'webgl2')
  else assert.ok(['section', 'webgl2'].includes(kind))
  const left = [-1, 1],
    right = [1, 1]
  await is(360, 'paused', true, left)
  const origin = await canvas()
  assert.ok(origin[1] > 450, String(origin))
  await click('#pair')
  await is(240, 'pair', false, right)
  await clock(100)
  const still = await canvas()
  assert.notEqual(still[0], origin[0])
  await clock(2000)
  await is(360, 'pair', false, right)
  assert.deepEqual(await canvas(), origin)
  await clock(1990)
  await is(479, 'pair', false, right)
  await clock(10)
  await is(240, 'pair', true, left)
  assert.notEqual((await canvas())[0], still[0])
  await clock(2000)
  await is(360, 'pair', true, left)
  assert.deepEqual(await canvas(), origin)
  await clock(2031)
  await is(480, 'paused', true, left)
  await click('#anchor')
  await click('#play')
  await clock(0)
  await clock(987)
  await is(419, 'single', true, left)
  await click('#scene')
  await clock(768)
  await is(419, 'paused', true, left)
  await click('#prev')
  await click('#next')
  await is(419, 'paused', true, left)
  await click('#scene')
  await clock(0)
  await clock(5900)
  await is(720, 'paused', true, left)
  assert.ok(await p.locator('#next').isDisabled())
  await click('#play')
  await is(0, 'single', true, left)
  assert.ok(await p.locator('#prev').isDisabled())
  await click('[data-rate="6"]')
  await clock(10)
  await is(0, 'paused', true, [0, 1])
  await click('[data-rate="5"]')
  await is(0, 'paused', true, right)
  await click('[data-rate="0"]')
  await is(0, 'paused', false, right)
  await click('#boat')
  await is(0, 'paused', true, right)
  assert.equal(await p.locator('#speed').inputValue(), '5')
  const params = await canvas()
  await click('[data-side="-1"]')
  await is(0, 'paused', true, left)
  // At t=0 cos(kx) = cos(-kx). Changing the sign changes velocity, not height.
  assert.equal(params[0], (await canvas())[0])
  await click('#next')
  const rev = await canvas()
  await click('[data-side="1"]')
  assert.notEqual(rev[0], (await canvas())[0])
  await click('[data-side="-1"]')
  await click('[data-blur="12"]')
  assert.notEqual(rev[0], (await canvas())[0])
  await click('#shore')
  await is(1, 'paused', false, left)
  await click('#reset')
  await click(tag.endsWith('cut') ? '#two' : '#anchor')
  await is(360, 'paused', true, left)
  assert.deepEqual(await canvas(), origin)
  await p.close()
  console.log(engine, tag, kind, 'compared four seconds twice, reached the same view at 6 s')
}

async function hands() {
  const p = await page('ko/cut', true, false, () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw new Error('no access')
        },
      },
    })
  })
  const tick = async () => +(await p.locator('#seek').inputValue())
  await p.locator('#next').tap()
  assert.equal(await tick(), 361)
  await p.locator('#play').focus()
  await p.keyboard.press('ArrowLeft')
  assert.equal(await tick(), 360)
  await p.locator('#speed').focus()
  await p.keyboard.press('ArrowRight')
  assert.equal(await tick(), 360)
  assert.equal(await p.locator('#speed').inputValue(), '7.1')
  await p.locator('#seek').focus()
  await p.keyboard.press('End')
  assert.equal(await tick(), 720)
  await p.locator('#prev').tap()
  assert.equal(await tick(), 719)
  await p.locator('[data-side="-1"]').tap()
  await p.locator('[data-blur="2"]').tap()
  await p.locator('#detail').uncheck()
  await p.locator('#lang').selectOption('fr')
  await p.locator('#copy').tap()
  await p.locator('#url').waitFor()
  assert.equal(
    await p.locator('#url').inputValue(),
    'https://dlcksghl159.github.io/realism-lab/current/#fr/cut/ride/71/L/2/0/719',
  )
  assert.equal(await p.evaluate(() => document.getElementById('url').selectionStart), 0)
  await p.keyboard.press('Escape')
  assert.ok(await p.locator('#url').isHidden())
  await p.locator('#full').tap()
  assert.equal(await p.locator('#full').getAttribute('aria-pressed'), 'true')
  assert.ok(await p.locator('header').evaluate((n) => n.inert))
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#full').getAttribute('aria-pressed'), 'false')
  assert.equal(await p.evaluate(() => document.activeElement.id), 'full')
  await p.locator('#anchor').tap()
  await p.locator('#scene').tap()
  await p.locator('#player[data-job="single"]').waitFor()
  await p.locator('#player:not([data-tick="360"])').waitFor()
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#player').getAttribute('data-job'), 'paused')
  await p.evaluate(() => {
    location.hash = '#es/cut/still/15/R/12/1/246'
  })
  await p.locator('#player[data-tick="246"]').waitFor()
  assert.equal(await p.locator('html').getAttribute('lang'), 'es')
  assert.equal(await p.locator('#speed').inputValue(), '0')
  await p.locator('#boat').tap()
  assert.equal(await p.locator('#speed').inputValue(), '1.5')
  assert.equal(
    await p.locator('#home').getAttribute('href'),
    'https://dlcksghl159.github.io/realism-lab/index.es.html',
  )
  await p.close()
}
async function fallback() {
  const p = await page('ja/cross', false, false, () => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (key, ...args) {
      return key === 'webgl2' ? null : get.call(this, key, ...args)
    }
  })
  assert.ok(await p.locator('#warning').isVisible())
  assert.ok(await p.locator('#three').isDisabled())
  assert.equal(await p.locator('#player').getAttribute('data-kind'), 'section')
  await p.locator('#next').click()
  await p.locator('#retry').click()
  assert.equal(await p.locator('#seek').inputValue(), '361')
  assert.equal(await p.locator('#sign2').getAttribute('data-sign'), '-1')
  await p.locator('#two').click()
  assert.ok(await p.locator('#warning').isHidden())
  await p.close()
}
try {
  if (!process.argv.includes('--layouts')) {
    await transport('ko')
    await transport('en/cut')
    await hands()
    await fallback()
  }
  if (!process.argv.includes('--play')) {
    await layouts()
    await theatre()
  }
  assert.deepEqual(external, [])
  assert.deepEqual(errors, [])
  console.log(engine, file ? 'offline' : at.href, 'passed')
} finally {
  await browser.close()
}
