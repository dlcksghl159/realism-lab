/** Watch one film, keep the first note private and then compare all five. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
const root = new URL('quiet/', process.env.LAB_URL || 'http://127.0.0.1:4196/').href
const words = JSON.parse(await readFile(new URL('../web/quiet/words.json', import.meta.url)))
const b = await openBrowser({ channel: 'chromium' })
const errors = [],
  sizes = [
    [280, 740],
    [320, 650],
    [390, 844],
    [590, 680],
    [768, 1024],
    [891, 700],
    [1090, 720],
    [1440, 881],
    [1920, 1080],
  ]
const requests = []
const page = async () => {
  const p = await b.newPage({ viewport: { width: 1250, height: 824 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(15000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('request', (req) => requests.push([req.method(), req.url()]))
  return p
}
async function visit(p, frag) {
  await p.goto(root + '#' + frag, { waitUntil: 'domcontentloaded' })
  await p.waitForSelector('body[data-ready]')
}
const ready = async (p) =>
  p.waitForFunction(() => {
    const v = document.querySelector('video')
    return v.readyState >= 2 && !v.seeking
  })
const notes = '느낌 ⟨private⟩ <em>keep me local</em>'
const text = (p, k) => p.locator('#' + k).textContent()
const valid = async (p) =>
  p.evaluate(() => {
    const $ = (id) => document.getElementById(id)
    return {
      lang: document.documentElement.lang,
      src: $('movie').getAttribute('src'),
      t: $('movie').currentTime,
      hash: location.hash,
      main: $('active').textContent,
      note: $('note').textContent,
      original: $('response').value,
      lens: $('viewer').dataset.lens,
      freeze: !$('exact').hidden,
      selected: [...$('takes').children]
        .filter((e) => e.getAttribute('aria-pressed') === 'true')
        .map((e) => e.textContent),
      cover: !$('curtain').hidden,
      paused: $('movie').paused,
      alias: $('same').getAttribute('href'),
      description: $('action').textContent,
      repeat: $('play').title,
      seek: $('seek').value,
      words: $('response').placeholder,
    }
  })
async function review() {
  const p = await page()
  await visit(p, 'ko.A')
  await ready(p)
  let r = await valid(p)
  assert.equal(r.lang, 'ko')
  assert.equal(r.cover, true)
  assert.equal(r.description, words.ko.A)
  assert.equal(r.words, words.ko.placeholder)
  assert.equal(await p.locator('#takes button,#sequence img').count(), 0)
  assert.equal(await p.locator('#after').isVisible(), false)
  assert.equal(await p.locator('#proof').isVisible(), false)
  assert.equal(await p.locator('#desc').evaluate((el) => el.open), false)
  assert.equal(await p.locator('#movie').evaluate((el) => el.duration), 7)
  await p.locator('#response').fill(notes)
  assert.ok(
    requests
      .filter(([, url]) => url.includes('/media/quiet/'))
      .every(([, url]) => /\/(open\.webp|quiet-A-bench\.mp4)$/.test(url)),
  )
  await p.locator('#curtain').click()
  await p.waitForFunction(() => document.querySelector('video').currentTime > 0.1)
  await p.locator('#play').click()
  assert.equal((await valid(p)).paused, true)
  await p.locator('#seek').focus()
  await p.keyboard.press('Home')
  await p.keyboard.press('ArrowRight')
  await ready(p)
  assert.ok(Math.abs((await valid(p)).t - 0.01) < 0.01)
  await p.locator('#language').selectOption('de')
  assert.equal((await valid(p)).original, notes)
  await p.locator('#commit').focus()
  await p.keyboard.press('Enter')
  await p.waitForSelector('#keyC')
  r = await valid(p)
  assert.deepEqual(r.selected, ['A'])
  assert.equal(r.note, notes)
  assert.equal(await p.locator('#note em').count(), 0)
  assert.equal(r.alias, '#de.A')
  await p.locator('#language').selectOption('en')
  await p.locator('#stampC').click()
  await p.waitForFunction(() => document.getElementById('exact').naturalWidth === 960)
  r = await valid(p)
  assert.equal(r.main, 'Take C')
  assert.equal(r.description, words.en.C)
  assert.equal(r.seek, '4250')
  assert.equal(r.alias, '#en.C')
  assert.equal(r.freeze, true)
  assert.equal(r.note, notes)
  assert.equal(r.hash, '#en.A')
  await p.locator('#lenses button').nth(1).click()
  await p.waitForFunction(() => document.getElementById('exact').naturalWidth === 128)
  assert.equal(Math.round((await p.locator('#exact').boundingBox()).width), 128)
  await p.locator('#lenses button').nth(2).click()
  assert.equal(Math.round((await p.locator('#exact').boundingBox()).width), 512)
  await p.locator('#keyB').click()
  await p.locator('#keyD').click()
  await ready(p)
  r = await valid(p)
  assert.deepEqual(r.selected, ['D'])
  assert.equal(r.freeze, true)
  assert.equal(r.lens, 'zoom')
  assert.equal(r.seek, '4250')
  assert.ok(r.src.endsWith('D-side.mp4'))
  await p.locator('#freeze').click()
  await p.locator('#play').click()
  // The ended property can precede WebKit's pause and ended events.
  await p.waitForFunction(() => document.querySelector('video').ended)
  await p.waitForFunction((text) => document.getElementById('play').title === text, words.en.again, {
    timeout: 1200,
  })
  r = await valid(p)
  assert.equal(r.repeat, words.en.again)
  assert.equal(r.freeze, false)
  await p.locator('#keyE').click()
  await ready(p)
  assert.ok((await valid(p)).t < 0.01)
  await p.locator('#reason').fill('other-local-mark')
  await p.locator('#answer summary').click()
  await p.locator('#back').click()
  await ready(p)
  r = await valid(p)
  assert.equal(r.main, 'Take A')
  assert.equal(r.lens, 'bench')
  assert.equal(r.note, notes)
  assert.equal(r.freeze, false)
  await p.locator('#clear').click()
  r = await valid(p)
  assert.equal(r.original + r.note + (await p.locator('#reason').inputValue()), '')
  assert.ok(r.cover)
  assert.equal(await p.locator('#proof').isVisible(), false)
  assert.equal(r.hash, '#en')
  assert.ok(
    requests.every(([method, url]) => method === 'GET' && !/other-local-mark|keep(.*)local/.test(url)),
  )
  assert.equal(await p.evaluate(() => localStorage.length + sessionStorage.length), 0)
  await p.close()
}
async function missing() {
  const p = await page()
  // WebKit's native movie loader can bypass request routing. Send every
  // video to a real missing file. Leave the transport and stills untouched.
  await p.route(root, async (route) => {
    const response = await route.fetch()
    const body = await response.text()
    const unavailable = body.replace("base + 'quiet-'", "base + 'unavailable-quiet-'")
    assert.notEqual(unavailable, body)
    await route.fulfill({ response, body: unavailable })
  })
  await visit(p, 'constructor.M')
  await p.waitForSelector('#error:not([hidden])')
  assert.equal((await valid(p)).lang, 'en')
  assert.ok(await p.locator('#play').isDisabled())
  await p.locator('#desc summary').click()
  assert.ok((await text(p, 'action')).length > 12)
  await p.locator('#commit').click()
  await p.locator('#stampD').click()
  await p.waitForFunction(() => document.getElementById('exact').naturalWidth === 960)
  assert.equal((await valid(p)).freeze, true)
  assert.equal(await p.locator('#error').isVisible(), false)
  await p.close()
}
async function layout() {
  const p = await page()
  await visit(p, 'en.E')
  let n = 0
  for (const reviewing of [false, true]) {
    if (reviewing) {
      await p.locator('#commit').click()
      await p.locator('#lenses button').nth(1).click()
      await p.locator('#answer summary').click()
    }
    for (const lang of Object.keys(words)) {
      await p.locator('#language').selectOption(lang)
      await p.evaluate(() => document.fonts.ready)
      assert.equal((await valid(p)).lang, lang)
      for (const [width, height] of sizes) {
        await p.setViewportSize({ width, height })
        const bad = await p.evaluate(async () => {
          await document.fonts.ready
          const errors = [],
            w = document.documentElement.clientWidth
          if (document.documentElement.scrollWidth > w + 2)
            errors.push(['doc', document.documentElement.scrollWidth, w])
          for (const el of document.querySelectorAll('summary,textarea,button,a,h2,h3,.paper,select')) {
            const box = el.getBoundingClientRect()
            if (!box.width || !box.height) continue
            if (
              box.left < -1 ||
              box.right > w + 2 ||
              (el.scrollWidth > el.clientWidth + 3 && el.clientWidth > 0)
            )
              errors.push([
                el.id || el.textContent.slice(0, 24),
                box.left,
                box.right,
                el.scrollWidth,
                el.clientWidth,
              ])
          }
          return errors
        })
        assert.deepEqual(bad, [], [engine, lang, width, reviewing, JSON.stringify(bad)].join(' '))
        n++
      }
    }
  }
  console.log(engine, n, 'layouts')
  await p.close()
}
try {
  if (!process.argv.includes('--layout')) {
    await review()
    await missing()
    console.log(engine, 'behavior and still fallback passed')
  }
  if (!process.argv.includes('--review')) await layout()
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
