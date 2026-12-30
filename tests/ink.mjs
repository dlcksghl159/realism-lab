/** Check the delivered ink and the destination pixels after a live language change. */
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'
import assert from 'node:assert/strict'

const codes = ['en', 'ko', 'ja', 'zh-Hans', 'zh-Hant', 'es', 'pt-BR', 'de', 'fr']
const browser = await openBrowser({ channel: 'chromium' })
const errors = []
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
let layouts = 0

// Recover the signs from the ink itself. Transparent pixels cannot vote.
function gauges() {
  const scene = document.querySelector('#scene')
  const g = scene.getContext('2d')
  const result = []
  for (const rig of [0, 1])
    for (const x of [173, 451]) {
      const u = scene.width > 624 ? 624 * rig : 0
      const v = scene.width > 624 ? 0 : 444 * rig
      const d = g.getImageData(u + x - 82, v + 227, 165, 61).data
      const center = (rgb) => {
        let total = 0,
          n = 0
        for (let i = 0; i < d.length; i += 4) {
          if (d[i + 3] !== 255 || (d[i] << 16) + (d[i + 1] << 8) + d[i + 2] !== rgb) continue
          total += (i / 4) % 165
          n++
        }
        if (!n) throw Error('Missing ink')
        return total / n
      }
      result.push(Math.round(center(0xce3922) - center(0x12252a)))
    }
  return result
}
function trams() {
  return [...document.querySelectorAll('canvas')].map((c) => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    const hits = [0, 0]
    for (let i = 0; i < d.length; i += 4) {
      if (d[i] === 72 && d[i + 1] === 241 && d[i + 2] === 200 && d[i + 3] === 255)
        hits[Number((i / 4) % c.width >= c.width / 2)]++
    }
    return hits
  })
}

async function inspect(url, steam) {
  const site = steam ? '#edition' : '#language'
  const title = new Set()
  for (const [i, code] of codes.entries()) {
    const p = await browser.newPage({ viewport: { width: 1100, height: 850 }, reducedMotion: 'reduce' })
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(6000)
    const change = (s, value) => p.locator(s).selectOption(value)
    const result = await p.goto(url + '#' + code, { timeout: 30000 })
    if (url.protocol !== 'file:') assert.ok(result.ok() || result.status() === 304)
    assert.equal(await p.locator('html').getAttribute('lang'), code)
    assert.equal(await p.locator(site).inputValue(), code)
    title.add(await p.locator('h1').textContent())
    if (steam) {
      assert.deepEqual(await p.evaluate(gauges), [-11, 11, 11, -11])
      await p.locator('#draw').click()
      assert.deepEqual(await p.evaluate(gauges), [-11, 11, -11, 11])
      await p.locator('#pulse').click()
      await p.locator('#held').check()
      await p.locator('#rail').evaluate((el) => {
        el.value = '258'
        el.dispatchEvent(new Event('input'))
      })
    } else {
      await change('#case', 'shared')
      await p.locator('input[value="west"]').check()
      await p.locator('input[value="none"]').check()
      assert.deepEqual(await p.evaluate(trams), [
        [0, 0],
        [0, 0],
      ])
      await p.locator('input[value="lead"]').check()
      assert.deepEqual(await p.evaluate(trams), [
        [54, 0],
        [0, 54],
      ])
      await change('#case', 'wired')
    }
    for (const s of await p.locator('summary').all()) await s.click()
    const next = codes[(i + 1) % codes.length]
    await change(site, next)
    assert.equal(await p.locator('html').getAttribute('lang'), next)
    assert.equal(new URL(p.url()).hash, '#' + next)
    assert.equal(await p.locator('details:not([open])').count(), 0)
    for (const [width, zoom] of [
      [320, 100],
      [320, 200],
      [390, 150],
      [700, 100],
      [701, 200],
      [1100, 100],
    ]) {
      await p.setViewportSize({ width, height: 864 })
      if (steam)
        await p.waitForFunction(
          (w) => document.querySelector('canvas').width === (w <= 700 ? 624 : 1248),
          width,
        )
      const over = await p.evaluate((scale) => {
        document.documentElement.style.fontSize = scale + '%'
        return [
          ...document.querySelectorAll('html,body,main,section,h1,fieldset,details,button,footer'),
        ]
          .filter((el) => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
          .map((el) => [el.id || el.tagName, el.clientWidth, el.scrollWidth])
      }, zoom)
      assert.deepEqual(over, [], JSON.stringify([url, next, width, zoom, over]))
      layouts++
      if (steam) {
        assert.deepEqual((await p.evaluate(gauges)).slice(0, 2), [-11, 11])
      } else {
        assert.deepEqual(await p.evaluate(trams), [
          [54, 0],
          [54, 0],
        ])
      }
    }
    if (steam) {
      await p.locator('#live').check()
      assert.deepEqual((await p.evaluate(gauges)).slice(0, 2), [11, -11])
    } else {
      await change('#case', 'shared')
      await p.locator('input[value="east"]').check()
      assert.deepEqual(await p.evaluate(trams), [
        [0, 54],
        [0, 54],
      ])
    }
    await p.close()
  }
  assert.equal(title.size, codes.length)
}
try {
  for (const [study, path] of [
    ['steam-gauge', 'steam'],
    ['palette-roles', 'snowline'],
  ]) {
    const source = new URL('../studies/' + study + '/index.html', import.meta.url)
    const publicCopy = new URL('../docs/' + path + '/index.html', import.meta.url)
    assert.equal(await readFile(source, 'utf8'), await readFile(publicCopy, 'utf8'))
    for (const url of [source, new URL(path + '/', base)]) await inspect(url, path === 'steam')
  }
  assert.deepEqual(errors, [])
  console.log(
    engine,
    layouts,
    'layouts, both copies in nine languages. Pressure, edited regions and state preserved.',
  )
} finally {
  await browser.close()
}
