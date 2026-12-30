/** Read each edition without JS, then keep the running film and the workbench intact. */
import { engine, openBrowser } from './engines.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const languages = Object.keys(
  JSON.parse(readFileSync(new URL('../web/reed/editions.json', import.meta.url))),
)
const catalog = Object.fromEntries(
  languages.map((k) => [
    k,
    JSON.parse(readFileSync(new URL('../web/reed/words/' + k + '.json', import.meta.url))),
  ]),
)
const base = new URL('reed/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const page = (lang) => new URL('film' + (lang === 'en' ? '' : '.' + lang) + '.html', base).href
const track = (lang) => new URL('reedlight' + (lang === 'en' ? '' : '.' + lang) + '.vtt', base).href
const browser = await openBrowser({ channel: 'chromium' })
const errors = []
async function spawn(settings = {}) {
  const p = await browser.newPage({
    viewport: { width: 1280, height: 805 },
    reducedMotion: 'reduce',
    ...settings,
  })
  p.setDefaultTimeout(14500)
  p.on('pageerror', (error) => errors.push(error.message))
  p.on('response', (r) => {
    if (r.status() >= 400 && !r.url().includes('favicon')) errors.push(r.url() + ' ' + r.status())
  })
  return p
}
async function markup(p, lang, dynamic = false) {
  const data = catalog[lang]
  const snapshot = await p.evaluate(() => {
    const d = document,
      one = (s) => d.querySelector(s),
      all = (s) => Array.from(d.querySelectorAll(s))
    return {
      locale: d.documentElement.lang,
      title: d.title,
      active: one('#languages a[aria-current]').lang,
      nav: all('#languages a').map((a) => [a.lang, a.href, a.textContent]),
      words: all('[data-word]').map((n) => [n.dataset.word, n.textContent]),
      attrs: all('[data-label]').map((n) => [n.dataset.label, n.getAttribute('aria-label')]),
      times: all('#description time').map((n) => n.textContent),
      visible: all('#description li p').map((n) => n.textContent.trim()),
      track: all('video track').map((t) => [t.srclang, t.label, t.src]),
      install: one('#install').href,
      camera: all('[data-camera]').map((a) => a.href),
      body: d.body.textContent,
      mode: one('#watch').hidden,
    }
  })
  assert.equal(snapshot.locale, lang)
  assert.equal(snapshot.active, lang)
  const camera = new URL(lang === 'en' ? './' : 'index.' + lang + '.html', base).href
  assert.deepEqual(snapshot.camera, [camera, camera])
  assert.equal(snapshot.title, 'Reedlight · ' + data.title + ' · Realism Lab')
  assert.deepEqual(
    snapshot.nav,
    languages.map((k) => [k, page(k), catalog[k].name]),
  )
  assert.deepEqual(snapshot.track, [[lang, data.name, track(lang)]])
  assert.deepEqual(snapshot.times, ['0:00', '0:03', '0:06', '0:11', '0:15', '0:17'])
  assert.deepEqual(
    snapshot.visible,
    Array.from({ length: 6 }, (_, i) => data['line' + (i + 1)]),
  )
  for (const [key, value] of [...snapshot.words, ...snapshot.attrs])
    assert.equal(value, data[key], lang + '/' + key)
  assert(!/\{\{|\[\[|\{n\}|undefined|\ufffd/.test(snapshot.body))
  const suffix = lang === 'en' ? 'realism-lab#install' : '/i18n/' + lang + '/README.md#install'
  assert(snapshot.install.endsWith(suffix))
  if (!dynamic) assert(snapshot.mode)
}
async function bare() {
  const p = await spawn({ javaScriptEnabled: false })
  for (const lang of languages) {
    await p.goto(page(lang))
    await markup(p, lang)
    await p.click('#description summary')
    assert(await p.locator('#description li p').last().isVisible())
    assert(await p.locator('video[controls]').isVisible())
    assert(await p.locator('#board').isVisible())
  }
  await p.close()
  console.log(
    engine,
    'All editions have navigation, a track, six descriptions and a comparison without JavaScript',
  )
}
const widths = [320, 360, 390, 406, 428, 600, 650, 651, 768, 800, 830, 1024, 1100, 1280, 1440]
async function geometry() {
  const p = await spawn()
  let checked = 0
  const issues = []
  for (const lang of languages) {
    await p.goto(page(lang) + '#cuts')
    await p.waitForSelector('.transport[data-frame="1242"]')
    await p.evaluate(() => document.fonts.ready)
    await p.click('#description summary')
    await p.click('#languages summary')
    for (const scale of [1, 1.5]) {
      await p.evaluate((r) => {
        document.documentElement.style.fontSize = r * 17 + 'px'
      }, scale)
      for (const width of widths) {
        await p.setViewportSize({ width, height: width < 700 ? 740 : 825 })
        const bad = await p.evaluate(() => {
          const fail = []
          const root = document.documentElement
          if (root.scrollWidth > innerWidth + 1) fail.push('page ' + root.scrollWidth)
          const box = (sel) => document.querySelector(sel).getBoundingClientRect()
          for (const n of document.querySelectorAll(
            'header, header > *, #languages>div,#languages a, #languages summary, button, .pill,.jog, .choices, figcaption, .study h2, .study figure, #description, #description li p, a.text, footer, .mark, #watch, .result',
          )) {
            const r = n.getBoundingClientRect()
            if (!r.width) continue
            if (
              r.x < -1 ||
              r.right > innerWidth + 1 ||
              (n.id !== 'languages' && n.scrollWidth > n.clientWidth + 3 && n.clientWidth > 0)
            )
              fail.push([
                n.id || n.className || n.tagName,
                Math.floor(r.x),
                Math.round(r.right),
                n.scrollWidth,
                n.clientWidth,
              ])
          }
          for (const sel of ['#watch', '.screen h1', '.credit .plate']) {
            const b = box(sel),
              a = box('.screen')
            if (
              b.top < a.top - 1 ||
              b.bottom > a.bottom + 1 ||
              b.left < a.left - 1 ||
              b.right > a.right + 1
            )
              fail.push('cropped ' + sel)
          }
          // A box can fit while one letter drops to a line of its own.
          for (const name of [
            '#languages summary [data-word]',
            'header .pill [data-word]',
            'header nav [data-word]',
          ]) {
            for (const node of document.querySelectorAll(name)) {
              const r = document.createRange()
              r.selectNodeContents(node)
              const lines = new Set(
                [...r.getClientRects()]
                  .filter((b) => b.width > 0.5)
                  .map((b) => Math.round((b.top + b.bottom) / 12)),
              )
              if (lines.size > 1) fail.push(['split', node.textContent, lines.size])
            }
          }
          const menu = box('#languages>div')
          if (menu.width < 1) fail.push('menu hidden')
          for (const sel of ['header > *', '.controls > *', '.shots button']) {
            const boxes = Array.from(document.querySelectorAll(sel), (el) =>
              el.getBoundingClientRect(),
            ).filter((r) => r.width)
            for (const [idx, a] of boxes.entries())
              if (
                boxes
                  .slice(idx + 1)
                  .some(
                    (b) =>
                      Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top) + 2 &&
                      Math.min(a.right, b.right) > Math.max(a.left, b.left) + 2,
                  )
              )
                fail.push('overlap ' + sel)
          }
          return fail
        })
        if (bad.length) issues.push([lang, width, scale, bad])
        checked++
      }
    }
  }
  await p.close()
  if (issues.length) throw Error(JSON.stringify([issues.length, issues.slice(0, 24)]))
  console.log(engine, checked, 'translated layouts with the language list and transcript open')
}

async function choose(p, lang) {
  await p.click('#languages summary')
  await p.click('#languages a[lang="' + lang + '"]')
  await p.waitForFunction((lang) => document.documentElement.lang === lang, lang)
  assert.equal(
    await p
      .locator('#languages summary')
      .evaluate((s) => document.activeElement === s && !s.parentElement.open),
    true,
  )
  await markup(p, lang, true)
}

async function live() {
  const p = await spawn({ viewport: { width: 1007, height: 723 } })
  await p.goto(page('en') + '?a=2#cuts')
  await p.waitForSelector('.transport[data-frame="1242"]')
  await p.click('[data-move="rise"]')
  await p.waitForSelector('.transport[data-frame="794"]')
  await p.click('#minus')
  await p.waitForSelector('.transport[data-frame="793"]')
  await p.click('[data-shot="flight"]')
  await p.waitForSelector('[data-shot="flight"][aria-pressed="true"]')
  await p.click('#description summary')
  await p.click('#languages summary')
  await p.keyboard.press('Escape')
  assert.equal(await p.locator('#languages').evaluate((n) => n.open), false)
  await p.locator('#reel').evaluate((v) => {
    v.muted = true
    window.originalVideo = v
    window.reloads = 0
    v.addEventListener('loadstart', () => window.reloads++)
  })
  await p.click('#watch')
  await p.waitForFunction(() => {
    const v = document.querySelector('#reel')
    return v.currentTime > 0.05 || v.error
  })
  if (await p.locator('#notice').isVisible()) {
    assert.notEqual(engine, 'chromium')
    console.log(engine, 'No native playback. Testing language changes with the descriptive transcript.')
    for (const l of languages) await choose(p, l)
    await p.close()
    return
  }
  await p.locator('video').evaluate((v) => {
    v.pause()
    v.currentTime = 10.5
    v.textTracks[0].mode = 'showing'
    window.loadCount = window.reloads
  })
  // The requested media time can differ from the paused position the browser
  // settles on. Record both, waiting for the intended fourth cue before changing.
  await p.waitForFunction(() => {
    const v = window.originalVideo,
      t = v.textTracks[0]
    return (
      v.paused &&
      !v.seeking &&
      v.readyState >= 2 &&
      t?.cues?.length === 10 &&
      t.activeCues?.length === 1 &&
      t.activeCues[0] === t.cues[3]
    )
  })
  const settled = await p.locator('video').evaluate((v) => {
    window.landed = v.currentTime
    window.seeks = 0
    v.addEventListener('seeking', () => window.seeks++)
    return v.currentTime
  })
  console.log(engine, 'requested 10.500 s, paused at', settled, 's')
  assert(settled >= 10.025 && settled < 11.515)
  for (const lang of [...languages.slice(1), 'en']) {
    const words = catalog[lang]
    await choose(p, lang)
    assert.equal(p.url(), page(lang) + '?a=2#cuts')
    await p.waitForFunction((l) => {
      const tracks = window.originalVideo.textTracks
      return (
        tracks.length === 1 &&
        tracks[0]?.language === l &&
        tracks[0]?.activeCues?.length === 1 &&
        tracks[0]?.cues?.length === 10
      )
    }, lang)
    const read = await p.evaluate(() => {
      const q = (k) => document.querySelector(k)
      const v = q('video'),
        t = v.textTracks[0]
      return {
        playback: [
          v === window.originalVideo,
          v.paused,
          v.muted,
          window.landed,
          v.currentTime,
          v.seeking,
          v.readyState,
          window.reloads,
          window.loadCount,
          window.seeks,
        ],
        unchanged:
          v === window.originalVideo &&
          v.paused &&
          v.muted &&
          v.currentTime === window.landed &&
          !v.seeking &&
          window.seeks === 0 &&
          window.reloads === window.loadCount,
        selected: [
          q('.transport').dataset.move,
          q('.transport').dataset.frame,
          q('#scrub').value,
          q('#description').open,
          q('[data-shot][aria-pressed=true]').dataset.shot,
        ],
        copy: [
          q('#moveNote').textContent,
          q('#glimpse').textContent,
          q('#markTime').textContent,
          q('#number').textContent,
          q('#cc').lastElementChild.textContent,
          q('#scrub').getAttribute('aria-valuetext'),
        ],
        sound: t.activeCues[0].text,
        captions: t.mode,
        values: Array.from(t.cues, (c) => c.text),
        descriptions: Array.from(document.querySelectorAll('.prints img'), (a) => a.alt),
      }
    })
    assert(read.unchanged, lang + ' seek or reload ' + JSON.stringify(read.playback))
    assert.deepEqual(read.selected, ['rise', '793', '23', true, 'flight'])
    assert.deepEqual(read.copy, [
      words.riseHint,
      words.flight,
      words.frame.replace('{n}', 821),
      words.frame.replace('{n}', '0793'),
      words.on,
      words.frame.replace('{n}', 793) + ' · ' + words.oneEarlier,
    ])
    assert.deepEqual(read.descriptions, [words.flightA, words.flightB])
    assert.equal(read.captions, 'showing')
    assert.equal(read.sound, read.values[3])
    if (lang !== 'en') {
      assert.deepEqual(
        read.values,
        words.sounds.map((s) => '[' + s + ']'),
      )
    }
  }
  await p.click('#cc')
  await p.waitForFunction(() => window.originalVideo.textTracks[0].mode === 'disabled')
  await choose(p, 'ko')
  assert.equal(await p.locator('#cc').getAttribute('aria-pressed'), 'false')
  await p.evaluate(() => window.originalVideo.play())
  await choose(p, 'ja')
  assert(
    await p.evaluate(
      () =>
        !window.originalVideo.paused &&
        window.originalVideo.currentTime >= window.landed &&
        window.reloads === window.loadCount,
    ),
  )
  await p.evaluate(() => window.originalVideo.pause())
  await p.click('#cc')
  await p.waitForFunction(
    () =>
      window.originalVideo.textTracks[0].cues?.length === 10 &&
      window.originalVideo.textTracks[0].mode === 'showing',
  )
  await p.evaluate(() => {
    for (const el of document.querySelectorAll('#languages a')) el.click()
    document.querySelector('#languages a[lang=ko]').click()
  })
  await p.waitForFunction(() => {
    const t = window.originalVideo.textTracks
    return (
      t.length === 1 && t[0].language === 'ko' && t[0].cues?.length === 10 && t[0].mode === 'showing'
    )
  })
  await markup(p, 'ko', true)
  await p.close()
  console.log(
    engine,
    'Live switches, the paused splash cue, keyboard return, caption on/off, water, camera, URL and no reload',
  )
}
try {
  const only = process.argv[2]
  if (!only || only === 'bare') await bare()
  if (!only || only === 'live') await live()
  if (!only || only === 'geometry') await geometry()
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
