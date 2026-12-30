// Optional offline checks against the actual viewer. Pass --save for the figures.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'

const local = path => new URL(path, import.meta.url)
async function table (name) {
  const [head, ...rows] = (await readFile(local(name), 'utf8')).trimEnd().split(/\r?\n/)
  const names = head.split('\t')
  return rows.map(r => Object.fromEntries(r.split('\t').map((value, i) => [names[i], value])))
}

const browser = await chromium.launch({
  headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
})
const errors = []
function observe (page) {
  page.on('pageerror', err => errors.push(err.message))
  page.on('request', req => { if (!req.url().startsWith('file:')) errors.push(req.url()) })
}

try {
  const page = await browser.newPage({ viewport: { width: 1160, height: 840 }, offline: true })
  observe(page)
  await page.goto(local('index.html').href)
  assert.equal(await page.locator('#warning').isHidden(), true)
  const rail = page.locator('#rail')
  assert.equal(await rail.inputValue(), '19')
  const count = await page.evaluate(rows => {
    let count = 0
    for (const row of rows) {
      const n = (GROVE.start - Math.round(Number(row.eye_m) * 1000)) / 800
      for (const rule of GROVE.rules) {
        if (!row[rule.key]) continue
        const tick = row.leg === 'in' ? n : 120 - n
        const pose = crownPose(GROVE, row.seed, tick, 800, rule)
        if (Math.abs(pose.trees[GROVE.watch].width - Number(row[rule.key])) > .000006) {
          throw new Error([row.seed, rule.key, tick].join(' '))
        }
        count++
      }
    }
    return count
  }, await table('trace.tsv'))
  assert.equal(count, 3172)
  await page.locator('#mask').check()
  const probes = await table('probes.tsv')
  const worst = await page.evaluate(rows => {
    let worst = 0
    const stand = document.querySelector('#stand')
    const rail = document.querySelector('#rail')
    for (const row of rows) {
      if (stand.value !== row.seed) {
        stand.value = row.seed
        stand.dispatchEvent(new Event('change'))
      }
      if (rail.value !== row.frame) {
        rail.value = row.frame
        rail.dispatchEvent(new Event('input'))
      }
      const gl = document.querySelector(row.rule === 'cut' ? '#a' : '#b').getContext('webgl2')
      const w = gl.drawingBufferWidth
      const h = gl.drawingBufferHeight
      const buf = new Uint8Array(w * h * 4)
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf)
      let count = 0
      for (let i = 0; i < buf.length; i += 4) count += Number(buf[i] > 127)
      worst = Math.max(worst, Math.abs(count - Number(row.covered)))
    }
    return worst
  }, probes)
  // Edge rounding is implementation dependent. Allow 20 samples in a 768 × 432 mask.
  assert(worst <= 20, 'Coverage differs by ' + worst)
  assert.equal(await page.locator('#right option').count(), 3)
  await page.selectOption('#stand', '47')
  await page.uncheck('#mask')
  await page.click('#switch')
  await rail.focus()
  await page.keyboard.press('ArrowRight')
  assert.equal(await rail.inputValue(), '20')
  assert.match(await page.locator('#data-a').innerText(), /40\.26 px/)
  assert.match(await page.locator('#data-b').innerText(), /41\.16 px/)
  assert.match(await page.locator('#data-a').innerText(), /1440/)
  await page.click('#prev')
  await page.click('#turn')
  assert.equal(await rail.inputValue(), '101')
  assert.match(await page.locator('#data-a').innerText(), /720/)
  assert.match(await page.locator('#data-b').innerText(), /1440/)
  await page.selectOption('#speed', '3')
  assert.equal(await rail.inputValue(), '808')
  await page.check('#track')
  assert.equal(await page.locator('.marker:visible').count(), 2)
  await page.click('#play')
  await page.waitForFunction(() => Number(document.querySelector('#rail').value) > 810)
  await page.click('#play')
  assert.equal(await page.locator('#play').innerText(), 'Play')
  await page.selectOption('#speed', '24')
  await rail.focus()
  await page.keyboard.press('Home')
  await page.click('#play')
  await page.waitForFunction(() => Number(document.querySelector('#rail').value) > 60)
  await page.waitForFunction(() => document.querySelector('#play').textContent === 'Replay')
  assert.equal(await rail.inputValue(), '120')
  assert.match(await page.locator('#leg').innerText(), /Retreat/)
  await page.uncheck('#track')
  if (process.argv.includes('--save')) {
    const pictures = await page.evaluate(figures)
    for (const [name, data] of Object.entries(pictures)) {
      await writeFile(local(name), Buffer.from(data.split(',')[1], 'base64'))
    }
  }
  const lost = await page.evaluate(() => {
    const ext = document.querySelector('#a').getContext('webgl2').getExtension('WEBGL_lose_context')
    if (ext) ext.loseContext()
    return Boolean(ext)
  })
  if (lost) {
    await page.locator('#warning').waitFor({ state: 'visible' })
    await page.click('#switch')
    await page.click('#next')
    assert.match(await page.locator('#data-b').innerText(), /41\.16 px/)
  }
  const phone = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true, offline: true })
  observe(phone)
  await phone.goto(local('index.html').href)
  await phone.tap('#next')
  assert.equal(await phone.locator('#rail').inputValue(), '20')
  await phone.tap('#turn')
  assert.equal(await phone.locator('#rail').inputValue(), '100')
  for (const scale of ['100%', '200%']) {
    await phone.evaluate(size => { document.documentElement.style.fontSize = size }, scale)
    for (const width of [320, 375, 430, 525, 720, 1024]) {
      await phone.setViewportSize({ width, height: 790 })
      const overflow = await phone.evaluate(() => document.documentElement.scrollWidth -
        document.documentElement.clientWidth)
      assert.equal(overflow, 0, width + ' at ' + scale)
    }
  }
  assert.deepEqual(errors, [])
  console.log(browser.version(), count, 'widths,', probes.length, 'coverage probes, max sample difference', worst)
} finally {
  await browser.close()
}

function figures () {
  const input = (id, value) => {
    const el = document.getElementById(id)
    el.value = value
    el.dispatchEvent(new Event(id === 'rail' ? 'input' : 'change'))
  }
  const masks = yes => {
    const el = document.getElementById('mask')
    el.checked = yes
    el.dispatchEvent(new Event('change'))
  }
  function paper (w, h) {
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const pen = canvas.getContext('2d', { willReadFrequently: true })
    pen.fillStyle = '#f6f3ea'
    pen.fillRect(0, 0, w, h)
    return pen
  }
  function photo (name, tick) {
    input('rail', tick)
    const out = paper(768, 432)
    out.drawImage(document.getElementById(name), 0, 0)
    return out
  }
  function text (pen, words, x, y, size = 21, colour = '#1e3136') {
    pen.fillStyle = colour
    pen.font = '600 ' + size + 'px system-ui, sans-serif'
    pen.fillText(words, x, y)
  }
  const image = p => p.canvas.toDataURL('image/webp', .96)
  const hero = photo('b', 40)
  const pair = paper(840, 596)
  text(pair, '52.8 m', 20, 32)
  text(pair, '52.0 m', 434, 32)
  for (const [j, name] of ['a','b'].entries()) {
    const y = 48 + 276 * j
    const before = photo(name, 19)
    const after = photo(name, 20)
    pair.drawImage(before.canvas, 268, 92, 362, 202, 20, y, 386, 215)
    pair.drawImage(after.canvas, 268, 92, 362, 202, 434, y, 386, 215)
    text(pair, j ? 'Raised shoulders' : 'Instant switch', 20, y + 244)
    const row = document.querySelector('#data-' + name).querySelectorAll('strong')[1].textContent
    text(pair, 'Whole front row    ' + row, 434, y + 244, 20, '#893b23')
  }
  masks(true)
  input('left', 'fine')
  const ref = photo('a', 19)
  const diagnostic = paper(840, 280)
  const profiles = ['both', 'shoulders', 'fine']
  for (const [i, key] of profiles.entries()) {
    input('right', key)
    const sample = photo('b', 19)
    const a = sample.getImageData(374, 114, 238, 158)
    const b = ref.getImageData(374, 114, 238, 158)
    for (let k = 0; k < a.data.length; k += 4) {
      const c = a.data[k] > 127
      const r = b.data[k] > 127
      if (c !== r) a.data.set(c ? [241, 92, 52] : [76,191,222], k)
    }
    diagnostic.putImageData(a, 20 + 276 * i, 58)
    text(diagnostic, ['Width fit', 'Raised shoulders', 'Fine reference'][i], 20 + 276 * i, 39)
  }
  text(diagnostic, 'Blue fills missing coverage. Orange marks extra coverage.', 20, 253, 20)
  masks(false)
  input('left', 'cut')
  input('right', 'shoulders')
  return { 'pass.webp': image(hero), 'switch.webp': image(pair), 'gaps.webp': image(diagnostic) }
}
