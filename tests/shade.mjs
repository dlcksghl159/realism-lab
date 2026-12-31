/** The same Mulberry player on disk and on a server with byte range support.
 * Native movies are silent here. All network requests stay on the test origin.
 */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright'
import { parseHash, route, stills, fromPTS, requestedTime } from '../web/shade/desk/model.mjs'
import { photograph } from '../web/shade/score.mjs'

const args = process.argv.slice(2)
const file = args.includes('--file')
const short = args.includes('--short')
const langs = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'de', 'es', 'pt-BR', 'fr']
const engines = { chrome: chromium, chromium, firefox, webkit }
let base = process.env.LAB_URL || 'http://127.0.0.1:4196/'
const names = []
for (let i = 0; i < args.length; i++) {
  const arg = args[i]
  if (arg === '--base') {
    assert(args[i + 1] && !args[i + 1].startsWith('--'), 'Pass a root URL after --base')
    base = args[++i]
  } else if (arg === '--browser' || arg === '--browsers') {
    do {
      assert(args[i + 1] && !args[i + 1].startsWith('--'), 'Specify a browser')
      names.push(...args[++i].split(','))
    }
    while (arg === '--browsers' && args[i + 1] && !args[i + 1].startsWith('--'))
  } else assert(['--file', '--play', '--layouts', '--short'].includes(arg), arg)
}
if (!names.length) names.push(process.env.LAB_ENGINE || 'chromium')
assert(!args.includes('--layouts') || !args.includes('--play'), 'Select one subset or omit both flags')
const disk = new URL('../skills/realism-lab/scripts/shade.html', import.meta.url)
const site = new URL('../docs/shade/index.html', import.meta.url)
const at = file ? disk : new URL(base)
if (!file) {
  at.hash = ''
  if (!at.pathname.endsWith('/shade/index.html')) {
    if (!at.pathname.endsWith('/')) at.pathname += '/'
    if (!at.pathname.endsWith('/shade/')) at.pathname += 'shade/'
  }
}
const clean = (t) => t.replaceAll('\r\n', '\n')
const html = clean(await readFile(site, 'utf8'))
assert(html === clean(await readFile(disk, 'utf8')), 'Disk and site players differ')
assert(Buffer.byteLength(html) <= 1100000)
const link = 'https://dlcksghl159.github.io/realism-lab/shade/'
const targets = ['mp4', 'webm'].map((ext) =>
  new URL('../media/shade/mulberry.' + ext, file ? link : at).href)
for (const lang of langs) {
  for (const suffix of [
    'shots/0/live', 'shots/190/film', 'shots/306/wipe/54', 'shots/479/wipe/0',
    'paper/74/cylinder/pleat/auto/180/75/24/18/100/orbit',
    'paper/306/taper/chord/60/-14/80/24/18/100/move',
    'scrim/434/taper/scale/53/auto/0/90/0/100/68/65/51/open',
  ]) {
    const hash = '#' + lang + '/' + suffix
    assert.equal(route(parseHash(hash, langs)), hash)
  }
}
const unsafe = '#constructor/__proto__/1e2/film%00/-17'
assert.equal(route(parseHash(unsafe, langs)), '#en/shots/74/live')
const near = (a, b, eps = .000001) => assert(Math.abs(a - b) <= eps, a + ' expected near ' + b)
const score = await readFile(new URL('../studies/shade/studio/frames.tsv', import.meta.url), 'utf8')
const rows = score.trim().split('\n').slice(1)
assert.equal(rows.length, 480)
for (const [i, row] of rows.entries()) {
  const p = photograph(i)
  const [number, cut, center, fold, turn, bottom, , lamp, lens, fstop] = row.split('\t').map(Number)
  assert.equal(number, i)
  assert.equal(p.shot + 1, cut)
  near(requestedTime(i), center)
  assert.equal(fromPTS(Math.round(i / 24 * 1000) / 1000), i)
  for (const k of Object.entries({ fold, turn, bottom, lamp, lens, fstop })) near(p[k[0]], k[1])
}

const state = (p) => p.evaluate(() => JSON.parse(window.render_game_to_text()))
const go = async (p, hash) => {
  await p.evaluate((hash) => new Promise((resolve) => {
    if (location.hash === '#' + hash) return resolve()
    addEventListener('hashchange', () => resolve(), { once: true })
    location.hash = hash
  }), hash)
}
const press = (p, group, value) => p.locator('[data-' + group + '="' + value + '"]').click()
const click = (p, id) => p.locator('#' + id).click()
const key = async (p, id, which) => {
  await p.locator('#' + id).focus()
  await p.keyboard.press(which)
}
const waitFrames = (p) => p.evaluate(() => new Promise((resolve) =>
  requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))

function inspectLayout(langs) {
  const d = document.documentElement
  const get = (id) => document.getElementById(id)
  const label = (x) => x.id || x.dataset.t || x.className || x.outerHTML.slice(0, 38)
  const issues = []
  let n = 0
  get('notes').open = true
  function check(lang, space, zoom) {
    n++
    const error = (...why) => {
      if (issues.length < 16) issues.push([d.clientWidth, lang, space, zoom, ...why])
    }
    if (d.scrollWidth > d.clientWidth + 1) error('page', d.scrollWidth)
    if (d.lang !== lang || !document.title.startsWith(document.querySelector('h1').innerText.trim())) error('language')
    if (/\{\w+\}|\bundefined\b|\bNaN\b/.test(document.body.innerText)) error('template')
    const targets = []
    const pane = get('pane').getBoundingClientRect()
    if (Math.abs(pane.width - pane.height * 16 / 9) > 2) error('picture ratio')
    for (const x of document.querySelectorAll(
      'h1,h2,p:not(.sr),nav,button,a,select,input,summary,header,footer,section,dt,dd,.transport,.bench,.actions,.clock,.handRow,.pair,.letters',
    )) {
      const r = x.getBoundingClientRect()
      if (!r.width || !r.height) continue
      // The active navigation underline runs onto the header rule.
      if (r.left < -1 || r.right > d.clientWidth + 1 ||
        !x.matches('input,select') && (x.scrollWidth > x.clientWidth + 2 ||
          !x.matches('nav,nav button') && x.scrollHeight > x.clientHeight + 2)) {
        error('overflow', label(x), x.clientWidth, x.scrollWidth, x.clientHeight, x.scrollHeight)
      }
      if (!x.matches('button,a,input,select,summary')) continue
      if (!x.innerText.trim() && !x.getAttribute('aria-label') && !x.labels?.length)
        error('name', label(x))
      if (r.width < 43.9 || r.height < 43.9) error('small', label(x), r.width, r.height)
      for (const [item, a] of targets) {
        if (r.left < a.right - .8 && r.right > a.left + .8 &&
          r.top < a.bottom - .8 && r.bottom > a.top + .8) error('overlap', label(x), label(item))
      }
      targets.push([x, r])
    }
  }
  for (const zoom of [1, 2]) {
    d.style.fontSize = zoom * 100 + '%'
    for (const mode of ['shots', 'paper', 'scrim']) {
      document.querySelector('[data-space="' + mode + '"]').click()
      for (const lang of langs) {
        get('language').value = lang
        get('language').dispatchEvent(new Event('change'))
        scrollTo(0, 0)
        check(lang, mode, zoom)
      }
    }
  }
  return { issues, n }
}

async function layouts(name, page) {
  const p = await page('en/shots/306/wipe/54')
  const pairs = short ? [[320, 640], [390, 844], [667, 375], [1280, 800]] :
    [280, 320, 360, 375, 390, 418, 450, 490, 600, 700, 768, 938, 1024, 1043,
      1045, 1140, 1164, 1280, 1366, 1440, 1680].map(n => [n, n < 900 ? 844 : 768])
      .concat([[568, 320], [667, 375], [720, 360], [780, 360], [844, 390], [915, 412], [1280, 544]])
  const issues = []
  let n = 0
  for (const [width, height] of pairs) {
    await p.setViewportSize({ width, height })
    const result = await p.evaluate(inspectLayout, langs)
    n += result.n
    if (result.issues.length) issues.push(...result.issues.slice(0, 4))
  }
  await p.close()
  console.log(name, n, 'layouts', issues.length ? JSON.stringify(issues.slice(0, 22)) : 'ok')
  assert(!issues.length, name + ' layout')
}

function prepare(mode) {
  // Mute only the page under test. Keep native playback, seeks and callbacks.
  const native = HTMLMediaElement.prototype.play
  window.probe = { played: 0, copy: null, block: false }
  HTMLMediaElement.prototype.play = function (...args) {
    window.probe.played++
    this.muted = true
    this.volume = 0
    return native.apply(this, args)
  }
  Object.defineProperty(navigator, 'clipboard', { value: {
    async writeText(value) {
      if (window.probe.block) throw new Error('clipboard blocked')
      window.probe.copy = value
    },
  } })
  if (mode === 'drawing') {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === 'webgl2' ? null : get.call(this, type, ...args)
    }
  } else if (mode === 'unsupported') {
    HTMLMediaElement.prototype.canPlayType = () => ''
  } else if (mode === 'broken') {
    // Some WebKit media backends fetch outside Playwright's routing hooks.
    // Deliver corrupt local bytes to the actual decoder in that case.
    const def = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src')
    Object.defineProperty(HTMLMediaElement.prototype, 'src', { ...def, set(value) {
      def.set.call(this, 'data:video/' + value.split('.').at(-1) + ';base64,AA==')
    } })
  } else if (mode === 'webm') {
    const test = HTMLMediaElement.prototype.canPlayType
    HTMLMediaElement.prototype.canPlayType = function (mime) {
      return mime.includes('mp4') ? '' : test.call(this, mime)
    }
  } else if (mode === 'estimate') {
    HTMLVideoElement.prototype.requestVideoFrameCallback = undefined
  } else if (mode === 'late') {
    const receive = HTMLVideoElement.prototype.requestVideoFrameCallback
    if (receive) HTMLVideoElement.prototype.requestVideoFrameCallback = function (fn) {
      return receive.call(this, (now, meta) => fn(now, { mediaTime: meta.mediaTime + 1 / 24 }))
    }
  }
}

for (const name of new Set(names)) {
  assert(Object.hasOwn(engines, name), 'Unknown browser ' + name)
  const gpu = process.env.LAB_GPU === '1' ? ['--enable-gpu', '--use-angle=d3d11'] : []
  const browser = await engines[name].launch(name === 'firefox' ?
    { firefoxUserPrefs: { 'media.volume_scale': '0' } } : name === 'webkit' ? {} :
    { channel: name, args: ['--mute-audio', ...gpu] })
  const issues = []
  async function page(hash, mode = '', touch = false) {
    const p = await browser.newPage({
      viewport: touch ? { width: 390, height: 844 } : { width: 1280, height: 800 },
      offline: file && name !== 'webkit', hasTouch: touch,
      reducedMotion: touch ? 'no-preference' : 'reduce',
    })
    p.setDefaultTimeout(22000)
    p.on('pageerror', (e) => issues.push(e.message))
    p.on('console', (c) => { if (c.type() === 'error') issues.push(c.text().slice(0, 170)) })
    let allow = false
    p.allowFilm = () => { allow = true }
    const permitted = (url) => url.split('#')[0] === at.href ||
      (!file && allow && targets.includes(url.split('#')[0]))
    p.on('request', (r) => {
      if (!r.url().startsWith('data:') && !permitted(r.url())) issues.push(r.url().slice(0, 160))
    })
    await p.route(/^https?:/i, (r) => permitted(r.request().url()) ? r.continue() : r.abort())
    await p.addInitScript(prepare, mode)
    const res = await p.goto(at.href + '#' + hash, { waitUntil: 'load' })
    if (!file) assert(clean(await res.text()) === html, 'Unexpected response at ' + at.href)
    await p.locator('body[data-ready]').waitFor({ state: 'attached' })
    await p.evaluate(() => document.fonts.ready)
    const s = await state(p)
    assert.equal(s.running, false)
    assert.equal(s.movie.status, 'idle')
    assert.equal(await p.evaluate(() => window.probe.played), 0)
    assert.equal(await p.locator('#film').getAttribute('src'), null)
    return p
  }
  try {
    if (!args.includes('--play')) await layouts(name, page)
    if (!args.includes('--layouts')) {
      await pictures(name, page)
      await clock(name, page)
      await bench(name, page)
      await phone(name, page)
      await outage(name, page)
      if (!file) await film(name, page)
    }
    assert.deepEqual(issues.slice(0, 4), [])
  } finally {
    await browser.close()
  }
}

// Check composited pixels. Reading GL directly misses blank browser layers
// after a resize and misses an invisible still or video element.
async function sample(p, edges = false) {
  await waitFrames(p)
  const r = await p.locator('#pane').boundingBox()
  const clip = { x: Math.ceil(r.x), y: Math.ceil(r.y + .20 * r.height),
    width: Math.floor(r.width - 2), height: Math.floor(r.height * .68) }
  const png = await p.screenshot({ clip })
  return p.evaluate(async ([encoded, edges]) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + encoded
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 90
    canvas.height = 40
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0, 90, 40)
    const pixels = ctx.getImageData(0, 0, 90, 40).data
    const stats = []
    for (const x of edges ? [4, 58] : [0, 50]) {
      let warm = 0, lit = 0, min = 255, max = 0, sum = 0
      for (let j = 0; j < 40; j++) for (let i = x; i < x + (edges ? 28 : 40); i++) {
        const offset = (j * 90 + i) * 4
        const [r, g, b] = pixels.subarray(offset, offset + 3)
        if (r > 100 && r > g + 15 && g > b) warm++
        if (g >= 65) lit++
        min = Math.min(min, r)
        max = Math.max(max, r)
        sum += r + g + b
      }
      stats.push({ warm, lit, range: max - min, sum })
    }
    return stats
  }, [png.toString('base64'), edges])
}
async function twoSides(p, edges = false) {
  const sides = await sample(p, edges)
  for (const x of sides) assert(x.warm > 100 && x.range > 60, 'Blank comparison ' + JSON.stringify(sides))
  return sides
}

async function pictures(name, page) {
  const p = await page('ko/shots/306/wipe/54')
  const initial = await state(p)
  assert.equal(initial.movie.still, true)
  assert.equal(initial.frame, 306)
  const available = initial.movie.supported
  assert.equal(await p.locator('#load').isVisible(), available)
  assert.equal(await p.locator('#watchLink').isVisible(), !available)
  assert.deepEqual(await p.locator('#mp4,#webm').evaluateAll((links) => links.map((x) => x.href)), targets)
  await p.locator('#still').evaluate((x) => x.decode())
  await twoSides(p)
  await p.setViewportSize({ width: 912, height: 730 })
  const split = await twoSides(p, true)
  await key(p, 'split', 'ArrowRight')
  assert.equal((await state(p)).split, 55)
  const place = await p.locator('#split').boundingBox()
  await p.mouse.click(place.x + .29 * place.width, place.y + .5 * place.height)
  near((await state(p)).split, 29, 2)
  await key(p, 'split', 'Home')
  const live = await sample(p, true)
  assert.equal(await p.locator('#source').isVisible(), false)
  assert.equal(await p.locator('#match').isVisible(), true)
  await key(p, 'split', 'End')
  const still = await sample(p, true)
  assert.equal(await p.locator('#source').isVisible(), true)
  assert.equal(await p.locator('#match').isVisible(), false)
  // Verify the wipe on the screen, away from the divider and its shadow.
  assert.notDeepEqual(live, still)
  near(split[0].sum, still[0].sum, 250)
  near(split[1].sum, live[1].sum, 250)
  await p.locator('#split').fill('54')
  await key(p, 'time', 'Home')
  for (const [i, frame] of stills.entries()) {
    if (i) await click(p, 'next')
    const s = await state(p)
    assert.equal(s.frame, frame)
    assert.equal(s.shot.cut, i + 1)
    assert.equal(s.movie.still, true)
  }
  assert(await p.locator('#next').isDisabled())
  await click(p, 'back')
  assert.equal((await state(p)).frame, 306)
  await click(p, 'compare')
  assert.equal((await state(p)).source, 'live')
  if (await p.locator('#wide').isVisible()) {
    await click(p, 'wide')
    await waitFrames(p)
    if (await p.evaluate(() => !!document.fullscreenElement)) {
      await twoSides(p)
      await click(p, 'wide')
      await p.waitForFunction(() => !document.fullscreenElement)
    }
  }
  await p.emulateMedia({ forcedColors: 'active' })
  await key(p, 'time', 'ArrowRight')
  assert.equal((await state(p)).frame, 307)
  if (await p.evaluate(() => matchMedia('(forced-colors:active)').matches)) {
    assert.equal(await p.locator('.rail').isVisible(), false)
    assert.equal(await p.locator('#time').evaluate((x) => getComputedStyle(x).opacity), '1')
  }
  await p.close()
  console.log(name, 'still comparison, resize, divider and keyboard', initial.model)
}

async function clock(name, page) {
  const p = await page('ko')
  const opening = await state(p)
  assert.equal(opening.frame, 74)
  assert.equal(opening.opening, true)
  assert.equal(opening.picture.lamp, .8)
  const visible = await sample(p)
  assert(visible[1].warm > 80 && visible.every((side) => side.range > 60), JSON.stringify(visible))
  await p.keyboard.press('Space')
  await p.evaluate(() => window.advanceTime(12750))
  const hold = await state(p)
  assert.equal(hold.frame, 306)
  assert.equal(hold.shot.cut, 4)
  near(hold.picture.fold, 58)
  near(hold.picture.turn, 15.722145)
  near(hold.measures.bottom, -8.377394)
  await p.evaluate(() => window.advanceTime(250))
  const last = await state(p)
  assert.equal(last.frame, 312)
  near(last.picture.fold, 58)
  near(last.picture.turn, 15.934654)
  near(last.measures.bottom, hold.measures.bottom)
  await p.evaluate(() => window.advanceTime(1000 / 24))
  const drop = await state(p)
  assert.equal(drop.frame, 313)
  near(drop.picture.fold, 57.999993)
  near(drop.measures.bottom, -8.377421)
  assert((await p.locator('#fineFold').textContent()).includes('57.999993'))
  await p.keyboard.press('Escape')
  assert.equal((await state(p)).running, false)
  await key(p, 'touch', 'ArrowLeft')
  assert.equal((await state(p)).frame, 312)
  await key(p, 'play', 'ArrowRight')
  assert.equal((await state(p)).frame, 313)
  await click(p, 'play')
  await p.evaluate(() => window.advanceTime(20000))
  const end = await state(p)
  assert.equal(end.frame, 479)
  assert.equal(end.running, false)
  await click(p, 'touch')
  await p.evaluate(() => { window.advanceTime(500); dispatchEvent(new Event('blur')) })
  const stopped = await state(p)
  assert.equal(stopped.frame, 12)
  assert.equal(stopped.running, false)
  const starts = [0, 84, 168, 306, 364]
  for (const [i, frame] of starts.entries()) {
    await press(p, 'shot', i)
    assert.equal((await state(p)).frame, frame)
  }
  await p.locator('#language').selectOption('ja')
  await click(p, 'share')
  assert.equal(await p.evaluate(() => window.probe.copy), link + '#ja/shots/364/live')
  await p.evaluate(() => { window.probe.block = true })
  await click(p, 'share')
  assert.equal(await p.locator('#link').inputValue(), link + '#ja/shots/364/live')
  assert(await p.locator('#link').isVisible())
  assert(await p.locator('#link').evaluate((x) => x.selectionEnd - x.selectionStart === x.value.length))
  await p.locator('summary').click()
  await click(p, 'restart')
  assert.equal((await state(p)).frame, 0)
  assert.equal(await p.locator('#link').isVisible(), false)
  assert.equal(await p.evaluate(() => window.probe.played), 0)
  await p.close()
  console.log(name, '24 Hz clock, 306–312 hold and release, cuts, blur, share with clipboard fallback')
}

async function drag(p, dx, dy) {
  const hand = p.locator('#touch')
  await hand.scrollIntoViewIfNeeded()
  const { x, y, width, height } = await hand.boundingBox()
  await p.mouse.move(x + width / 2, y + height / 2)
  await p.mouse.down()
  await p.mouse.move(x + width * (.5 + dx), y + height * (.5 - dy), { steps: 4 })
  await p.mouse.up()
}

async function bench(name, page) {
  const hash = 'ko/paper/306/taper/chord/60/-14/80/24/18/100/move'
  const p = await page(hash)
  const first = await state(p)
  assert.equal(route(first), '#' + hash)
  near(first.measures.height, 140)
  near(first.measures.maxError, 0)
  near(first.measures.areaLoss, .045577)
  near(first.measures.girthLoss, .1160143)
  near(await p.locator('#pin b').evaluate((x) => parseFloat(x.style.top)), 100 * 7 / 48, .001)
  const chord = await sample(p)
  await press(p, 'method', 'pleat')
  near((await state(p)).measures.maxError, 1.378648)
  await press(p, 'method', 'scale')
  near((await state(p)).measures.maxError, 4.891721)
  assert.notDeepEqual(await sample(p), chord)
  await press(p, 'method', 'chord')
  await key(p, 'fold', 'Home')
  near((await state(p)).measures.height, 280)
  near(await p.locator('#pin b').evaluate((x) => parseFloat(x.style.top)), 100 * 41 / 48, .001)
  await drag(p, .1, .20)
  const moved = await state(p)
  near(moved.fold, 18, 1)
  near(moved.turn, 16, 1)
  assert.equal(moved.action, 'move')
  await key(p, 'touch', 'ArrowLeft')
  assert.equal((await state(p)).turn, moved.turn - 3)
  await key(p, 'touch', '=')
  assert.equal((await state(p)).zoom, 110)
  await click(p, 'minus')
  assert.equal((await state(p)).zoom, 100)
  await press(p, 'action', 'orbit')
  await drag(p, -.1, .1)
  const orbit = await state(p)
  near(orbit.yaw, 54, 1)
  near(orbit.pitch, 4, 1)
  assert.equal(orbit.fold, moved.fold)
  await press(p, 'seat', 'front')
  assert.equal((await state(p)).yaw, 0)
  await key(p, 'lamp', 'Home')
  assert.equal((await state(p)).picture.lamp, 0)
  await press(p, 'shape', 'cylinder')
  assert.equal((await state(p)).shape, 'cylinder')
  await click(p, 'reset')
  assert.equal((await state(p)).fold, null)
  await press(p, 'space', 'scrim')
  const side = await state(p)
  assert.equal(side.yaw, 90)
  assert.equal(side.picture.fold, 53)
  assert.equal(side.frame, 306)
  assert(await p.locator('#beam').isVisible())
  near(side.measures.gap, 93)
  near(side.measures.current, -3.325129)
  near(side.measures.full, -114.816923)
  assert.equal(side.measures.margin, false)
  await press(p, 'rig', 'steep')
  const tilt = await state(p)
  near(tilt.measures.full, 28.002627)
  assert.equal(tilt.measures.margin, true)
  await p.locator('#shift').fill('-10')
  near((await state(p)).measures.full, -12.105183)
  await press(p, 'rig', 'away')
  const distance = await state(p)
  near(distance.measures.full, 11.412507)
  await p.locator('#shift').fill('41')
  near((await state(p)).measures.full, -13.338362)
  await key(p, 'touch', 'ArrowRight')
  assert.equal((await state(p)).shift, 40)
  await click(p, 'cloth')
  assert.equal((await state(p)).picture.screen, null)
  assert.equal(await p.locator('#beam').isVisible(), false)
  await click(p, 'cloth')
  await click(p, 'backlight')
  assert.equal((await state(p)).picture.lamp, .8)
  await press(p, 'seat', 'raised')
  assert.equal(await p.locator('#beam').isVisible(), false)
  await click(p, 'touch')
  assert.equal(await p.locator('#beam').isVisible(), true)
  await p.locator('#bow').fill('40')
  near((await state(p)).measures.gap, 158)
  await click(p, 'share')
  const copy = await p.evaluate(() => window.probe.copy)
  assert.equal(link + route(await state(p)), copy)
  await go(p, 'fr')
  await go(p, copy.split('#')[1])
  assert.equal(link + route(await state(p)), copy)
  await p.close()
  console.log(name, 'drag, paper chords, height, girth, scrim clearance and link round-trip')
}

async function phone(name, page) {
  const p = await page('zh-Hant', '', true)
  for (const [i, target] of [[4, 364], [3, 306], [0, 0]]) {
    await p.locator('[data-shot="' + i + '"]').tap()
    assert.equal((await state(p)).frame, target)
  }
  const rail = await p.locator('#time').boundingBox()
  await p.touchscreen.tap(rail.x + rail.width * .5, rail.y + rail.height * .5)
  near((await state(p)).frame, 240, 4)
  await p.setViewportSize({ width: 844, height: 390 })
  await p.locator('[data-shot="3"]').tap()
  assert.equal((await state(p)).frame, 306)
  await p.locator('[data-space="paper"]').tap()
  await p.locator('#touch').tap()
  assert.equal((await state(p)).action, 'orbit')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.locator('[data-space="scrim"]').tap()
  await p.locator('[data-rig="away"]').tap()
  assert.equal((await state(p)).shift, 51)
  await p.locator('[data-method="scale"]').tap()
  assert.equal((await state(p)).method, 'scale')
  await p.close()
  console.log(name, 'portrait and landscape taps on shots, timeline, grip and rig')
}

async function outage(name, page) {
  const p = await page('en/shots/306/live')
  const hasLoss = await p.evaluate(() => {
    const gl = document.getElementById('glass').getContext('webgl2')
    window.loss = gl?.getExtension('WEBGL_lose_context')
    window.loss?.loseContext()
    return !!window.loss
  })
  if (hasLoss) {
    await p.waitForFunction(() => JSON.parse(window.render_game_to_text()).model === 'drawing')
    assert((await p.locator('#engine').innerText()).length > 5)
    await twoSides(p)
    await click(p, 'next')
    assert.equal((await state(p)).frame, 307)
    await p.evaluate(() => window.loss.restoreContext())
    await p.waitForFunction(() => JSON.parse(window.render_game_to_text()).model === 'webgl')
    await twoSides(p)
    assert.equal(await p.locator('#engine').textContent(), '')
    assert((await p.locator('#announce').innerText()).length > 5)
  }
  await p.close()
  const ink = await page('es/shots/306/wipe/54', 'drawing')
  assert.equal((await state(ink)).model, 'drawing')
  await twoSides(ink)
  await press(ink, 'space', 'paper')
  const a = await sample(ink)
  await key(ink, 'fold', 'Home')
  assert.notDeepEqual(await sample(ink), a)
  await press(ink, 'space', 'scrim')
  const b = await sample(ink)
  await press(ink, 'rig', 'away')
  assert.notDeepEqual(await sample(ink), b)
  await ink.close()
  console.log(name, 'software fallback', hasLoss ? 'with context loss and recovery' : 'without loss extension')
}

async function seekResult(p, frame, requireMatch = true) {
  await p.waitForFunction((frame) => {
    const { movie, source } = JSON.parse(window.render_game_to_text())
    return (movie.status === 'ready' && movie.frame === frame && !movie.playing) ||
      (movie.status === 'idle' && (source === 'live' || movie.still))
  }, frame)
  const current = await state(p)
  assert.equal(current.movie.status, 'ready', 'Movie did not settle on frame ' + frame)
  assert.equal(current.frame, frame)
  assert.equal(current.picture.frame, current.movie.sample)
  const mismatch = current.movie.sample !== frame
  assert.equal(await p.locator('#feedback').evaluate((x) => x.classList.contains('disagree')), mismatch)
  if (requireMatch) assert.equal(current.movie.sample, frame, JSON.stringify(current.movie))
  return current.movie
}

async function film(name, page) {
  const p = await page('ko/shots/306/live')
  if (!(await state(p)).movie.supported) {
    assert(await p.locator('#watchLink').isVisible())
    await click(p, 'compare')
    await twoSides(p)
    await p.close()
    console.log(name, 'no native film format, stills and direct links')
    return
  }
  await p.evaluate(() => document.getElementById('watch').click())
  assert.equal((await state(p)).movie.status, 'idle')
  assert.equal(await p.evaluate(() => window.probe.played), 0)
  await click(p, 'watch')
  p.allowFilm()
  await click(p, 'compare')
  const first = await seekResult(p, 306)
  assert.equal(await p.evaluate(() => window.probe.played), 0)
  await twoSides(p)
  await click(p, 'next')
  await seekResult(p, 307)
  await click(p, 'back')
  await seekResult(p, 306)
  await press(p, 'shot', 2)
  await seekResult(p, 168)
  await click(p, 'watch')
  await p.waitForFunction(() => {
    const s = JSON.parse(window.render_game_to_text())
    return s.movie.status === 'ready' && s.movie.playing && s.frame > 1
  })
  assert.equal(await p.evaluate(() => window.probe.played), 1)
  assert.equal(await p.locator('#film').evaluate((v) => v.muted && !v.paused), true)
  assert.equal(await p.locator('#mute').isVisible(), true)
  await p.evaluate(() => {
    const rail = document.getElementById('time')
    for (const frame of [202, 182, 304, 320, 313]) {
      rail.value = frame
      rail.dispatchEvent(new Event('input'))
    }
    rail.dispatchEvent(new Event('change'))
  })
  const resumed = await seekResult(p, 313)
  assert.equal(await p.locator('#film').evaluate((v) => v.paused), true)
  await click(p, 'play')
  await p.waitForFunction(() => JSON.parse(window.render_game_to_text()).frame > 314)
  await p.keyboard.press('Escape')
  const pause = await state(p)
  assert.equal(pause.running, false)
  await seekResult(p, pause.frame)
  await click(p, 'watch')
  assert.equal((await state(p)).source, 'live')
  await go(p, 'ko/shots/306/wipe/54')
  assert.equal((await state(p)).movie.still, true)
  assert.equal((await state(p)).movie.status, 'idle')
  await click(p, 'load')
  await seekResult(p, 306)
  assert.equal((await state(p)).movie.still, false)
  assert.equal(await p.evaluate(() => window.probe.played), 2)
  await press(p, 'space', 'scrim')
  assert.equal((await state(p)).movie.status, 'idle')
  await p.close()
  console.log(name, 'muted movie', first.format, first.evidence, 'rapid seek', resumed.evidence)

  const unsupported = await page('fr/shots/175/film', 'unsupported')
  assert.equal((await state(unsupported)).source, 'live')
  assert.equal(await unsupported.locator('#watchLink').getAttribute('href'), targets[0])
  await click(unsupported, 'compare')
  assert.equal((await state(unsupported)).frame, stills[2])
  await unsupported.close()

  const missing = await page('pt-BR/shots/306/live', name === 'webkit' ? 'broken' : '')
  await missing.route('**/media/shade/*', (r) =>
    r.fulfill({ status: 200, contentType: 'text/plain', body: 'Movie absent' }))
  missing.allowFilm()
  await click(missing, 'compare')
  await missing.waitForFunction(() => JSON.parse(window.render_game_to_text()).movie.still)
  await twoSides(missing)
  assert((await missing.locator('#feedback').innerText()).length > 8)
  assert.equal(await missing.evaluate(() => window.probe.played), 0)
  await missing.close()

  const alternate = await page('es/shots/306/live', 'webm')
  if ((await state(alternate)).movie.supported) {
    alternate.allowFilm()
    await click(alternate, 'compare')
    // The Windows WebKit build can advertise VP9/Opus yet remain at
    // HAVE_NOTHING. Verify the real timeout and its still in that case.
    await alternate.waitForFunction(() => {
      const { movie } = JSON.parse(window.render_game_to_text())
      return movie.status === 'ready' || movie.still
    })
    if (name === 'webkit' && (await state(alternate)).movie.still) {
      const video = alternate.locator('#film')
      assert.equal(await video.evaluate((v) => v.src), targets[1])
      assert.equal(await video.evaluate((v) => v.readyState), 0)
      assert((await alternate.locator('#feedback').innerText()).length > 8)
      assert.equal((await state(alternate)).frame, 306)
      console.log(name, 'WebM metadata unavailable, still fallback')
    } else {
      assert.equal((await seekResult(alternate, 306)).format, 'webm')
      console.log(name, 'WebM comparison')
    }
    await twoSides(alternate)
  }
  await alternate.close()

  if (name !== 'chrome' && name !== 'chromium') return
  for (const mode of ['late', 'estimate']) {
    const m = await page('de/shots/306/wipe/54', mode)
    m.allowFilm()
    await click(m, 'load')
    const result = await seekResult(m, 306, mode === 'estimate')
    const label = await m.locator('#feedback').innerText()
    assert(label.includes('306'))
    if (mode === 'late') {
      assert.equal(result.sample, 307)
      assert(label.includes('307'))
    } else assert.equal(result.evidence, 'estimate')
    await m.close()
  }
  console.log(name, 'timestamp discrepancy and no frame callback')
}
