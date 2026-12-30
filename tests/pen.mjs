/** Test the two clocks, ink, shared views and responsive controls. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'

const path = (name) => new URL('../' + name, import.meta.url)
const hosted = new URL('pen/', process.env.LAB_URL || 'http://127.0.0.1:4178/').href
const offline = path('skills/realism-lab/scripts/pen.html').href
const words = JSON.parse(await readFile(path('web/pen/words.json'), 'utf8'))
const browser = await openBrowser({ channel: 'chromium' })
const faults = []
const state = (p) => p.evaluate(() => JSON.parse(window.render_game_to_text()))
const close = (a, b) => assert(Math.abs(a - b) < 1e-8, [a, b].join(' vs '))
const same = (a, b) => a.forEach((v, i) => close(v, b[i]))
const sizes = [
  [320, 688],
  [390, 844],
  [690, 720],
  [691, 709],
  [768, 1024],
  [871, 684],
  [1280, 720],
  [1512, 960],
]
let layouts = 0
async function open(url) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  p.setDefaultTimeout(18000)
  p.on('pageerror', (e) => faults.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) faults.push(r.url())
  })
  await p.addInitScript(() => {
    window.mock = ''
    window.saved = ''
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        async writeText(t) {
          if (window.mock === 'deny') throw Error('no')
          if (window.mock === 'pending') await new Promise((resolve) => (window.resume = resolve))
          window.saved = t
        },
      },
    })
  })
  await p.goto(url)
  await p.waitForFunction(() => window.render_game_to_text)
  return p
}

async function replay(p) {
  const hit = (id) => p.locator('#' + id).click()
  const q = (id) => p.locator('#' + id)
  let s = await state(p)
  assert.equal(s.lang, 'ko')
  assert.deepEqual(s.edges, [56, 48])
  same(s.nib[0], s.target)
  close(s.cue[1], 0.18948114083816163)
  assert((await q('verdict').textContent()).includes('60.52'))
  assert((await q('detail0').textContent()).includes('12.16'))
  assert((await q('detail1').textContent()).includes('0.19'))
  await hit('b')
  s = await state(p)
  same(s.nib[1], s.target)
  await hit('back')
  close((await state(p)).time, 4 / 24)
  await hit('step')
  close((await state(p)).time, 5 / 24)
  await hit('a')
  await hit('flip-view')
  s = await state(p)
  same(s.nib[0], s.target)
  close(s.cue[1], 0.31051885916183836)
  await hit('lens')
  s = await state(p)
  same(s.nib[0], s.nib[1])
  assert.deepEqual(s.cue, [0.25, 0.25])
  await q('angle').press('End')
  await hit('lens')
  await q('time').press('End')
  await p.evaluate(() => window.advanceTime(0))
  const images = () =>
    p.evaluate(() => Array.from(document.querySelectorAll('canvas'), (el) => el.toDataURL()))
  const polished = await images()
  s = await state(p)
  assert.equal(s.time, 1)
  await hit('smooth')
  const raw = await state(p)
  assert.deepEqual(raw.edges, [24, 24])
  assert.deepEqual(raw.nib, s.nib)
  const coarse = await images()
  assert(polished.every((url, i) => url !== coarse[i]))
  await hit('reset-view')
  await hit('magnify')
  assert.equal(await q('inset').isVisible(), true)
  await hit('info')
  assert.equal(await q('explain').isVisible(), true)
  await hit('speed')
  await hit('b')
  await hit('share')
  s = await state(p)
  assert.equal(await p.evaluate(() => window.saved), s.link)
  assert(s.link.endsWith('/1/1/0/1/1'))
  await p.evaluate(() => (window.mock = 'deny'))
  await hit('share')
  assert.equal(await q('copy').inputValue(), s.link)
  assert(await q('copy').isVisible())
  await hit('a')
  assert(!(await q('copy').isVisible()))
  await p.evaluate(() => (window.mock = 'pending'))
  await hit('share')
  await hit('flip-view')
  await p.evaluate(() => window.resume())
  assert.equal((await q('share').textContent()).trim(), words.ko.share)
  await p.evaluate((link) => (location.hash = new URL(link).hash), s.link)
  await p.waitForFunction(() => document.getElementById('angle').value === '60')
  const after = await state(p)
  same(s.cue, after.cue)
  close(s.time, after.time)
  assert.equal(after.link, s.link)
  assert((await q('inset').isVisible()) && (await q('explain').isVisible()))
  await p.keyboard.press('Escape')
  assert(!(await q('explain').isVisible()))
  await q('time').press('Home')
  await hit('play')
  await p.waitForFunction(() => JSON.parse(render_game_to_text()).time === 1)
  assert.equal((await state(p)).playing, false)
  await hit('play')
  await p.waitForFunction(() => JSON.parse(render_game_to_text()).playing)
  await hit('play')
  assert.equal((await state(p)).playing, false)
  await p.evaluate(() => (location.hash = '#__proto__/61/-1/0'))
  await p.waitForFunction(() => document.documentElement.lang === 'en')
  const invalid = await state(p)
  assert.equal(invalid.yaw, 60)
  assert.equal(invalid.time, 0.25)
  assert(invalid.parallel)
}

async function layout(p) {
  for (const [tag, copy] of Object.entries(words)) {
    await p.locator('#lang').selectOption(tag)
    assert.equal((await state(p)).lang, tag)
    assert.equal(await p.locator('h1').textContent(), copy.title)
    await p.evaluate(() => {
      for (const id of ['inset', 'explain']) document.getElementById(id).hidden = false
    })
    for (const [w, h] of sizes) {
      await p.setViewportSize({ width: w, height: h })
      for (const percentage of [100, 150, 200]) {
        const bad = await p.evaluate(async (size) => {
          document.documentElement.style.fontSize = size + '%'
          await new Promise((r) => requestAnimationFrame(r))
          const issues = []
          const vw = document.documentElement.clientWidth
          for (const el of document.querySelectorAll(
            'header,article,.label,.deck,.tuning,.turn,.control,button,input,canvas,.details,section,nav,h1,h2,select,.switch,footer',
          )) {
            if (!el.getClientRects().length) continue
            const r = el.getBoundingClientRect()
            if (r.left < -0.5 || r.right > vw + 0.5 || el.scrollWidth > el.clientWidth + 2) {
              if (el.matches('select,input[type=range]')) {
                if (r.left >= -0.5 && r.right <= vw + 0.5) continue
              }
              issues.push([
                el.id || el.className || el.tagName,
                Math.ceil(r.right - vw),
                el.scrollWidth - el.clientWidth,
              ])
            }
          }
          if (document.documentElement.scrollWidth > vw)
            issues.push(['page', document.documentElement.scrollWidth - vw])
          return issues
        }, percentage)
        if (bad.length) faults.push([tag, w, percentage, bad])
        layouts++
      }
    }
    await p.evaluate(() => (document.documentElement.style.fontSize = ''))
  }
}

try {
  assert(
    (await readFile(path('docs/pen/index.html'))).equals(
      await readFile(path('skills/realism-lab/scripts/pen.html')),
    ),
  )
  for (const url of [hosted, offline]) {
    const p = await open(url + '#ko')
    if (!process.env.PEN_LAYOUT_ONLY) await replay(p)
    if (url === hosted) await layout(p)
    await p.close()
  }
  console.log(engine, { layouts, errors: faults.length })
  if (faults.length) {
    console.log(JSON.stringify(faults.slice(0, 5)), JSON.stringify(faults.slice(-3)))
    throw Error('Pen turns verification failed')
  }
} finally {
  await browser.close()
}
