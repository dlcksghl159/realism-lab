// Optional browser check. All files stay local. No snapshots are written.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const source = path => new URL(path, import.meta.url)
const entry = source('index.html').href
const languages = ['en', 'ko', 'ja', 'zh-Hant', 'zh-Hans', 'fr', 'de', 'pt-BR', 'es']
function rows(raw) {
  const [header, ...lines] = raw.trim().split(/\r?\n/)
  const names = header.split('\t')
  return lines.map(line => Object.fromEntries(line.split('\t').map((v, i) => [names[i], v])))
}
const steps = rows(readFileSync(source('steps.tsv'), 'utf8'))
const pairs = rows(execFileSync('python', ['-B', '-S', fileURLToPath(source('check.py')), '--trace'], { encoding: 'utf8' }))
const errors = []
const browser = await chromium.launch()
const options = { offline: true, viewport: { width: 1340, height: 920 } }

async function open(touch = false) {
  const page = await browser.newPage({ ...options, hasTouch: touch })
  page.setDefaultTimeout(4000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('request', request => {
    if (!request.url().startsWith(source('./').href)) errors.push('Unexpected request ' + request.url())
  })
  await page.goto(entry + (touch ? '#cab' : ''))
  return page
}

async function compare(page) {
  const count = await page.evaluate(({ steps, pairs }) => {
    const checked = [0, 0]
    const same = (a, b, id) => {
      if (!(Math.abs(a - b) < 1e-6)) throw Error([a, b, id].join(' '))
    }
    const compass = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    for (const row of steps) {
      if (!['actor', 'screen', 'early'].includes(row.rule)) continue
      const angle = compass.indexOf(row.mark) * Math.PI / 4
      const result = Pivot.run({
        target: [160 * Math.sin(angle), -160 * Math.cos(angle)],
        side: row.key === 'A' ? 1 : -1, steps: 1, rule: row.rule,
      })
      same(result.step[0], row.dx, row.mark)
      same(result.step[1], row.dy, row.mark)
      same(result.toward, row.toward, row.mark)
      same(result.error, row.face_error_deg, row.mark)
      checked[0]++
    }
    for (const row of pairs) {
      if (row.visit === '2' || ['late', 'frozen', 'stale'].includes(row.rule)) continue
      const rig = Pivot.camera({ ...row, frame: +row.frame, enabled: true })
      for (const [i, key] of ['dx', 'dy', 'dz'].entries()) same(rig.delta[i], row[key], row.rule)
      same(+rig.bound, row.bound, row.rule)
      same(rig.heading, row.yaw, row.rule)
      const mark = Pivot.project(rig.eye, rig.mark)
      if (row.bolt_u === 'outside') {
        if (mark !== null) throw Error('Unexpected in-frame bolt')
      } else {
        same(mark[0], row.bolt_u, row.rule)
        same(mark[1], row.bolt_v, row.rule)
      }
      checked[1]++
    }
    return checked
  }, { steps, pairs })
  assert.deepEqual(count, [48, 624])
  console.log('Matched 48 steps and 624 camera conditions to Python')
}

async function testKeys(page) {
  const values = () => page.locator('dd').allTextContents()
  const selected = id => page.locator('#' + id).getAttribute('aria-pressed')
  await page.keyboard.press('d')
  assert.equal((await values())[0], '(-6, 0)')
  await page.locator('#field').focus()
  await page.keyboard.press('ArrowRight')
  assert.equal(await selected('target-down'), 'false')
  await page.locator('#target-up').click()
  await page.keyboard.press('a')
  assert.equal((await values())[0], '(-6, 0)')
  await page.locator('#steps').press('Home')
  await page.locator('#target-near').click()
  await page.locator('#rule-arc').click()
  assert.equal((await values())[2], '0 px')
  await page.locator('#rule-early').click()
  assert.notEqual((await values())[3], '0°')
  await page.locator('#reset').click()
  assert.deepEqual(await values(), ['(6, 0)', '0 px', '2.01 px', '0°'])
  await page.locator('#cab').click()
  const field = page.locator('#field')
  await field.press('Space')
  assert.deepEqual(await values(), ['80 mm', '0 mm', '0 mm', '90°'])
  await field.press('ArrowRight')
  assert.equal((await values())[0], '54 mm')
  await page.locator('#cab-B').click()
  assert.equal(await selected('enabled-off'), 'true')
  await page.locator('#enabled-on').click()
  await page.locator('#frame-4').click()
  await page.locator('#rule-slot').click()
  assert.match(await page.locator('#note').innerText(), /binding missing/)
  await page.locator('#rule-head').click()
  assert.equal((await values())[2], '0 mm')
  await page.locator('#profile-tilt').click()
  assert.deepEqual(await values(), ['80 mm', '69.28 mm', '40 mm', '90°'])
  await page.locator('#yard').click()
  await page.locator('#cab').click()
  assert.equal(await selected('profile-tilt'), 'true')
}

async function samplePixels(page) {
  // Read actual rendered material at the independent projected bolt, with guides hidden.
  const timings = await page.evaluate(() => {
    const c = document.getElementById('field').getContext('2d')
    const durations = []
    const paint = (cab, frame, profile, rule, enabled) => {
      const rig = Pivot.camera({ cab, frame, profile, rule, enabled })
      const start = performance.now()
      CabArt.draw(c, cab, rig, false)
      durations.push(performance.now() - start)
      const hit = Pivot.project(rig.eye, rig.mark)
      if (hit && hit[0] > 1 && hit[0] < 799 && hit[1] > 1 && hit[1] < 499) {
        const data = c.getImageData(Math.floor(hit[0] * 2), Math.floor(hit[1] * 2), 1, 1).data
        if (data.join() !== '119,61,40,255') throw Error([cab, frame, profile, rule, enabled, hit, data].join(' '))
      }
    }
    for (const name of ['A', 'B']) {
      for (let i = 0; i <= 12; i++) paint(name, i, 'turn', 'seat', true)
      for (const rule of ['head', 'old', 'twice', 'world', 'slot', 'seat']) {
        for (const enabled of [true, false]) paint(name, 4, 'tilt', rule, enabled)
      }
    }
    return durations.sort((a, b) => a - b)
  })
  console.log('50 warm 3D submissions in ms, min / median / max', [timings[0], (timings[24] + timings[25]) / 2, timings.at(-1)].map(n => n.toFixed(1)))
}

async function testLanguages(page) {
  const shape = value => {
    if (typeof value === 'string') return value.trim().length > 0
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]))
  }
  const catalog = await page.evaluate(() => PIVOT_COPY)
  const selector = page.locator('#language')
  assert.deepEqual(Object.keys(catalog), languages)
  assert.deepEqual(await selector.locator('option').evaluateAll(opts => opts.map(o => o.value === o.lang && o.lang)), languages)
  const field = page.locator('#field')
  const values = () => page.locator('dd').allTextContents()
  const selected = () => page.locator('[aria-pressed=true]').evaluateAll(items => items.map(el => el.id))
  const state = async () => [await selected(), await page.locator('input[type=range]').inputValue(), await page.isChecked('#guides')]
  async function switchLanguage(lang) {
    const before = await state()
    const pixels = await field.evaluateHandle(c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data)
    await selector.selectOption(lang)
    const same = await field.evaluate((c, prev) => {
      const next = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
      for (let i = 0; i < prev.length; i++) if (prev[i] !== next[i]) return false
      return true
    }, pixels)
    await pixels.dispose()
    assert.ok(same, 'Changed pixels in ' + lang)
    assert.deepEqual(await state(), before)
    assert.equal(await page.title(), catalog[lang].title)
    const url = new URL(page.url())
    assert.equal(url.searchParams.get('lang'), lang)
    assert.equal(url.searchParams.get('from'), 'test')
    assert.equal(url.hash, before[0][0] === 'cab' ? '#cab' : '')
  }

  for (const [index, lang] of languages.entries()) {
    const copy = catalog[lang]
    const next = languages[(index + 1) % languages.length]
    assert.deepEqual(shape(copy), shape(catalog.en))
    await page.goto(entry + '?from=test&lang=' + lang + '#cab')
    assert.equal(await page.locator('html').getAttribute('lang'), lang)
    assert.equal(await page.getByRole('combobox', { name: copy.language }).inputValue(), lang)
    assert.equal(await page.title(), copy.title)
    assert.deepEqual(await state(), [['cab', 'cab-A', 'enabled-on', 'frame-4', 'profile-turn', 'rule-seat'], '4', true])
    assert.equal(await page.getByRole('slider', { name: copy.frame }).getAttribute('aria-valuetext'), '4 · ' + copy.frameKeys[4])
    assert.equal(await page.locator('nav').getAttribute('aria-label'), copy.nav)
    assert.equal(await page.locator('aside').getAttribute('aria-label'), copy.controls)
    assert.ok((await field.getAttribute('aria-label')).includes(copy.boltAt))
    await page.getByRole('button', { name: copy.cabRules.head, exact: true }).click()
    await page.getByRole('button', { name: copy.profileKeys.tilt, exact: true }).click()
    const decimal = ['fr', 'de', 'pt-BR', 'es'].includes(lang) ? ',' : '.'
    assert.deepEqual(await values(), ['80 mm', '69' + decimal + '28 mm', '40 mm', '90°'])
    assert.equal(await page.locator('#note').textContent(), copy.cabNotes.head)
    await page.click('#cab-B')
    await page.click('#rule-slot')
    assert.ok((await page.textContent('#note')).startsWith(copy.noSeat))
    await page.click('#profile-untracked')
    assert.equal((await values())[3], copy.inactive)
    assert.equal(await page.textContent('#help'), copy.frontHelp)
    await page.click('#profile-tilt')
    await page.click('#rule-world')
    await field.press('ArrowRight')
    await field.press('Space')
    assert.ok((await page.textContent('#note')).startsWith(copy.seatOff))
    await page.uncheck('#guides')
    assert.equal(await page.textContent('#help'), copy.quietHelp)
    assert.deepEqual(await state(), [['cab', 'cab-B', 'enabled-off', 'profile-tilt', 'rule-world'], '5', false])
    await switchLanguage(next)
    assert.ok((await page.textContent('#note')).startsWith(catalog[next].seatOff))
    await page.click('#yard')
    await field.press('ArrowLeft')
    await field.press('d')
    await page.locator('#steps').press('ArrowLeft')
    await page.click('#rule-early')
    assert.deepEqual(await state(), [['yard', 'side-D', 'rule-early'], '17', false])
    await switchLanguage(lang)
    assert.equal(await page.textContent('#question'), copy.yardTitle)
    assert.equal(await page.textContent('#note'), copy.yardNotes.early)
    assert.ok((await field.getAttribute('aria-label')).includes(copy.targetAt))
    assert.ok((await values())[0].includes(decimal === ',' ? '; ' : ', '))
    await page.click('#cab')
    assert.deepEqual(await state(), [['cab', 'cab-B', 'enabled-off', 'profile-tilt', 'rule-world'], '5', false])
  }
  await page.goto(entry + '?lang=constructor')
  assert.equal(await selector.inputValue(), 'en')
  await selector.press('d')
  assert.equal(await selector.inputValue(), 'de')
  assert.ok((await selected()).includes('side-A'), 'Language search changed the rover side')
  await page.locator('#steps').press('Home')
  await page.click('#rule-screen')
  await field.press('d')
  for (let i = 0; i < 20; i++) await field.press('ArrowUp')
  assert.equal(await page.textContent('#note'), catalog.de.singular)
  for (let i = 0; i < 6; i++) await field.press('Shift+ArrowRight')
  assert.equal((await values())[3], catalog.de.unknown)
  await selector.selectOption('pt-BR')
  assert.equal((await values())[3], catalog['pt-BR'].unknown)
  console.log('Checked nine direct cab links, accessible controls, readouts and 18 live language changes pixel for pixel')
}

async function testLayouts(page) {
  for (const lang of languages) {
    await page.selectOption('#language', lang)
    await layoutsFor(page, lang)
  }
  console.log('Checked 216 layouts in nine languages at 100% and 200% root text')
}

async function layoutsFor(page, lang) {
  for (const width of [320, 390, 768, 900, 1280, 1440]) {
    await page.setViewportSize({ width, height: width < 500 ? 740 : 940 })
    for (const scale of [100, 200]) {
      for (const scene of ['yard', 'cab']) {
        const failures = await page.evaluate(({ scene, scale }) => {
          document.documentElement.style.fontSize = scale + '%'
          document.getElementById(scene).click()
          const bad = []
          if (document.documentElement.scrollWidth > innerWidth) bad.push('wide page')
          const picker = document.getElementById('language')
          const style = getComputedStyle(picker)
          const ctx = document.createElement('canvas').getContext('2d')
          ctx.font = style.font
          const available = picker.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
          if (available < ctx.measureText(picker.selectedOptions[0].textContent).width + 18) bad.push('language name clipped')
          for (const el of document.querySelectorAll('body *')) {
            if (el.clientWidth && el.scrollWidth > el.clientWidth + 1) bad.push(el.id || el.tagName)
            if (el.matches('button, select') && el.getBoundingClientRect().height < 44) bad.push(el.id)
          }
          return bad
        }, { scale, scene })
        assert.deepEqual(failures, [], [lang, scale, width, scene, failures].join(' '))
      }
    }
  }
}

async function testTouch(page) {
  await page.setViewportSize({ width: 320, height: 710 })
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  const tap = id => page.locator('#' + id).tap()
  const canvas = page.locator('#field')
  for (const lang of languages) {
    await page.selectOption('#language', lang)
    await tap('cab')
    await tap('reset')
    await tap('profile-tilt')
    await tap('rule-head')
    assert.equal((await page.locator('dd').allTextContents())[2], '40 mm')
    await tap('cab-B')
    await tap('enabled-off')
    await tap('yard')
    await tap('side-D')
    await canvas.tap({ position: { x: 119, y: 57 } })
    assert.equal(await page.locator('#target-down').getAttribute('aria-pressed'), 'false')
    await tap('reset')
    assert.equal(await page.locator('#side-A').getAttribute('aria-pressed'), 'true')
  }
  console.log('Checked tap, switch, target and reset in nine languages at 320 CSS px and doubled text')
}

try {
  console.log('Headless Chromium', browser.version())
  const page = await open()
  await compare(page)
  await testKeys(page)
  await samplePixels(page)
  await testLanguages(page)
  await testLayouts(page)
  await testTouch(await open(true))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
