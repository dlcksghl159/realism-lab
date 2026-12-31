/** Exercise the same Chime desk from disk or Pages. The native graph is muted. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright'
import { routeFrom, routeOf } from '../web/chime/desk/clip.mjs'

const args = process.argv.slice(2)
const file = args.includes('--file')
const langs = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'de', 'es', 'pt-BR', 'fr']
const engines = { chrome: chromium, chromium, firefox, webkit }
let base = process.env.LAB_URL || 'http://127.0.0.1:4196/'
const names = []
for (let i = 0; i < args.length; i++) {
  const arg = args[i]
  if (arg === '--base') {
    assert(args[i + 1] && !args[i + 1].startsWith('--'), 'Pass a root URL after --base')
    base = args[++i]
  }
  else if (arg === '--browser' || arg === '--browsers') {
    do {
      assert(args[i + 1] && !args[i + 1].startsWith('--'), 'Specify a browser')
      names.push(...args[++i].split(','))
    }
    while (arg === '--browsers' && args[i + 1] && !args[i + 1].startsWith('--'))
  } else assert(['--file', '--play', '--layouts', '--short'].includes(arg), arg)
}
if (!names.length) names.push(process.env.LAB_ENGINE || 'chromium')
assert(!args.includes('--layouts') || !args.includes('--play'), 'Select one subset or omit both flags')
const disk = new URL('../skills/realism-lab/scripts/chime.html', import.meta.url)
const site = new URL('../docs/chime/index.html', import.meta.url)
const at = file ? disk : new URL(base)
if (!file) {
  at.hash = ''
  if (!at.pathname.endsWith('/chime/index.html')) {
    if (!at.pathname.endsWith('/')) at.pathname += '/'
    if (!at.pathname.endsWith('/chime/')) at.pathname += 'chime/'
  }
}
const clean = (text) => text.replaceAll('\r\n', '\n')
const html = clean(await readFile(site, 'utf8'))
assert(html === clean(await readFile(disk, 'utf8')), 'The offline file and Pages differ')
assert(Buffer.byteLength(html) <= 450000)
const link = 'https://dlcksghl159.github.io/realism-lab/chime/'
for (const lang of langs) for (const mode of ['listen', 'follow']) {
  for (const sound of ['short', 'gap', 'steady', 'silent']) for (const edge of ['first', 'second']) {
    for (const offset of [-250, -125, 0, 125, 250]) {
      const h = '#' + [lang, mode, sound, edge, offset, 'tone', 1600, 'flat'].join('/') +
        (mode === 'follow' ? '/lower/closed' : '')
      assert.equal(routeOf(routeFrom(h, langs)), h)
    }
  }
}
const invalid = '#constructor/__proto__/missing/-/1e2/x/1601/1/null/closed'
assert.equal(routeOf(routeFrom(invalid, langs)), '#en/listen/short/first/0/workshop/0/glaze')

const state = (p) => p.evaluate(() => JSON.parse(window.render_game_to_text()))
const value = (p, id) => p.locator('#' + id).inputValue()
const frame = (p) => p.evaluate(() => Number(document.getElementById('scrub').value))
const go = (p, hash) => p.evaluate((s) => { location.hash = s }, hash)
const press = (p, key, val) => p.locator('[data-' + key + '="' + val + '"]').click()
const ready = (p, suffix) => p.waitForFunction((h) =>
  document.getElementById('url').value.endsWith(h), suffix, { polling: 25 })
const picture = (p, save = false) => p.evaluate((first) => {
  const c = document.getElementById('art')
  const pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
  if (first) window.beforePixels = pixels
  return !!window.beforePixels && pixels.length === window.beforePixels.length &&
    pixels.every((v, i) => window.beforePixels[i] === v)
}, save)

function inspectLayout({ langs, zooms }) {
  const d = document.documentElement
  const get = (id) => document.getElementById(id)
  const rect = (x) => x.getBoundingClientRect()
  const name = (x) => x.id || x.dataset.t || x.outerHTML.slice(0, 44)
  const choose = (k, v) => document.querySelector('[data-' + k + '="' + v + '"]').click()
  const issues = []
  const placements = new Map()
  let n = 0
  get('study').open = true
  function check(lang, mode, condition, zoom) {
    n++
    const problem = (...why) => {
      if (issues.length < 18) issues.push([d.clientWidth, lang, mode, condition, zoom, ...why])
    }
    if (d.scrollWidth > d.clientWidth + 1) problem('page', d.scrollWidth)
    if (d.lang !== lang || document.title !== document.querySelector('h1').textContent + ' · Realism Lab')
      problem('language')
    if (/\{\w+\}|\bundefined\b|\bNaN\b/.test(document.body.innerText)) problem('text')
    for (const x of document.querySelectorAll(
      'h1,h2,h3,button,label,select,p:not(.sr),summary,nav,section,header,footer,.work,.keys,.snaps,.transport,.picks,.tools,.inside,#stamp,.answers,.brand',
    )) {
      const r = rect(x)
      if (!r.width || !r.height) continue
      if (r.left < -1 || r.right > d.clientWidth + 1 ||
        x.scrollWidth > x.clientWidth + 2 || x.scrollHeight > x.clientHeight + 2) {
        problem('overflow', name(x), x.clientWidth, x.scrollWidth, x.clientHeight, x.scrollHeight)
      }
      if (x.matches('button,select,summary') && !x.innerText.trim() && !x.getAttribute('aria-label')) {
        problem('name', name(x))
      }
      if (x.matches('h1,h2,h3,button,select,[data-t]') &&
        /\{\w+\}|\bundefined\b/.test(x.getAttribute('aria-label') || '')) problem('label', name(x))
    }
    const nodes = Array.from(document.querySelectorAll('button,input,select,summary,a,#stamp,.guide,#ask,#answer'))
      .filter((x) => rect(x).width && rect(x).height)
    const rectangles = nodes.map(rect)
    for (let j = 0; j < nodes.length; j++) {
      const a = rectangles[j]
      if (nodes[j].matches('button,input,select,summary,a') && (a.width < 43.9 || a.height < 43.9))
        problem('small', name(nodes[j]), a.width, a.height)
      for (let i = 0; i < j; i++) {
        const b = rectangles[i]
        if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1)
          problem('overlap', name(nodes[i]), name(nodes[j]))
      }
    }
    const surface = rect(get('art'))
    if (Math.abs(surface.width / surface.height - 16 / 9) > .005) problem('stretched')
    if (surface.width < Math.min(200, d.clientWidth * .8)) problem('tiny board')
    if (innerHeight <= 580 && zoom === '100%' && surface.bottom + scrollY > innerHeight + 1)
      problem('landscape board cut off', surface.bottom + scrollY, innerHeight)
    const id = lang + zoom
    const coordinates = [surface.left, surface.top + scrollY, surface.width, surface.height]
    if (placements.has(id) && coordinates.some((v, i) => Math.abs(v - placements.get(id)[i]) > .25))
      problem('board moved', placements.get(id), coordinates)
    placements.set(id, coordinates)
  }
  for (const zoom of zooms) {
    d.style.fontSize = zoom
    for (const [mode, condition, signal] of [
      ['listen', 'gap', 'workshop'], ['follow', 'steady', 'workshop'], ['follow', 'gap', 'tone'],
    ]) {
      choose('mode', mode)
      choose('signal', signal)
      choose('sound', condition)
      window.advanceTime(1601)
      if (condition === 'gap') choose('answer', 1)
      for (const lang of langs) {
        get('lang').value = lang
        get('lang').dispatchEvent(new Event('change'))
        check(lang, mode, condition, zoom)
      }
    }
  }
  d.style.fontSize = ''
  return { issues, n }
}

async function layouts(name, page) {
  const p = await page('en/listen/gap/second/-250/workshop/0/glaze', 'missing')
  const issues = []
  let total = 0
  const widths = args.includes('--short') ? [280, 390, 715, 980, 1376] :
    [280, 320, 360, 390, 420, 480, 600, 710, 716, 790, 938, 941, 1024, 1148, 1150, 1200, 1280, 1440, 1680]
  const turned = args.includes('--short') ? [[844,390]] :
    [[568,320], [667,375], [780,360], [844,390], [915,412], [1280,544]]
  const sizes = widths.map((w) => [w, w < 760 ? 780 : 840]).concat(turned)
  for (const [width, height] of sizes) {
    await p.setViewportSize({ width, height })
    const result = await p.evaluate(inspectLayout, { langs, zooms: ['100%', '200%'] })
    if (result.issues.length) issues.push(...result.issues)
    total += result.n
  }
  await p.close()
  if (issues.length) console.log(JSON.stringify(issues.slice(0, 6)), JSON.stringify(issues.slice(-4)))
  assert.equal(issues.length, 0, 'overflow, small target or overlap')
  console.log(name, total, 'localized layouts at normal and double type')
}

// Chromium exposes both system palettes to the headless layout check.
async function contrast(name, page) {
  if (engines[name] !== chromium) return
  const p = await page('fr/follow/gap/second/-125/workshop/675/glaze/lower', 'missing', true)
  for (const colorScheme of ['light', 'dark']) {
    await p.emulateMedia({ forcedColors: 'active', colorScheme, reducedMotion: 'reduce' })
    await p.locator('#scrub').focus()
    await p.keyboard.press('ArrowRight')
    assert(await p.evaluate(() => {
      const key = document.querySelector('.keys button[aria-pressed="true"]')
      const color = (el) => getComputedStyle(el).color
      return matchMedia('(forced-colors: active)').matches &&
        [...key.querySelectorAll('svg')].every((icon) => color(icon) === color(key)) &&
        getComputedStyle(document.getElementById('scrub')).opacity === '1' &&
        getComputedStyle(document.querySelector('.railArt')).display === 'none'
    }), 'Use system ink for selected icons and a native slider in ' + colorScheme)
  }
  assert.equal(await frame(p), 677)
  await p.close()
  console.log(name, 'light and dark forced colors')
}

// A real context behind one muted destination for touch playback. The mock
// records raw mono buffers and lets each frame sample an exact render clock.
function prepare(kind) {
  const Native = window.AudioContext || window.webkitAudioContext
  const probe = window.probe = { created: 0, native: !!Native, voices: [], ramps: [] }
  const noop = () => {}
  function muted() {
    probe.created++
    const context = new Native()
    const bus = context.createGain()
    bus.gain.value = 0
    bus.connect(context.destination)
    return new Proxy(context, { get(target, key) {
      if (key === 'destination') return bus
      const v = target[key]
      return typeof v === 'function' ? v.bind(target) : v
    } })
  }
  class Context extends EventTarget {
    constructor() {
      super()
      probe.created++
      probe.context = this
      this.state = kind === 'pending' ? 'suspended' : 'running'
      this.sampleRate = 44100
      this.currentTime = 0
      this.destination = {}
    }
    createBuffer(channels, size, rate) {
      if (channels !== 1 || size !== 70560 || rate !== 44100) throw Error('Expected one mono buffer')
      const pcm = new Float32Array(size)
      return { getChannelData: () => pcm }
    }
    createBufferSource() {
      const v = { connect: noop, disconnect() { v.off = true }, stop(time) { v.stopAt = time ?? 0 },
        start(time) { v.at = time } }
      probe.voices.push(v)
      return v
    }
    createGain() {
      return { connect: noop, disconnect: noop, gain: {
        cancelScheduledValues: noop, setValueAtTime: noop,
        linearRampToValueAtTime: (v, t) => probe.ramps.push([v, t - this.currentTime]),
      } }
    }
    resume() {
      return new Promise((resolve) => {
        probe.resume = () => {
          this.state = 'running'
          this.dispatchEvent(new Event('statechange'))
          resolve()
        }
      })
    }
    close() { this.state = 'closed' }
  }
  Object.defineProperty(window, 'webkitAudioContext', { configurable: true, value: undefined })
  const audio = kind === 'native' ? (Native ? muted : undefined) : kind === 'missing' ? undefined : Context
  Object.defineProperty(window, 'AudioContext', { configurable: true, value: audio })
  // The suite never changes the system clipboard.
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
    writeText(text) { probe.link = text; return Promise.resolve() },
  } })
}
const atMs = (p, t) => p.evaluate(async (ms) => {
  const a = window.probe
  a.context.currentTime = a.voices.at(-1).at + ms / 1000
  await new Promise((ok) => requestAnimationFrame(ok))
  return JSON.parse(window.render_game_to_text())
}, t)

async function sounds(name, page) {
  const p = await page('en')
  assert.deepEqual((await state(p)).pictureMs, { contact: 675, overlap: 800, separation: 925 })
  assert.equal(await value(p, 'url'), link + '#en/listen/short/first/0/workshop/0/glaze')
  const records = [['short', 0], ['gap', 1], ['silent', 2], ['steady', 2]]
  for (const [condition, answer] of records) {
    await press(p, 'sound', condition)
    assert.equal((await state(p)).clock, 'context')
    assert.equal(await frame(p), 0)
    assert(await p.locator('[data-answer="0"]').isDisabled())
    assert.equal((await atMs(p, -10)).timeMs, 0)
    await atMs(p, 788.579)
    const at = await atMs(p, 875)
    assert(Math.abs(at.timeMs - 875) < 1e-7)
    assert.equal(at.clip, condition)
    assert.equal(at.rate, 44100)
    assert.equal(at.audio, 'buffer')
    assert(await picture(p, condition === 'short'), 'Each mix must draw the same picture ' + condition)
    const finish = await atMs(p, 1601)
    assert.equal(finish.clock, 'stopped')
    assert.equal(finish.timeMs, 1600)
    assert.deepEqual(finish.drawMs, { before: 788.579, after: 875 })
    assert.match(await p.locator('#observed').textContent(), /788\.579\sms.*875\sms/)
    assert.deepEqual(finish.choices, ['pass', 'return', 'unsure'])
    await press(p, 'answer', answer)
    assert.equal((await state(p)).answers[condition], finish.choices[answer])
    const key = p.locator('[data-sound="' + condition + '"]')
    assert(await key.locator('.reply').isVisible())
  }
  const report = await p.evaluate(() => {
    const [short, gap, silent, steady] = window.probe.voices.map((x) => x.buffer.getChannelData(0))
    const report = { errors: 0, changed: 0, silent: 0, current: window.probe.created }
    for (let i = 0; i < steady.length; i++) {
      const inside = i >= 35280 && i < 39690
      if (silent[i] !== 0 || (!inside && (short[i] !== 0 || gap[i] !== steady[i]))) report.errors++
      if (gap[i] !== steady[i]) report.changed++
      if (inside && gap[i] === 0) report.silent++
    }
    if (!short.some((v) => Math.abs(v) > .005)) report.errors++
    return report
  })
  assert.deepEqual(report, { errors: 0, changed: 4410, silent: 4234, current: 1 })
  await p.locator('#compare').click()
  assert.equal((await state(p)).clip, 'gap')
  await press(p, 'edge', 'second')
  assert.equal((await state(p)).clock, 'stopped')
  assert.equal(await p.evaluate(() => window.probe.voices.at(-1).stopAt), 0)
  assert.equal(await frame(p), 800)
  assert.deepEqual((await state(p)).answers, { silent: 'unsure', steady: 'unsure' })
  await press(p, 'at', '-125')
  assert.equal(await frame(p), 675)
  const now = await state(p)
  assert.equal(now.drawMs, null)
  assert(Math.abs(now.soundMs.first - 575) < .02)
  assert(Math.abs(now.soundMs.second - 675) < .02)
  await p.locator('#play').click()
  await atMs(p, 675)
  const left = (await state(p)).rows[0].left
  assert(Math.abs(left - 440) < 1e-8)
  assert.match(await p.locator('#sample').textContent(), /44100.*25358.*29767/)
  await p.keyboard.press('Escape')
  assert.equal((await state(p)).clock, 'stopped')
  assert.equal(await frame(p), 675)
  const [gain, release] = await p.evaluate(() => window.probe.ramps.at(-1))
  assert.equal(gain, 0)
  assert(Math.abs(release - .004) < 1e-9)
  await p.locator('summary').click()
  await press(p, 'time', 'first')
  assert.equal(await frame(p), 575)
  await press(p, 'time', 'second')
  assert.equal(await frame(p), 675)
  await press(p, 'time', 'separation')
  assert.equal(await frame(p), 925)
  await picture(p, true)
  await press(p, 'surface', 'flat')
  assert(!(await picture(p)))
  assert.equal(await frame(p), 925)
  await press(p, 'surface', 'glaze')
  assert(await picture(p))
  await press(p, 'signal', 'tone')
  assert(await picture(p))
  await p.locator('#lang').selectOption('ko')
  assert.equal(await p.locator('h1').innerText(), '울림')
  assert.equal(await value(p, 'url'), link + '#ko/listen/gap/second/-125/tone/925/glaze')
  await p.locator('#copy').click()
  assert.equal(await p.evaluate(() => window.probe.link), await value(p, 'url'))
  await p.waitForFunction(() => location.hash === '#ko/listen/gap/second/-125/tone/925/glaze')
  await p.locator('#reset').click()
  assert.equal(await value(p, 'url'), link + '#ko/listen/short/first/0/workshop/0/glaze')
  await p.close()
  console.log(name, 'identical picture, four scheduled buffers, both edges, markers, reset and 4 ms stop')
}

async function follow(name, page) {
  const p = await page('ja/follow/gap/second/125/workshop/0/glaze/lower')
  assert.deepEqual((await state(p)).rows.map((x) => x.flower), [224, 224])
  await p.locator('#screen').click()
  await atMs(p, 800)
  assert.deepEqual((await state(p)).rows.map((x) => Math.round(x.flower)), [480, 480])
  await atMs(p, 1500)
  assert.deepEqual((await state(p)).rows.map((x) => Math.round(x.flower)), [256, 704])
  const covered = await atMs(p, 1601)
  assert(covered.covered && !covered.rows.some((x) => 'flower' in x))
  assert.deepEqual(covered.choices, ['upper', 'lower', 'unsure'])
  await picture(p, true)
  const hidden = await value(p, 'url')
  assert(hidden.endsWith('/1600/glaze/lower/closed'))
  await press(p, 'answer', 2)
  assert(!(await picture(p)))
  assert.equal((await state(p)).answers, 'unsure')
  assert.deepEqual((await state(p)).rows.map((x) => x.flower), [224, 736])
  assert.equal(await value(p, 'url'), link + '#ja/follow/gap/second/125/workshop/1600/glaze/lower')
  await p.locator('#swap').click()
  assert.equal((await state(p)).answers, null)
  await p.locator('#play').click()
  await atMs(p, 1601)
  await press(p, 'answer', 0)
  assert.deepEqual((await state(p)).rows.map((x) => x.flower), [736, 224])
  await p.locator('#shuffle').click()
  assert.equal(await frame(p), 0)
  assert.equal((await state(p)).answers, null)
  await p.waitForFunction(() => location.hash.includes('/0/glaze/'))
  await go(p, hidden.slice(link.length))
  await ready(p, '/1600/glaze/lower/closed')
  assert((await state(p)).covered)
  assert(await picture(p))
  assert.equal((await state(p)).answers, null)
  await go(p, invalid)
  await ready(p, '#en/listen/short/first/0/workshop/0/glaze')
  assert.deepEqual((await state(p)).answers, {})
  await p.close()
  console.log(name, 'two marked rows, covered finish, reveal, swap, shuffle and safe links')
}

async function cancellation(name, page) {
  const p = await page('en/listen/gap', 'pending')
  await p.locator('#play').click()
  assert.equal((await state(p)).clock, 'pending')
  await p.keyboard.press('Escape')
  await p.evaluate(() => window.probe.resume())
  assert.equal(await p.evaluate(() => window.probe.voices.length), 0)
  assert.equal((await state(p)).clock, 'stopped')
  await p.locator('#play').click()
  await atMs(p, 550)
  await press(p, 'sound', 'short')
  assert.equal(await frame(p), 0)
  assert.equal(await p.evaluate(() => window.probe.ramps.length), 1)
  await atMs(p, 725)
  await p.evaluate(() => {
    const ctx = window.probe.context
    ctx.state = 'suspended'
    ctx.dispatchEvent(new Event('statechange'))
  })
  await p.waitForFunction(() => !document.body.hasAttribute('data-running'))
  assert.equal((await state(p)).audio, 'interrupted')
  assert.equal(await frame(p), 725)
  await p.evaluate(() => window.probe.resume())
  for (const action of ['blur', 'hide', 'language', 'hash', 'pagehide']) {
    await p.locator('#play').click()
    await atMs(p, 565)
    if (action === 'language') await p.locator('#lang').selectOption('es')
    else if (action === 'hash') {
      await go(p, '#fr/follow')
      await ready(p, '#fr/follow/short/first/0/workshop/0/glaze/upper')
    } else if (action === 'hide') {
      await p.evaluate(() => {
        Object.defineProperty(document, 'hidden', { configurable: true, value: true })
        document.dispatchEvent(new Event('visibilitychange'))
        delete document.hidden
      })
    } else await p.evaluate((type) => window.dispatchEvent(new Event(type)), action)
    assert.equal((await state(p)).clock, 'stopped', action)
    assert(await p.evaluate(() => Number.isFinite(window.probe.voices.at(-1).stopAt)))
  }
  await p.close()
  const blocked = await page('de', 'pending')
  await blocked.locator('#play').click()
  await blocked.waitForFunction(() => JSON.parse(window.render_game_to_text()).audio === 'visual')
  await blocked.evaluate(() => window.probe.resume())
  await blocked.waitForFunction(() => !document.body.hasAttribute('data-running'))
  assert.equal(await frame(blocked), 1600)
  assert.equal(await blocked.evaluate(() => window.probe.voices.length), 0)
  await blocked.close()
  console.log(name, 'late resume, timeout, replacement, interruption, blur and navigation')
}

async function touch(name, page) {
  const p = await page('ko/listen/gap', 'native', true)
  await p.locator('[data-edge="second"]').tap()
  assert.equal(await frame(p), 800)
  await p.locator('#offset').focus()
  await p.keyboard.press('ArrowLeft')
  assert.equal(await frame(p), 795)
  await p.keyboard.press('Home')
  assert.equal(await frame(p), 550)
  await p.keyboard.press('End')
  assert.equal(await frame(p), 1050)
  await p.locator('[data-at="125"]').tap()
  assert.equal(await frame(p), 925)
  await p.locator('#screen').focus()
  await p.keyboard.press('ArrowLeft')
  assert.equal(await frame(p), 920)
  await p.keyboard.press('ArrowRight')
  assert.equal(await frame(p), 925)
  assert.equal(await p.evaluate(() => window.probe.created), 0)
  const saved = await value(p, 'url')
  assert.equal(saved, link + '#ko/listen/gap/second/125/workshop/925/glaze')
  await p.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: null }))
  await p.locator('#copy').tap()
  await p.locator('#url').waitFor()
  assert.equal(await value(p, 'url'), saved)
  assert(await p.evaluate(() => {
    const x = document.getElementById('url')
    return x.selectionStart === 0 && x.selectionEnd === x.value.length
  }))
  const second = await page(saved.split('#')[1], 'missing', true)
  assert.equal(await value(second, 'url'), saved)
  assert.equal(await frame(second), 925)
  await second.locator('#screen').tap()
  await second.waitForFunction(() => JSON.parse(window.render_game_to_text()).clock === 'visual')
  await second.waitForFunction(() => Number(document.getElementById('scrub').value) > 50)
  assert(await second.locator('#soundStatus').isVisible())
  await second.keyboard.press('Escape')
  const hold = await frame(second)
  await second.waitForTimeout(80)
  assert.equal(await frame(second), hold)
  assert((await state(second)).choices.length === 0)
  await second.close()
  await p.bringToFront()
  await p.locator('#screen').tap()
  const native = await p.evaluate(() => window.probe.native)
  await p.waitForFunction(() => Number(document.getElementById('scrub').value) > 0)
  assert.equal((await state(p)).clock, native ? 'context' : 'visual')
  await p.waitForFunction(() => !document.body.hasAttribute('data-running'))
  assert.equal((await state(p)).audio, native ? 'buffer' : 'visual')
  assert.equal(await frame(p), 1600)
  assert.equal(await p.evaluate(() => window.probe.created), Number(native))
  await p.locator('[data-answer="1"]').tap()
  assert.equal((await state(p)).answers.gap, 'return')
  await p.locator('#play').focus()
  await p.keyboard.press('Space')
  await p.waitForFunction(() => document.body.hasAttribute('data-running'))
  await p.keyboard.press('Escape')
  assert.equal((await state(p)).clock, 'stopped')
  await p.locator('[data-mode="follow"]').tap()
  assert.equal((await state(p)).mode, 'follow')
  const scrub = await p.locator('#scrub').boundingBox()
  await p.touchscreen.tap(Math.round(scrub.x + scrub.width / 2), Math.round(scrub.y + scrub.height / 2))
  assert(Math.abs(await frame(p) - 800) <= 22, 'Touch on timeline')
  await p.close()
  console.log(name, 'touch, keyboard, clipboard fallback, visual playback and',
    native ? 'muted native audio graph' : 'no native AudioContext')
}

for (const name of new Set(names)) {
  assert(Object.hasOwn(engines, name), 'Unknown browser ' + name)
  const gpu = process.env.LAB_GPU === '1' ? ['--enable-gpu', '--use-angle=d3d11'] : []
  const browser = await engines[name].launch(name === 'firefox' ?
    { firefoxUserPrefs: { 'media.volume_scale': '0' } } : name === 'webkit' ? {} :
    { channel: name, args: ['--mute-audio', ...gpu] })
  const issues = []
  async function page(hash, audio = 'mock', touch = false) {
    const p = await browser.newPage({
      viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 880 },
      offline: file && name !== 'webkit',
      hasTouch: touch, reducedMotion: touch ? 'no-preference' : 'reduce',
    })
    p.setDefaultTimeout(16000)
    p.on('pageerror', (e) => issues.push(e.message))
    p.on('console', (c) => { if (c.type() === 'error') issues.push(c.text()) })
    p.on('request', (r) => {
      if (r.method() !== 'GET' || (!r.url().startsWith('data:') && r.url().split('#')[0] !== at.href))
        issues.push(r.url())
    })
    await p.route(/^https?:/i, (r) =>
      r.request().url().split('#')[0] === at.href ? r.continue() : r.abort())
    await p.addInitScript(prepare, audio)
    const res = await p.goto(at.href + '#' + hash, { waitUntil: 'load' })
    if (!file) assert(clean(await res.text()) === html, 'Unexpected response at ' + at.href)
    await p.locator('body[data-ready]').waitFor({ state: 'attached' })
    await p.evaluate(() => document.fonts.ready)
    assert.equal((await state(p)).clock, 'stopped')
    assert.equal(await p.evaluate(() => window.probe.created), 0)
    return p
  }
  try {
    if (!args.includes('--play')) {
      await contrast(name, page)
      await layouts(name, page)
    }
    if (!args.includes('--layouts')) {
      await sounds(name, page)
      await follow(name, page)
      await cancellation(name, page)
      await touch(name, page)
    }
    assert.deepEqual(issues.slice(0, 4), [])
  } finally {
    await browser.close()
  }
}
