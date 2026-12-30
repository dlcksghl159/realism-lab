/** Change language during a step and during the same replay. The labels keep their slot and pose. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'

const root = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const url = new URL('postman/', root)
const tags = Object.keys(
  JSON.parse(await readFile(new URL('../web/reed/editions.json', import.meta.url), 'utf8')),
)
const browser = await openBrowser({ channel: 'chromium' })
const faults = []
let count = 0
try {
  const p = await browser.newPage({
    viewport: { width: 1240, height: 885 },
    reducedMotion: 'no-preference',
  })
  p.on('pageerror', (e) => faults.push(e.message))
  p.on('response', (r) => {
    if (!r.ok() && r.status() !== 304) faults.push(r.status())
  })
  const id = (s) => p.locator('#' + s)
  const change = (tag) => id('language').selectOption(tag)
  const click = (s) => id(s).click()
  const text = (s) => id(s).textContent()
  async function state(...ticks) {
    return p.evaluate((ticks) => {
      for (const ms of ticks) window.advanceTime(ms)
      return JSON.parse(window.render_game_to_text())
    }, ticks)
  }
  const art = () => id('board').evaluate((canvas) => canvas.toDataURL())
  await p.goto(url + '?lang=ko')
  const dictionary = JSON.parse(await text('postman-copy'))
  assert.deepEqual(Object.keys(dictionary), tags)
  assert.equal(await p.title(), dictionary.ko.title)
  for (const w of Object.values(dictionary)) {
    assert.deepEqual(Object.keys(w), Object.keys(dictionary.en))
    const placeholders = (s) => (s.match(/\{\w+\}/g) || []).sort()
    for (const [k, v] of Object.entries(w)) {
      assert(v && !/[<>\ufffd]/.test(v))
      assert.deepEqual(placeholders(v), placeholders(dictionary.en[k]))
    }
  }
  await state(0)
  await p.keyboard.press('ArrowRight')
  const moving = await state(120, 120)
  assert.equal(moving.actor.pose, 3)
  const ref = await art()
  for (const tag of tags) {
    const w = dictionary[tag]
    await change(tag)
    assert.equal(await p.title(), w.title)
    assert.equal((await state()).status, w.advance.replace('{tile}', moving.to))
    assert.deepEqual(await state(), { ...moving, status: await text('status') })
    assert.equal((await art()) === ref, true, tag)
  }
  const done = await state(120, 120)
  assert.equal(done.thread, 13)
  assert.equal(done.steps, 1)
  assert.deepEqual(done.poses, [1, 2, 3, 4])
  for (const tag of tags) {
    await change(tag)
    assert.equal(
      await text('status'),
      dictionary[tag].arrived.replace('{tile}', done.tile).replace('{refund}', '1'),
    )
    assert.deepEqual(await state(), { ...done, status: await text('status') })
  }
  await click('study')
  await id('clock').selectOption('courier')
  await id('time').focus()
  await p.keyboard.press('Home')
  await click('next')
  const replay = await state()
  // At 60 Hz the replay is exact in thirds of a millisecond.
  assert.equal(replay.land * 3 - replay.pay * 3, 600)
  for (const tag of tags) {
    await change(tag)
    assert.deepEqual(await state(), replay)
    assert.equal(await text('remark'), dictionary[tag].courierNote)
    assert.equal(
      await id('clock').evaluate((n) => n.nextElementSibling.textContent),
      dictionary[tag].courier,
    )
  }
  for (const width of [320, 375, 410, 578, 769, 963, 1230]) {
    await p.setViewportSize({ width, height: 790 })
    for (const panel of ['route', 'study']) {
      await click(panel)
      for (const tag of tags) {
        await change(tag)
        const issues = await p.evaluate(async () => {
          const out = []
          const root = document.documentElement
          for (const percent of [100, 200]) {
            root.style.fontSize = percent + '%'
            root.getBoundingClientRect()
            await document.fonts.ready
            if (root.scrollWidth > root.clientWidth + 1)
              out.push([percent, 'body', root.scrollWidth - root.clientWidth])
            for (const n of document.querySelectorAll(
              'button,h1,h2,header,.stat,.line,figure,#language,.current-choice,output,label,aside',
            )) {
              if (!n.getClientRects().length) continue
              const r = n.getBoundingClientRect()
              if (r.left < -1 || r.right > root.clientWidth + 1 || n.scrollWidth > n.clientWidth + 1)
                out.push([
                  percent,
                  n.id || n.className || n.tagName,
                  n.scrollWidth - n.clientWidth,
                  r.left,
                  r.right,
                ])
            }
          }
          root.style.removeProperty('font-size')
          return out
        })
        if (issues.length) faults.push([width, panel, tag, issues])
        count += 2
      }
    }
  }
  await click('route')
  assert.equal((await state()).thread, done.thread)
  await click('undo')
  assert.equal((await state()).steps, 0)
  assert.equal((await state()).thread, 15)
  assert.equal(faults.length, 0, JSON.stringify(faults.slice(0, 9)))
  console.log(engine, count, 'layouts, 9 mid-step, 9 arrival and 9 mid-replay language changes passed.')
} finally {
  await browser.close()
}
