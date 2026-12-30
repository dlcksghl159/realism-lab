// Offline browser checks. The analytic masks in Python are independent of the renderer.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const entry = new URL('index.html', import.meta.url)
const root = new URL('.', entry)
const trace = JSON.parse(execFileSync('python', ['-B', '-S', fileURLToPath(new URL('check.py', root)), '--frames'],
  { encoding: 'utf8', maxBuffer: 8000000 }))
const browser = await chromium.launch()
const errors = []
async function open(mobile = false) {
  const page = await browser.newPage({ hasTouch: mobile, offline: true, viewport: { width: 1376, height: 940 } })
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', event => {
    if (!event.url().startsWith(root.href)) errors.push('Unplanned request ' + event.url())
  })
  page.setDefaultTimeout(5000)
  return page
}

async function compare(page) {
  const results = await page.evaluate(table => {
    const times = []
    let count = 0
    const verify = (ok, key) => {
      if (!ok) throw Error(key)
    }
    for (const [name, frames] of Object.entries(table)) {
      const camera = name.slice(0, -1), speed = +name.slice(-1)
      let old = null
      for (const [n, expected] of frames.entries()) {
        const location = name + ' at ' + n
        const start = performance.now()
        const block = LoomArt.draw(camera, speed, n)
        times.push(performance.now() - start)
        const witness = new Uint8Array(block.paint.length)
        for (const [surface, row] of Object.entries(expected)) {
          for (let i = 0; i < row.runs.length; i += 2) {
            witness.fill(surface === 'rail' ? 1 : 2, row.runs[i], row.runs[i + 1] + 1)
          }
        }
        const k = block.paint.findIndex((v, i) => (v >> 6) !== witness[i])
        verify(k === -1, [location, k % 416, Math.floor(k / 416), block.paint[k], witness[k]].join(' '))
        for (const tile of ['bayer', 'twill']) {
          let first
          for (const rule of ['screen', 'pan', 'split']) {
            const ink = block.print(tile, rule)
            const prior = old && old.print(tile, rule)
            const metrics = Meter.read(block, old, ink, prior)
            if (rule === 'screen') first = ink
            if (rule === 'pan' && camera === 'hold') {
              verify(ink.every((v, i) => v === first[i]), 'Stationary camera ' + location)
            }
            for (const [surface, row] of Object.entries(expected)) {
              const record = metrics[surface]
              for (const [key, goal] of Object.entries(row.counts)) {
                verify(record[key] === goal, [location, surface, key, record[key], goal].join(' '))
              }
              const goal = row.grids[tile + '-' + rule]
              const actual = [record.white, record.changes, record.fixed]
              verify(actual.join() === goal.join(), [location, surface, tile, rule, actual, goal].join(' '))
            }
            count++
          }
        }
        old = block
      }
    }
    times.sort((a, b) => a - b)
    return { count, median: times[Math.floor(times.length / 2)], p95: times[Math.floor(.95 * times.length)] }
  }, trace)
  assert.equal(results.count, 1476)
  console.log('246 paired masks and 1476 ink views matched. Geometry ms median / p95', results.median, results.p95)
}

const languages = ['en', 'ko', 'ja', 'zh-Hant', 'zh-Hans', 'fr', 'de', 'pt-BR', 'es']

async function snapshot(page) {
  const path = new URL('preview.png', root)
  const png = await page.evaluate(() => {
    const target = document.createElement('canvas')
    target.width = 832
    target.height = 480
    const c = target.getContext('2d')
    c.imageSmoothingEnabled = false
    c.drawImage(document.getElementById('loom'), 0, 0, 832, 480)
    return target.toDataURL('image/png')
  })
  if (process.argv.includes('--preview')) writeFileSync(path, Buffer.from(png.split(',')[1], 'base64'))
  const same = await page.evaluate(async encoded => {
    const data = new Image()
    data.src = 'data:image/png;base64,' + encoded
    await data.decode()
    const target = document.createElement('canvas')
    target.width = data.width
    target.height = data.height
    const c = target.getContext('2d')
    c.drawImage(data, 0, 0)
    const large = c.getImageData(0, 0, 832, 480).data
    const original = document.getElementById('loom').getContext('2d').getImageData(0, 0, 416, 240).data
    for (let i = 0; i < large.length; i++) {
      const x = (i >> 2) % 832, y = Math.floor(i / (4 * 832))
      if (large[i] !== original[4 * ((y >> 1) * 416 + (x >> 1)) + (i & 3)]) return false
    }
    return true
  }, readFileSync(path).toString('base64'))
  assert.ok(same)
}

async function actualInk(page) {
  return page.evaluate(() => {
    const counts = {}
    for (const c of document.querySelectorAll('canvas')) {
      const pixels = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
      let white = 0
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i]
        if ((r !== 0 && r !== 255) || r !== pixels[i + 1] || r !== pixels[i + 2] || pixels[i + 3] !== 255) {
          throw Error('Third ink in ' + c.id)
        }
        white += +(r === 255)
      }
      counts[c.id] = white
    }
    return counts
  })
}

async function interact(page) {
  const image = page.locator('#loom')
  const pixels = () => image.evaluate(c => c.toDataURL())
  const pose = () => page.locator('#time').inputValue()
  const original = await pixels()
  assert.equal(await pose(), '5')
  await page.check('#diff')
  const a = await actualInk(page)
  assert.equal(a['tip-now'], 0)
  assert.ok(a['rail-now'] > 50)
  assert.equal(await pixels(), original)
  await page.click('#grid-pan')
  const b = await actualInk(page)
  assert.equal(b['rail-now'], 0)
  assert.ok(b['tip-now'] > 50)
  assert.notEqual(await pixels(), original)
  await page.click('#speed-4')
  assert.equal((await actualInk(page))['tip-now'], 0)
  await page.click('#speed-5')
  await page.click('#grid-split')
  for (let i = 0; i < 2; i++) await image.press('ArrowLeft')
  assert.equal(await pose(), '3')
  assert.ok((await actualInk(page))['tip-now'] > 50)
  await image.press('ArrowRight')
  assert.equal((await actualInk(page))['tip-now'], 0)
  await image.press('End')
  assert.equal(await pose(), '40')
  await image.press('Home')
  assert.equal(await page.textContent('#rail-rate'), '—')
  await page.click('#grid-screen')
  for (let i = 0; i < 5; i++) await image.press('ArrowRight')
  assert.equal(await pixels(), original)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.waitForFunction(() => document.querySelector('[data-label="pace"]').textContent.includes('2'))
  await page.waitForTimeout(560)
  assert.equal(await pose(), '5')
  await image.press('Space')
  await page.waitForFunction(() => document.querySelector('#time').valueAsNumber > 5)
  await image.press('Space')
  const at = await pose()
  await page.waitForTimeout(560)
  assert.equal(await pose(), at)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await image.press('End')
  await image.press('ArrowLeft')
  await page.click('#play')
  await page.waitForFunction(() => document.querySelector('#time').value === '40')
  assert.equal(await page.textContent('#action'), 'Play')
  await page.waitForTimeout(330)
  assert.equal(await pose(), '40')
  console.log('Verified the two inks, preview, changed-dot crops, replay, pause, keyboard and reduced motion')
}

async function locales(page) {
  await page.goto(entry.href)
  const copy = await page.evaluate(() => LOOM_WORDS)
  assert.deepEqual(Object.keys(copy), languages)
  const element = id => page.locator('#' + id)
  const press = id => element(id).tap()
  await page.setViewportSize({ width: 320, height: 720 })
  for (const [index, name] of languages.entries()) {
    assert.deepEqual(Object.keys(copy[name]).sort(), Object.keys(copy.en).sort())
    await page.goto(entry.href + '?lang=' + name)
    await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
    assert.equal(await page.title(), copy[name].title)
    assert.equal(await page.getByRole('combobox', { name: copy[name].language }).inputValue(), name)
    assert.equal(await page.getByRole('slider', { name: copy[name].frame }).inputValue(), '5')
    assert.equal(await element('back').getAttribute('aria-label'), copy[name].back)
    assert.ok((await element('loom').getAttribute('aria-label')).includes(copy[name].left))
    await press('grid-pan')
    await press('diff')
    assert.equal((await actualInk(page))['rail-now'], 0)
    await press('camera-flat')
    await press('speed-4')
    await press('tile-twill')
    await press('next')
    assert.equal(await element('time').inputValue(), '6')
    const frame = await element('loom').evaluate(el => el.toDataURL())
    const next = languages[(index + 1) % languages.length]
    await element('language').selectOption(next)
    assert.equal(new URL(page.url()).searchParams.get('lang'), next)
    assert.equal(await page.locator('html').getAttribute('lang'), next)
    assert.equal(await element('time').inputValue(), '6')
    assert.equal(await page.textContent('#answer'), copy[next].four)
    assert.equal(await element('loom').evaluate(el => el.toDataURL()), frame)
    assert.equal(await element('diff').isChecked(), true)
    const keys = await page.locator('[aria-pressed="true"]').evaluateAll(els => els.map(el => el.id))
    assert.deepEqual(keys, ['grid-pan', 'camera-flat', 'speed-4', 'tile-twill'])
    await press('home')
    assert.equal(await element('time').inputValue(), '0')
  }
  console.log('Checked taps, accessible names and live language changes at 320 CSS pixels and 200% in nine languages')
}

async function layouts(page) {
  await page.goto(entry.href)
  for (const name of languages) {
    await page.selectOption('#language', name)
    for (const width of [320, 390, 768, 980, 1150, 1440]) {
      await page.setViewportSize({ width, height: width < 500 ? 720 : 920 })
      for (const scale of [100, 200]) {
        const bad = await page.evaluate(scale => {
          document.documentElement.style.fontSize = scale + '%'
          document.querySelector('details').open = true
          const faults = []
          const picker = document.getElementById('language')
          const style = getComputedStyle(picker)
          const c = document.createElement('canvas').getContext('2d')
          c.font = style.font
          const width = picker.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
          if (width < c.measureText(picker.selectedOptions[0].textContent).width + 18) faults.push('select clip')
          if (document.documentElement.scrollWidth > innerWidth) faults.push('wide page')
          for (const el of document.querySelectorAll('body *')) {
            if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) faults.push(el.id || el.tagName)
            if (el.matches('button, select, summary, #time') && el.getBoundingClientRect().height < 44) faults.push('height ' + el.id)
          }
          return faults
        }, scale)
        assert.deepEqual(bad, [], [name, width, scale, bad].join(' '))
      }
    }
  }
  console.log('Checked all 108 layout combinations')
}

try {
  console.log('Headless Chromium', browser.version())
  const page = await open()
  await page.goto(entry.href)
  await snapshot(page)
  await compare(page)
  await interact(page)
  await layouts(page)
  await locales(await open(true))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
