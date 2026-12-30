/** Signal Quay keeps the measured material intact across localized controls. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
import { raster } from '../studies/bidi-hud/png.mjs'

const file = (path) => new URL('../' + path, import.meta.url)
const base = new URL('quay/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const load = async (path) => (await readFile(file(path), 'utf8')).replaceAll('\r\n', '\n')
const tags = Object.keys(JSON.parse(await load('web/reed/editions.json')))
const words = {}
for (const tag of tags) words[tag] = JSON.parse(await load('web/quay/words/' + tag + '.json'))
const files = { route: 'index.html', pair: 'compare.html', time: 'clock.html' }
const browser = await openBrowser({ args: ['--disable-gpu'] })
const issues = []
const pageUrl = (screen) => new URL(screen === 'route' ? './' : files[screen], base).href
const saved = (screen) => file('docs/quay/' + files[screen]).href
const original = (screen) => file('studies/bidi-hud/' + files[screen]).href
const state = (p) => p.evaluate(() => JSON.parse(window.render_game_to_text()))
const choose = (p, id, value) => p.locator('#' + id).selectOption(value)
const click = (p, id) => p.locator('#' + id).click()

async function open(url, size = [1366, 880], source = false) {
  const [width, height] = size
  const p = await browser.newPage({
    locale: 'en-US', viewport: { width, height }, deviceScaleFactor: 1, reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(10000)
  p.on('pageerror', (e) => issues.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' && !m.text().includes('favicon')) issues.push(m.text().slice(-160))
  })
  p.on('request', (request) => {
    if (!source && !request.isNavigationRequest() && !request.url().startsWith('data:'))
      issues.push('A self-contained page requested ' + request.url().slice(-100))
  })
  await p.route(/^https?:/, (route) => {
    if (route.request().url().startsWith(base.href)) return route.continue()
    issues.push('Off-site request')
    return route.abort()
  })
  await p.goto(url)
  if (!source) await p.waitForFunction(() => document.body.dataset.page === 'quay')
  assert.equal(await p.evaluate(() => document.characterSet), 'UTF-8')
  await p.evaluate(() => document.fonts.ready)
  return p
}

// Compare with a fresh render of the local study on this same host. Use the
// study's two tests. Calls and clocks get exact RGB at integer origins. For
// the scene, compare the SVG plus label text, style and fractional geometry.
async function tile(screen, url, source) {
  const p = await open(url, [1000, 920], source)
  try {
    const { clip, sea, plates } = await p.evaluate((key) => {
      const panel = document.createElement('div')
      const copy = (selector, x, y) => {
        const node = document.querySelector(selector)
        if (!node) throw Error(selector)
        const part = node.cloneNode(true)
        Object.assign(part.style, {
          position: 'absolute', left: x + 'px', top: y + 'px', transform: 'none',
          outline: 'none', borderRadius: '0',
        })
        panel.append(part)
      }
      const w = key === 'route' ? 960 : key === 'pair' ? 640 : 320
      const h = key === 'route' ? 468 : key === 'pair' ? 288 : 320
      panel.style.cssText = 'position:absolute;left:0;top:0;background:#102c36;width:' + w + 'px;height:' + h + 'px'
      if (key === 'route') {
        copy('#stage', 0, 0)
        copy('#signal .call', 0, 420)
        copy('#markRow .call', 320, 420)
        copy('#numRow .call', 640, 420)
      } else {
        const cells = document.querySelectorAll(key === 'pair' ? '#rows .call' : '.timer')
        if (cells.length !== (key === 'pair' ? 12 : 5)) throw Error('Missing fixture')
        cells.forEach((node, i) => {
          node.id = 'tile-' + i
          copy('#tile-' + i, key === 'pair' ? i % 2 * 320 : 0,
            key === 'pair' ? Math.floor(i / 2) * 48 : i * 64)
        })
      }
      document.body.replaceChildren(panel)
      window.scrollTo(0, 0)
      const y = key === 'route' ? 420 : 0
      const clip = { x: 0, y, width: w, height: h - y }
      const sea = panel.querySelector('#sea')?.innerHTML
      const plates = Array.from(panel.querySelectorAll('.dock, .dock span'), (node) => {
        const rect = node.getBoundingClientRect(), s = getComputedStyle(node)
        return [
          node.dataset.dock, node.className, node.textContent, s.direction,
          rect.x, rect.y, rect.width, rect.height, s.fontFamily, s.fontSize,
          s.fontWeight, s.color, s.backgroundColor, s.visibility,
        ]
      })
      return { clip, sea, plates }
    }, screen)
    await p.evaluate(async () => {
      await document.fonts.ready
      await new Promise((resolve) => requestAnimationFrame(resolve))
    })
    const rgb = raster(await p.screenshot({ clip }), clip.width, clip.height)
    return { rgb, sea, plates }
  } finally {
    await p.close()
  }
}
async function pixels() {
  for (const key of Object.keys(files)) {
    const ref = await tile(key, original(key), true)
    for (const url of [saved(key) + '#en', pageUrl(key) + '#ko']) {
      const view = await tile(key, url, false)
      if (key === 'route') {
        assert.ok(ref.sea && ref.sea === view.sea, 'Changed the world drawing')
        assert.equal(view.plates.length, 8)
        assert.deepEqual(view.plates, ref.plates)
      }
      const index = view.rgb.findIndex((byte, j) => byte !== ref.rgb[j])
      assert.equal(index, -1, key + ' changed RGB at byte ' + index)
    }
  }
}

async function checkRoute() {
  const p = await open(pageUrl('route') + '#ko', [390, 844])
  try {
    const mark = p.locator('[data-dock=M]')
    const number = p.locator('[data-dock=N]')
    const start = await state(p)
    assert.equal(start.step, 2)
    assert.equal(start.method, 'raw')
    assert.equal(start.order, 'MM')
    assert.equal(start.language, 'ko')
    await mark.click()
    assert.equal((await state(p)).match, false)
    assert.equal(await p.locator('#reply').getAttribute('data-correct'), 'false')
    assert.equal(await p.locator('#result span').textContent(), words.ko.missN)
    await click(p, 'toggle')
    const fixed = await state(p)
    assert.equal(fixed.order, 'MN')
    assert.equal(fixed.call, start.call)
    await number.press('Enter')
    assert.equal((await state(p)).match, true)
    assert.equal(await p.locator('#reply').getAttribute('data-correct'), 'true')
    await click(p, 'map')
    await choose(p, 'language', 'ja')
    const translated = await state(p)
    assert.equal(translated.step, 2)
    assert.equal(translated.picked, 'N')
    assert.equal(translated.method, 'sign')
    assert.equal(await p.locator('#result span').textContent(), words.ja.matched)
    assert.equal(new URL(p.url()).hash, '#ja/2/map/sign')
    assert.equal(await p.locator('#home').getAttribute('href'), '../index.ja.html')
    await p.reload()
    await p.waitForFunction(() => document.body.dataset.page === 'quay')
    const reopened = await state(p)
    assert.equal(reopened.call, start.call)
    assert.equal(reopened.view, 'map')
    assert.equal(reopened.method, 'sign')
    assert.equal(reopened.picked, null)
    await click(p, 'view')
    const closeWidth = (await number.boundingBox()).width
    await click(p, 'size')
    assert.ok((await number.boundingBox()).width < closeWidth)
    await click(p, 'size')
    await p.locator('#tick').press('Home')
    assert.equal((await state(p)).step, 1)
    await p.locator('#tick').press('ArrowRight')
    assert.equal((await state(p)).step, 2)
    await p.locator('#tick').press('End')
    assert.equal(await p.locator('#next').getAttribute('aria-label'), words.ja.restart)
    await click(p, 'next')
    for (let step = 1; step <= 12; step++) {
      const want = step <= 3 || step >= 10 ? 'N' : 'M'
      const seen = await state(p)
      assert.equal(seen.step, step)
      assert.equal(seen.order, 'MN')
      assert.equal(seen.picked, null)
      const target = want === 'M' ? mark : number
      await target.click()
      assert.equal((await state(p)).match, true)
      await click(p, 'next')
    }
    await click(p, 'next')
    await click(p, 'to-pair')
    await p.waitForURL(/compare\.html#ja/)
    assert.equal((await state(p)).case, 24)
    await click(p, 'cycle')
    assert.equal((await state(p)).case, 30)
    await p.locator('[data-fixture="18"]').click()
    assert.equal((await state(p)).orders[0], 'MN')
    await click(p, 'cycle')
    assert.equal((await state(p)).orders[0], 'MM')
    await click(p, 'to-time')
    await p.waitForURL(/clock\.html#ja/)
    await p.locator('#seconds button[value="61"]').press('Space')
    assert.equal((await state(p)).seconds, 61)
    await choose(p, 'lang', 'he')
    await choose(p, 'digits', '2')
    await choose(p, 'language', 'zh-Hant')
    assert.equal(new URL(p.url()).hash, '#zh-Hant/61/2/he')
    await p.reload()
    await p.waitForFunction(() => document.body.dataset.page === 'quay')
    assert.equal((await state(p)).fields[1], 'correct')
    assert.equal(await p.locator('#lang').inputValue(), 'he')
    await click(p, 'to-route')
    await p.waitForURL(/index\.html#zh-Hant/)
    assert.equal((await state(p)).language, 'zh-Hant')
  } finally {
    await p.close()
  }
}

// A closer view may crop water on a small display. Test both centers against
// the actual hit map, including the uncropped view and the moving camera.
async function targets() {
  const p = await open(pageUrl('route') + '#de/1/map/sign', [320, 700])
  try {
    const visits = await p.evaluate(() => {
      const by = (id) => document.getElementById(id)
      const read = () => JSON.parse(window.render_game_to_text())
      let count = 0
      for (const view of ['map', 'view']) {
        by(view).click()
        for (const wide of [false, true]) {
          if (read().wide !== wide) by('size').click()
          for (let step = 1; step <= 12; step++) {
            by('tick').value = step
            by('tick').dispatchEvent(new Event('input'))
            const state = read()
            if (state.step !== step || state.wide !== wide || state.view !== view)
              throw Error('Stopped moving the camera')
            by('room').scrollIntoView({ block: 'center' })
            const bounds = by('room').getBoundingClientRect()
            for (const dock of document.querySelectorAll('.dock')) {
              const box = dock.getBoundingClientRect()
              if (box.left < bounds.left || box.top < bounds.top ||
                  box.right > bounds.right || box.bottom > bounds.bottom)
                throw Error('Cropped a plate at step ' + step)
              const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
              if (hit?.closest('button') !== dock) throw Error('Missed a dock at step ' + step)
              hit.click()
              if (read().picked !== dock.dataset.dock) throw Error('Hit another dock')
              count++
            }
          }
        }
      }
      return count
    })
    assert.equal(visits, 96)
    await p.setViewportSize({ width: 1400, height: 820 })
    await p.locator('#size').waitFor({ state: 'hidden' })
    assert.equal(await p.locator('#room').evaluate((n) => n.clientWidth), 840)
    assert.equal((await state(p)).step, 12)
  } finally {
    await p.close()
  }
}

// Exercise the UI and compare its summary with the independent offline
// score, ignoring the pixel flag. Browser geometry alone cannot prove a tie.
async function compare() {
  const expected = (await load('studies/bidi-hud/pairs.tsv')).trimEnd()
    .split('\n').slice(1).map((s) => s.split('\t'))
    .filter(([name, , group]) => name === engine && group === 'base')
    .map((r) => r.slice(8).map((s) => s.replace('*', '')))
  assert.equal(expected.length, 54)
  const p = await open(pageUrl('pair') + '#fr/2')
  try {
    assert.equal((await state(p)).case, 2)
    assert.equal(await p.locator('#direction').textContent(), words.fr.readingL.replace('{lang}', words.fr.english))
    const actual = await p.evaluate(() => {
      const rows = []
      let shifted = 0
      const select = Array.from(document.querySelectorAll('.fields select'))
      for (let i = 0; i < 54; i++) {
        let n = i
        for (const item of [...select].reverse()) {
          item.selectedIndex = n % item.options.length
          n = Math.floor(n / item.options.length)
        }
        select[0].dispatchEvent(new Event('change'))
        const calls = Array.from(document.querySelectorAll('#rows .call'))
        const request = calls.slice(0, 2).map((e) => e.textContent)
        if (request[0] === request[1]) throw Error('Identical source messages')
        if (calls.some((node, j) => node.textContent !== request[j % 2]))
          throw Error('A comparison changed a logical field')
        for (const notice of document.querySelectorAll('#rows .sequence')) {
          if (notice.closest('.data').dataset.method !== 'raw') throw Error('Unexpected outer field shift')
          shifted++
        }
        rows.push(Array.from(document.querySelectorAll('.finding'), (el) => el.dataset.report))
      }
      return { rows, shifted }
    })
    assert.deepEqual(actual.rows, expected)
    assert.equal(actual.shifted, 30)
    assert.equal(await p.locator('#direction').textContent(), words.fr.readingR.replace('{lang}', words.fr.hebrew))
  } finally {
    await p.close()
  }
}

async function clocks() {
  const p = await open(pageUrl('time') + '#es/61/1/he', [340, 820])
  try {
    const cases = await p.evaluate(() => {
      const values = []
      const lang = document.querySelector('#lang'), digits = document.querySelector('#digits')
      for (const shell of ['en', 'ar', 'he'])
        for (const alphabet of [0, 1, 2]) {
          lang.value = shell
          lang.dispatchEvent(new Event('change'))
          digits.value = alphabet
          digits.dispatchEvent(new Event('change'))
          for (const b of document.querySelectorAll('#seconds button')) {
            b.click()
            const ref = Array.from(document.querySelectorAll('.timer'), (n) =>
              [n.lang, n.querySelector('.minute').textContent, n.querySelector('.second').textContent])
            const info = JSON.parse(window.render_game_to_text())
            values.push({ shell, alphabet, time: Number(b.value), ref, info })
          }
        }
      return values
    })
    assert.equal(cases.length, 36)
    for (const { shell, alphabet, time, ref, info } of cases) {
      const reversed = time % 60 * 60 + Math.floor(time / 60)
      const swap = alphabet === 1
      const code = swap ? (time === 61 ? 'hidden' : 'swapped') : 'correct'
      const digits = (value) => String(value).padStart(2, '0').replace(/\d/g, (d) =>
        String.fromCodePoint([0x30, 0x660, 0x6f0][alphabet] + Number(d)))
      for (const face of ref) assert.deepEqual(face, [shell, digits(Math.floor(time / 60)), digits(time % 60)])
      assert.deepEqual(info.fields, ['correct', code, 'correct', 'correct', code])
      const shown = swap ? reversed : time
      assert.deepEqual(info.readings, [time, shown, time, time, shown].map(String))
    }
  } finally {
    await p.close()
  }
}

// Change the UI language in place. The test material must keep its own
// source text, explicit direction, geometry and reported order.
async function layouts() {
  for (const screen of Object.keys(files)) {
    const p = await open(pageUrl(screen))
    try {
      assert.equal((await state(p)).language, 'en')
      for (const width of [320, 390, 541, 881, 1221, 1366]) {
        await p.setViewportSize({ width, height: width > 700 ? 820 : 640 })
        const observed = await p.evaluate((tags) => {
          const $ = (s) => document.querySelector(s)
          const all = (s) => Array.from(document.querySelectorAll(s))
          const box = (node) => node.getBoundingClientRect()
          const calls = () => all('.call,.timer,.dock').map((n) =>
            [n.textContent, n.dir, n.classList.contains('dock') ? 'target' : n.lang].join('/'))
          const original = JSON.stringify(calls())
          const observations = []
          for (const tag of tags) {
            const menu = $('#language')
            menu.value = tag
            menu.dispatchEvent(new Event('change'))
            const issues = []
            const error = (problem) => issues.push(tag + ' ' + problem)
            if (document.documentElement.scrollWidth > innerWidth) error('page overflow')
            if (original !== JSON.stringify(calls())) error('changed field')
            for (const card of all('.call,.timer')) {
              const { width, height } = box(card)
              if (width !== 320 || height !== (card.matches('.timer') ? 64 : 48)) error('card size')
              const range = document.createRange()
              range.selectNodeContents(card)
              if (range.toString() !== card.textContent) error('logical order')
            }
            for (const el of all('nav a, #home, h1, h2, p, .finding, .field, .output, .timer, .call, .action, button')) {
              const b = box(el)
              if (!b.width) continue
              if (b.left < -.05 || b.right > innerWidth + .05 || el.scrollWidth > el.clientWidth + 1)
                error(el.id || el.className || el.localName)
            }
            for (const button of all('.dock')) {
              const room = box($('#room')), b = box(button)
              if (b.left < room.left - .1 || b.right > room.right + .1 || b.top < room.top || b.bottom > room.bottom + .1)
                error('clipped dock')
            }
            for (const sel of all('.field select')) {
              const style = getComputedStyle(sel)
              const room = sel.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
              const sample = document.createElement('span')
              sample.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;width:max-content'
              for (const prop of ['fontSize', 'fontFamily', 'fontWeight']) sample.style[prop] = style[prop]
              document.body.append(sample)
              for (const opt of sel.options) {
                sample.textContent = opt.textContent
                if (box(sample).width > room + 1) error('narrow ' + sel.id + '/' + opt.value)
              }
              sample.remove()
            }
            if (document.body.innerText.includes('undefined'))
              error('missing translation')
            observations.push({
              issues, tag: document.documentElement.lang, hash: location.hash, home: $('#home').getAttribute('href'),
              research: $('#paper').href, title: $('#title').textContent, note: $('.note').textContent,
              nav: all('nav a').map((a) => a.hash.split('/')[0]),
              control: menu.getAttribute('aria-label'), options: menu.options.length,
            })
          }
          return observations
        }, tags)
        for (const [i, item] of observed.entries()) {
          const tag = tags[i]
          assert.deepEqual(item.issues, [], [screen, width, ...item.issues].join(' '))
          assert.equal(item.tag, tag)
          assert.equal(item.hash, '#' + tag)
          assert.equal(item.home, '../index' + (tag === 'en' ? '' : '.' + tag) + '.html')
          assert.match(item.research, /github\.com\/dlcksghl159\/realism-lab\/(tree|blob)\/main\/studies\/bidi-hud\//)
          assert.equal(item.control, words[tag].language)
          assert.equal(item.options, tags.length)
          assert.deepEqual(item.nav, Array(3).fill('#' + tag))
          assert.equal(item.note, words[tag].note)
          assert.equal(item.title, screen === 'route' ? 'Signal Quay' :
            words[tag][screen === 'pair' ? 'headingPairs' : 'headingTime'])
        }
      }
    } finally {
      await p.close()
    }
  }
}

try {
  await pixels()
  await checkRoute()
  await targets()
  await compare()
  await clocks()
  await layouts()
  assert.deepEqual(issues, [])
  console.log(engine, 'Signal Quay verified, 3 views, 9 editions, 54 call pairs and 36 clocks')
} finally {
  await browser.close()
}
