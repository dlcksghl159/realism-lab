/** Run the public exhibits from LAB_URL. Exercise the available renderer on each engine. */
import assert from 'node:assert/strict'
import { openBrowser, engine } from './engines.mjs'

const home = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const tags = ['en', 'ko', 'ja', 'zh-Hant', 'zh-Hans', 'fr', 'de', 'pt-BR', 'es']
const browser = await openBrowser({
  channel: 'chromium',
  args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'],
})
const faults = []
let ponds = 0
try {
  const p = await browser.newPage({ reducedMotion: 'reduce' })
  p.on('console', (m) => {
    if (m.type() === 'error' && /<path>|Error:/.test(m.text())) faults.push([p.url(), m.text()])
  })
  p.on('pageerror', (e) => faults.push([p.url(), e.message]))
  p.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) faults.push([r.status(), r.url()])
  })
  const id = (s) => p.locator('#' + s)
  const click = (s) => id(s).click()
  const value = (s) => id(s).inputValue()
  const text = (s) => id(s).textContent()
  const pressed = (s) => id(s).getAttribute('aria-pressed')
  const picker = p.locator('select#language, select#locale')
  async function language(tag) {
    assert.equal(await picker.inputValue(), tag)
    assert.equal(await p.locator('html').getAttribute('lang'), tag)
    assert.equal(new URL(p.url()).searchParams.get('lang'), tag)
  }
  async function layout(narrow = false) {
    if (narrow) await p.setViewportSize({ width: 320, height: 760 })
    const bad = await p.evaluate(async (large) => {
      const root = document.documentElement
      if (large) root.style.fontSize = '200%'
      root.getBoundingClientRect()
      await document.fonts.ready
      const out = []
      const tag = root.lang
      const region = { ko: 'KR', ja: 'JP', 'zh-Hans': 'SC', 'zh-Hant': 'TC' }[tag]
      if (region && document.querySelector('style[data-study]')) {
        const face = 'Reed Study ' + region
        const h = document.querySelector('h1')
        if (!getComputedStyle(h || document.body).fontFamily.includes(face))
          out.push('Missing family ' + face)
        const loaded = [...document.fonts].some((f) => f.family.includes(face) && f.status === 'loaded')
        if (!loaded) out.push('Never loaded ' + face)
      }
      if (root.scrollWidth > root.clientWidth + 1) out.push('page')
      if (/\{\w+\}|undefined|\[object Object\]|\bNaN\b/.test(document.body.innerText)) out.push('text')
      for (const el of document.querySelectorAll('button, select, label, summary, input, h1, h2')) {
        const box = el.getBoundingClientRect()
        if (!box.width) continue
        if (
          box.left < -1 ||
          box.right > root.clientWidth + 1 ||
          (el.clientWidth && el.scrollWidth > el.clientWidth + 1)
        )
          out.push([el.id || el.tagName, box.left, box.right, el.scrollWidth - el.clientWidth])
      }
      return out
    }, narrow)
    assert.deepEqual(bad, [], [p.url(), p.viewportSize().width, JSON.stringify(bad)].join(' '))
  }

  const exhibits = {
    async landfall(swap) {
      assert.equal(await value('scene'), 'source')
      const frame = () => id('art').evaluate((canvas) => canvas.toDataURL())
      const first = await frame()
      await click('b')
      assert((await frame()) === first)
      await id('art').press('ArrowRight')
      await id('camera').selectOption('2')
      await id('fraction').selectOption('0.5')
      await swap()
      assert.equal(await value('camera'), '2')
      assert.equal(await value('fraction'), '0.5')
      assert.equal(await value('progress'), '1')
      assert.equal(await pressed('b'), 'true')
      await id('progress').press('End')
      await click('back')
      assert.equal(await value('progress'), '23')
    },
    async swatches(swap) {
      await click('S51')
      await click('H08')
      await click('save')
      await id('H08').press('ArrowRight')
      assert(await id('H37').isChecked())
      if (await id('view').isVisible()) await click('view')
      else await id('neutral').focus()
      await p.keyboard.press('ArrowRight')
      await swap()
      assert(await id('H37').isChecked())
      assert(await id('night').isChecked())
      await click('restore')
      assert(await id('H08').isChecked())
      assert(await id('S51').isChecked())
    },
    async rowing(swap) {
      const read = () => p.evaluate(() => JSON.parse(window.render_game_to_text()))
      await id('example').selectOption('between')
      await click('start')
      await click('next')
      assert.equal((await read()).step, 1)
      await swap()
      assert.equal(await value('example'), 'between')
      assert.equal((await read()).step, 1)
      await click('back')
      assert.equal((await read()).step, 0)
    },
    async caret(swap) {
      const decimal = async (x) =>
        new Intl.NumberFormat(await picker.inputValue(), {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(x)
      const radio = (group, i) => p.locator('#' + group + ' input').nth(i)
      await radio('views', 1).check()
      await radio('steps', 3).check()
      await radio('rules', 2).check()
      assert.equal(await text('value'), await decimal(11.15))
      await swap()
      assert.equal(await text('value'), await decimal(11.15))
      assert(await radio('steps', 3).isChecked())
      await radio('rules', 3).check()
      assert.equal(await text('value'), await decimal(0))
      await radio('views', 2).check()
    },
    async almanac(swap) {
      const state = () => p.evaluate(() => [point.x, point.y, point.d, angle, selected, pin])
      await click('ruler')
      await id('survey').selectOption('H')
      await id('aim').press('Shift+ArrowDown')
      await id('aim').press('Enter')
      await click('cw')
      const prior = await state()
      assert.equal(prior[3], 135)
      assert(prior[5])
      await swap()
      assert.equal(await value('survey'), 'H')
      assert.deepEqual(await state(), prior)
      await click('next')
      assert.equal((await state())[4], 1)
    },
    async treads(swap) {
      assert.equal(await value('lesson'), 'narrow')
      await click('zoomA')
      await click('prev')
      assert.equal(await value('time'), '69')
      await swap()
      assert.equal(await value('lesson'), 'narrow')
      assert.equal(await pressed('zoomA'), 'true')
      assert.equal(await value('time'), '69')
      await id('lesson').selectOption('slots')
      await id('time').press('End')
      await click('cut')
      assert.equal(await p.locator('#a .value').last().textContent(), '30')
      assert.equal(await p.locator('#b .value').last().textContent(), '40')
    },
    async glaze(swap) {
      await id('section').selectOption('inlay')
      await id('method').selectOption('borrowed')
      await id('angle').press('End')
      await id('radius').selectOption('r500')
      await id('changes').selectOption('distance')
      await swap()
      assert.equal(await value('section'), 'inlay')
      assert.equal(await value('method'), 'borrowed')
      assert.equal(await value('radius'), 'r500')
      assert.equal(await value('changes'), 'distance')
      assert.equal(await value('angle'), '31.5')
      assert.equal(await id('fallback').isVisible(), false)
      await click('reset')
      assert.equal(await value('angle'), '-3.5')
    },
    async tray(swap) {
      await click('cut')
      await id('time').press('End')
      await id('flat').check()
      await swap()
      assert.equal(await pressed('cut'), 'true')
      assert.equal(await value('time'), '210')
      assert(await id('flat').isChecked())
      await click('rear')
      await click('start')
      assert.equal(await value('time'), '0')
    },
    async shuttle(swap) {
      await click('grid-split')
      await click('speed-4')
      await click('tile-twill')
      await click('next')
      await id('diff').check()
      const drawing = () => id('loom').evaluate((c) => c.toDataURL())
      const before = await drawing()
      await swap()
      assert.equal(await value('time'), '6')
      assert(await id('diff').isChecked())
      assert.equal(await pressed('tile-twill'), 'true')
      assert.equal(await pressed('grid-split'), 'true')
      assert.equal(await pressed('speed-4'), 'true')
      assert((await drawing()) === before)
      await id('loom').press('ArrowLeft')
      assert.equal(await value('time'), '5')
    },
    async portraits(swap) {
      await click('next')
      await id('method').selectOption('pins')
      await id('dent').check()
      await click('curve')
      const before = await value('frame')
      await swap()
      assert.equal(await value('frame'), before)
      assert.equal(await value('method'), 'pins')
      assert.equal(await pressed('curve'), 'true')
      assert(await id('dent').isChecked())
      await click('prev')
      assert.equal(Number(await value('frame')), Number(before) - 1)
    },
    async postman(swap) {
      await p.keyboard.press('ArrowLeft')
      await p.waitForFunction(() => document.getElementById('steps').textContent === '1')
      await swap()
      assert.equal(await text('steps'), '1')
      await click('undo')
      assert.equal(await text('steps'), '0')
      await click('study')
      await click('next')
      assert(Number(await value('time')) > 0)
    },
    async 'line-audio'(swap) {
      // Stay on the silent visual timeline, including during the language change.
      assert.equal(await pressed('sound'), 'false')
      await click('compare')
      await p.locator('#edit summary').click()
      await id('first').press('End')
      await id('play').press('Enter')
      await swap()
      assert.equal(await pressed('sound'), 'false')
      assert.equal(await value('take'), 'custom')
      assert.equal(await value('first'), '1400')
      assert.equal(await value('method'), 'strict')
      assert.equal(await p.locator('#play.playing').count(), 1)
      await p.keyboard.press('Escape')
      assert.equal(await p.locator('#play.playing').count(), 0)
    },
    async 'arcade-keys'(swap) {
      await click('calibrate')
      await id('letter').fill('g')
      await id('letter').press('Enter')
      await click('play')
      await p.keyboard.press('d')
      await p.keyboard.press('g')
      await swap()
      await click('localeReturn')
      await p.keyboard.press('g')
      const s = await p.evaluate(() => JSON.parse(window.render_game_to_text()))
      assert.deepEqual([s.layer, s.activeKey, s.boat, s.shots, s.lit], ['cabinet', 'G', 4, 2, [4]])
    },
    async pivots(swap) {
      await id('field').press('ArrowRight')
      await click('profile-tilt')
      await swap()
      assert.equal(new URL(p.url()).hash, '#cab')
      assert.equal(await value('frame'), '5')
      assert.equal(await pressed('profile-tilt'), 'true')
      await layout(true)
      await click('yard')
      await id('field').press('d')
      assert.equal(await pressed('side-D'), 'true')
      assert.equal(new URL(p.url()).hash, '')
    },
    async crowns(swap) {
      await id('rail').press('ArrowRight')
      assert.match(await text('data-a'), /40[.,]26 px/)
      assert.match(await text('data-b'), /41[.,]16 px/)
      await click('turn')
      await id('speed').selectOption('3')
      await id('stand').selectOption('802')
      await id('left').selectOption('both')
      await id('track').check()
      await id('mask').check()
      await swap()
      assert.equal(await value('rail'), '800')
      assert.equal(await value('left'), 'both')
      assert.equal(await id('mask').isChecked(), true)
      assert.equal(await p.locator('.marker:visible').count(), 2)
      assert.equal(await p.locator('#right option').count(), 3)
    },
    async fireflies(swap) {
      if (await id('controls').isHidden()) {
        const image = p.locator('#still img')
        const alt = await image.getAttribute('alt')
        await swap()
        assert.notEqual(await image.getAttribute('alt'), alt)
        assert(
          (await image.isVisible()) &&
            (await image.evaluate((el) => el.complete && el.naturalWidth > 0)),
        )
        return
      }
      ponds++
      const score = (n) =>
        p.waitForFunction((v) => document.getElementById('errors').textContent === v, String(n))
      await score(829)
      await p.locator('input[value=late]').check()
      await id('angle').press('End')
      await id('post').press('Home')
      await id('lower').check()
      await score(670)
      await click('compare')
      await score(0)
      await swap()
      assert.equal(await value('angle'), '210')
      assert.equal(await value('post'), '-1.6')
      assert(await id('lower').isChecked())
      await click('compare')
      await score(670)
      await click('restore')
      await score(829)
    },
  }
  for (const [name, run] of Object.entries(exhibits)) {
    for (const [i, tag] of tags.entries()) {
      // Keep the next direct URL distinct. Changing only #cab preserves the last journey.
      const next = tags[(i + 2) % tags.length]
      const hash = { pivots: '#cab', treads: '#narrow', landfall: '#source' }[name] || ''
      await p.setViewportSize({ width: [1152, 390, 768][i % 3], height: 812 })
      await p.goto(new URL(name + '/?lang=' + tag + hash, home).href)
      await language(tag)
      await layout()
      const title = await p.title()
      await run(async () => {
        await picker.selectOption(next)
        await language(next)
        assert.notEqual(await p.title(), title)
      })
      await layout(true)
      assert.deepEqual(faults, [])
    }
    console.log(engine, name, tags.length, 'languages, live changes and 320px at 200%')
  }
  console.log(engine, 'WebGL 2 pond views', ponds, 'still views', tags.length - ponds)
} finally {
  await browser.close()
}
