/** Compare the floor, switches and caption controls to actual archived routes. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import { engine, openBrowser } from './engines.mjs'
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const url = new URL('echo.html', base)
const browser = await openBrowser()
const errors = []
const current = async (name) =>
  JSON.parse(
    gunzipSync(await readFile(new URL('../studies/echo/' + name + '.json.gz', import.meta.url))),
  )
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 920 }, reducedMotion: 'reduce' })
  const q = (id) => page.locator('#' + id)
  const label = (id) => q(id).innerText()
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (s) => {
          window.copied = s
        },
      },
    })
    // Exercise the real button graph without touching an output device.
    window.audioAvailable =
      typeof OfflineAudioContext === 'function' && typeof StereoPannerNode === 'function'
    if (window.audioAvailable)
      window.AudioContext = class {
        constructor() {
          const ctx = new OfflineAudioContext(2, 16000, 48000)
          ctx.resume = async () => {}
          const create = ctx.createStereoPanner.bind(ctx)
          ctx.createStereoPanner = () => {
            const node = create()
            window.panNode = node
            return node
          }
          return ctx
        }
      }
  })
  const open = async (u) => {
    await page.goto(u)
    await page.waitForSelector('body[data-ready=yes]')
    await page.evaluate(() => document.fonts.ready)
  }
  await open(url.href)
  const sound = await page.evaluate(() => window.audioAvailable)
  const sizes = [
    [1756, 950],
    [1440, 912],
    [1251, 750],
    [1080, 755],
    [1031, 805],
    [941, 840],
    [901, 893],
    [900, 890],
    [832, 512],
    [736, 890],
    [735, 709],
    [621, 915],
    [601, 636],
    [600, 760],
    [531, 368],
    [410, 880],
    [390, 844],
    [360, 780],
    [320, 568],
  ]
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    const state = await page.evaluate(async () => {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
      const r = document.documentElement
      const overlaps = []
      const items = [...document.querySelectorAll('button,select,a,input')].filter(
        (e) => e.offsetWidth > 0 && !e.matches('.skip'),
      )
      for (const b of items) {
        const u = b.getBoundingClientRect()
        for (const a of items.slice(0, items.indexOf(b))) {
          const v = a.getBoundingClientRect()
          if (
            Math.min(u.right, v.right) - Math.max(u.left, v.left) > 2 &&
            Math.min(u.bottom, v.bottom) - Math.max(u.top, v.top) > 2
          )
            overlaps.push([a.id || a.textContent, b.id || b.textContent])
        }
      }
      const bad = [
        ...document.querySelectorAll('.voice,.readings,.row,.walls,.rail,.misc,.timeline,.paper'),
      ]
        .filter((el) => el.scrollWidth > el.clientWidth + 2)
        .map((e) => e.className)
      return [r.scrollWidth - r.clientWidth, overlaps, bad]
    })
    assert.deepEqual(state, [0, [], []], width + ' ' + JSON.stringify(state))
  }
  await page.setViewportSize({ width: 1280, height: 840 })
  // The GPU viewport can resize one frame before the diagram observer runs.
  await page.waitForFunction(() => {
    const canvas = document.getElementById('map')
    const rect = canvas.getBoundingClientRect()
    const scale = Math.min(devicePixelRatio || 1, 2)
    return (
      innerWidth === 1280 &&
      canvas.width === Math.round(rect.width * scale) &&
      canvas.height === Math.round(rect.height * scale)
    )
  })
  assert.equal(await label('angle'), '106°')
  assert.equal(await label('distance'), '16 cm')
  assert.equal(await label('metresA'), '13.668 m')
  assert.equal(await label('metresB'), '13.824 m')
  assert.equal(await label('cueA'), 'Ahead left')
  assert.equal(await label('cueB'), 'Ahead right')
  for (let i = 0; i < 8; i++) {
    const colors = await page.evaluate(() => {
      const c = document.getElementById('map'),
        rect = c.getBoundingClientRect(),
        context = c.getContext('2d')
      return ['earPin', 'pin'].map((id) => {
        const el = document.getElementById(id).getBoundingClientRect()
        const x = ((el.left + el.width / 2 - rect.left) * c.width) / rect.width
        const y = ((el.top + el.height / 2 - rect.top) * c.height) / rect.height
        return [...context.getImageData(Math.round(x), Math.round(y), 1, 1).data]
      })
    })
    assert(
      colors[0][1] > colors[0][0] + 45 && colors[1][0] > colors[1][2] + 80,
      engine + ' heading ' + i + ' ' + JSON.stringify(colors),
    )
    await q('rotate').click()
  }
  if (sound) {
    for (const [id, sign] of [
      ['hearA', -1],
      ['hearB', 1],
    ]) {
      await q(id).click()
      await page.waitForFunction(() =>
        document.getElementById('feedback').textContent.includes('Knock ·'),
      )
      const pan = await page.evaluate(() => window.panNode.pan.value)
      assert(pan * sign > 0.7 && pan * sign < 0.9, String(pan))
    }
    await q('center').check()
    await q('hearB').click()
    await page.waitForFunction(() =>
      document.getElementById('feedback').textContent.includes('Centered mix'),
    )
    assert.equal(await page.evaluate(() => window.panNode.pan.value), 0)
    assert.equal(await label('cueB'), 'Ahead right')
  } else {
    assert(await q('hearA').isDisabled())
    assert(await q('silent').isVisible())
    assert((await label('silent')).includes('unavailable'))
    assert(await q('center').isDisabled())
  }
  await q('wall0').selectOption('X')
  assert.equal(await label('cueA'), 'No path')
  assert.equal(await label('cueB'), 'No path')
  assert(await q('hearA').isDisabled())
  await q('policy').selectOption('0')
  assert.notEqual(await label('cueB'), 'No path')
  await q('resetAll').click()
  await q('policy').selectOption('3')
  assert.equal(await label('distance'), '53 cm')
  assert.equal(await label('angle'), '0°')
  await q('rotate').click()
  await q('pin').scrollIntoViewIfNeeded()
  const box = await q('pin').boundingBox()
  await page.mouse.move(box.x + 24, box.y + 24)
  await page.mouse.down()
  await page.mouse.move(box.x + 24, box.y - 42, { steps: 8 })
  await page.mouse.up()
  const changed = Number(await q('source').inputValue())
  assert(changed < 6000, changed)
  await q('ear').focus()
  await page.keyboard.press('ArrowLeft')
  assert.equal(await q('ear').inputValue(), '4450')
  const original = await label('metresA')
  await q('copy').click()
  const link = await page.evaluate(() => window.copied)
  assert(link.includes('turn=1') && link.includes('points=3'))
  await open(link)
  assert.equal(await label('metresA'), original)
  assert.equal(+(await q('source').inputValue()), changed)
  await q('action').selectOption('cross')
  await q('margin').selectOption('400')
  await q('wallCount').selectOption('4')
  await q('shake').selectOption('0')
  assert((await label('story')).includes('never settles'))
  await q('action').selectOption('door')
  assert((await label('numberB')).includes('Silent'))
  await q('advance').click()
  await page.waitForFunction(() => +document.querySelector('#frame').value > 62)
  await q('advance').click()
  assert.equal(await label('advance'), 'Play')
  const table = await current('continuous')
  const played = await page.evaluate(
    async (d) => {
      const { motion } = await import('./media/echo/floor.js')
      let total = 0
      for (const f of d.capture)
        for (const [script, amp, phase, answers] of f.runs) {
          if (phase !== 0) continue
          for (let k = 1; k < d.rules.length - 1; k++) {
            const states = motion(f.n, amp, d.rules[k], script)
            for (const [key, index] of [
              ['shortest', 0],
              ['active', k],
            ]) {
              if (states.map((s) => s[key] || '-').join('') !== answers[index])
                throw Error('Motion mismatch')
              total += states.length
            }
          }
        }
      return total
    },
    {
      rules: table.rules,
      capture: table.capture.map(({ n, runs }) => ({ n, runs: runs.filter((r) => r[2] === 0) })),
    },
  )
  assert.equal(played, 72000)
  const experiments = (await current('arrivals')).filter(([plan]) => plan.length === 3)
  const checked = await page.evaluate(
    async (data) => {
      const { compare, room } = await import('./media/echo/floor.js')
      let count = 0
      for (const [plan, sets] of data) {
        const stage = room(plan)
        for (const [i, [route]] of sets.entries()) {
          const scene = compare(stage, Math.floor(i / 10) * 1000 + 500, (i % 10) * 1000 + 500, 5, 0)
          if (JSON.stringify(scene.paths[0].points.slice(1, -1)) !== JSON.stringify(route))
            throw Error('Corner mismatch ' + plan + ' ' + i)
          if (scene.paths[1].length < scene.paths[0].length - 1e-6) throw Error('Shorter sampled path')
          count++
        }
      }
      return count
    },
    experiments.map(([plan, sets]) => [plan, sets]),
  )
  assert.equal(checked, 6400)
  assert.deepEqual(errors, [])
  console.log(
    engine,
    sizes.length,
    'sizes, eight headings,',
    sound ? 'stereo and centered buttons' : 'caption fallback',
    checked,
    'paths,',
    played,
    'motion readings',
  )
} finally {
  await browser.close()
}
