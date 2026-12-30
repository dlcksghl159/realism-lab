// Optional offline browser checks. Only --save writes the two illustrations.
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright'

const local = path => new URL(path, import.meta.url)
const engine = process.env.LAB_ENGINE || 'chromium'
const browser = await ({ chromium, firefox, webkit })[engine].launch()
const tags = ['en', 'ko', 'ja', 'zh-Hant', 'zh-Hans', 'fr', 'de', 'pt-BR', 'es']
async function table (name) {
  const rows = (await readFile(local(name + '.tsv'), 'utf8')).trimEnd().split(/\r?\n/)
  return rows.slice(1).map(row => row.split('\t'))
}

async function measurements (p) {
  const marks = [...await table('marks'), ...await table('inset')]
  const eyes = [...await table('eyes'), ...await table('high')]
  const worst = await p.evaluate(({ marks, eyes }) => {
    const worst = { geometry: 0, spot: 0, iris: 0, white: 0, rasterIris: 0, rasterWhite: 0 }
    const compare = (key, actual, expected) => { worst[key] = Math.max(worst[key], Math.abs(actual - expected)) }
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    canvas.width = canvas.height = 40
    const previous = {}
    const outlines = PILOT_KEYS.map((_, i) => Portrait.shell(Pilot.pose(i)))
    const outside = new Set()
    for (const [frame, surface, method, tx, ty, x, y, miss, step, check, checkStep] of marks) {
      const f = Pilot.pose(+frame, surface === 'dent')
      const mark = Pilot.mark(f, method)
      const witness = Pilot.mark(f, method, Pilot.witness)
      const motion = (m, key) => {
        const delta = Pilot.sub(m.ink, m.target)
        const extra = Pilot.dist(previous[key] || delta, delta)
        previous[key] = delta
        return extra
      }
      const key = surface + method
      const actual = [...mark.target, ...mark.ink, mark.error, motion(mark, key), witness.error, motion(witness, key + '-check')]
      ;[tx, ty, x, y, miss, step, check, checkStep].forEach((v, i) => compare('geometry', actual[i], v))
      // Locate the actual opaque paint on a clear sheet at the production scale.
      ctx.resetTransform()
      ctx.clearRect(0, 0, 40, 40)
      for (let k = 0; k < 48; k++) {
        const a = k * Math.PI / 24
        if (!ctx.isPointInPath(outlines[frame], +x + 2.66 * Math.cos(a), +y + 2.66 * Math.sin(a))) {
          outside.add([frame, surface, method].join('/'))
        }
      }
      const ox = 20 - Math.round(+x * 3), oy = 20 - Math.round(+y * 3)
      ctx.setTransform(3, 0, 0, 3, ox, oy)
      Portrait.finish(canvas, mark)
      const data = ctx.getImageData(0, 0, 40, 40).data
      let mx = 0, my = 0, area = 0
      for (let k = 0; k < data.length; k += 4) {
        area += data[k + 3]
        mx += ((k / 4) % 40 + .5) * data[k + 3]
        my += (Math.floor(k / 160) + .5) * data[k + 3]
      }
      compare('spot', Math.hypot((mx / area - ox) / 3 - x, (my / area - oy) / 3 - y), 0)
    }

    // Read actual Canvas paths. Green is iris. Red is white. Align the
    // nasal divider with a pixel boundary to avoid counting half a column twice.
    const scale = 8, w = 96 * scale, h = 56 * scale
    canvas.width = w
    canvas.height = h
    for (const [i, lid, aim, sign, width, fraction, white, px, py] of eyes) {
      const e = Pilot.eye(Pilot.pose(+i), +sign, lid, aim)
      compare('geometry', e.width, width)
      compare('geometry', e.iris.x, px)
      compare('geometry', e.iris.y, py)
      compare('iris', e.visible, fraction)
      compare('white', e.white, white)
      ctx.save()
      ctx.clearRect(0, 0, w, h)
      ctx.setTransform(scale, 0, 0, scale, w / 2 - e.iris.x * scale, h / 2 - e.iris.y * scale)
      const path = Portrait.aperture(e)
      ctx.fillStyle = '#f00'
      ctx.fill(path)
      ctx.clip(path)
      ctx.fillStyle = '#0f0'
      ctx.fill(Portrait.irisPath(e))
      ctx.restore()
      const data = ctx.getImageData(0, 0, w, h).data
      let red = 0, green = 0
      for (let k = 0; k < data.length; k += 4) {
        if ((((k / 4) % w) + .5 - w / 2) * sign < 0) red += data[k] * data[k + 3]
        green += data[k + 1] * data[k + 3]
      }
      const unit = (255 * scale) ** 2
      compare('rasterIris', green / unit / (Math.PI * e.iris.ax * e.iris.by) * 100, fraction)
      compare('rasterWhite', red / unit, white)
    }
    return { ...worst, outside: [...outside] }
  }, { marks, eyes })
  console.log(engine, marks.length, 'spots and', eyes.length, 'openings, worst differences', worst)
  assert(worst.geometry < .000051 && worst.spot < .05)
  assert(worst.iris < .02 && worst.white < .4)
  assert(worst.rasterIris < .6 && worst.rasterWhite < 1.5)
  assert.deepEqual(worst.outside, [])
}

async function inspect (large) {
  const d = document.documentElement
  d.style.fontSize = large ? '200%' : '100%'
  d.getBoundingClientRect()
  await document.fonts.ready
  const issues = []
  if (d.scrollWidth > d.clientWidth + 1) issues.push('body')
  if (/\{\w+\}|undefined|\bNaN\b/.test(document.body.innerText)) issues.push('copy')
  for (const el of document.querySelectorAll('button,input,select,label,h1,h2,h3,p,dd,dt,figure,span,summary')) {
    const r = el.getBoundingClientRect()
    if (!r.width) continue
    if (r.left < -1 || r.right > d.clientWidth + 1 || (el.clientWidth && el.scrollWidth > el.clientWidth + 1)) {
      issues.push([el.id || el.tagName, r.left, r.right, el.scrollWidth, el.clientWidth])
    }
    if (el.matches('button,#language,label') && r.height < 43.9) issues.push([el.id || el.tagName, r.height])
    if (el.matches('.step button') && getComputedStyle(el).whiteSpace !== 'nowrap') issues.push('split step')
  }
  return issues
}

async function editions (p) {
  const id = s => p.locator('#' + s)
  const slide = id('frame')
  const go = tag => p.goto(local('index.html').href + '?from=test&lang=' + tag)
  const text = name => id(name).textContent()
  await go('constructor')
  assert.equal(await id('language').inputValue(), 'en')
  const editions = JSON.parse(await text('portraits-copy'))
  assert.deepEqual(Object.keys(editions), tags)
  const captures = () => p.evaluateHandle(() => [...document.querySelectorAll('canvas')].map(el => el.toDataURL()))
  for (const [i, tag] of tags.entries()) {
    const book = editions[tag], next = tags[(i + 2) % tags.length]
    assert.deepEqual(Object.keys(book), Object.keys(editions.en))
    for (const [key, message] of Object.entries(book)) {
      assert(message.trim() && !/[<>\uFFFD]/.test(message))
      const tokens = s => (s.match(/\{\w+\}/g) || []).sort()
      assert.deepEqual(tokens(message), tokens(editions.en[key]))
    }
    await go(tag)
    assert.equal(await p.title(), book.title)
    assert.equal(await p.getByRole('combobox', { name: book.language, exact: true }).inputValue(), tag)
    assert.equal(await p.getByRole('slider', { name: book.drawing }).inputValue(), '20')
    assert.match(await text('miss'), /1[.,]28 px/)
    const witness = await text('test')
    await id('dent').check()
    assert.match(await text('miss'), /3[.,]16 px/)
    assert.equal(await text('test'), witness)
    await id('method').selectOption('original')
    assert(await p.evaluate(() => document.getElementById('before').toDataURL() === document.getElementById('after').toDataURL()))
    await id('method').selectOption('inset')
    await slide.press('Home')
    assert.equal(await slide.inputValue(), '0')
    await p.locator('[data-at="25"]').click()
    await id('curve').click()
    assert.equal(await id('curve').getAttribute('aria-pressed'), 'true')
    assert.match(await id('curve').locator('strong').textContent(), /43[.,]1%/)
    await id('aim').selectOption('high')
    await id('guide').check()
    await id('glint').uncheck()
    const before = await captures()
    await id('language').selectOption(next)
    assert.equal(new URL(p.url()).searchParams.get('lang'), next)
    assert.equal(new URL(p.url()).searchParams.get('from'), 'test')
    assert.equal(await slide.inputValue(), '25')
    const same = await p.evaluate(images =>
      [...document.querySelectorAll('canvas')].every((el, i) => el.toDataURL() === images[i]), before)
    await before.dispose()
    assert(same, 'language changed the drawing')
    assert.equal(await text('guideKey'), editions[next].guideKey)
    await id('language').selectOption(tag)
    await id('method').selectOption('crease')
    await p.locator('summary').click()
    for (const width of [1250, 920, 768, 540, 390, 320]) {
      await p.setViewportSize({ width, height: 780 })
      for (const large of [false, true]) {
        const issues = await p.evaluate(inspect, large)
        assert.deepEqual(issues, [], [tag, width, large, JSON.stringify(issues)].join(' '))
      }
    }
    await id('next').click()
    assert.equal(await slide.inputValue(), '26')
    await p.keyboard.press('ArrowLeft')
    assert.equal(await slide.inputValue(), '25')
    await id('prev').click()
    assert.equal(await slide.inputValue(), '24')
    await slide.press('End')
    assert(await id('next').isDisabled())
  }
  console.log(engine, 'nine language links and switches, 108 layouts and keyboard controls')
}
async function isolate (p) {
  await p.goto(local('index.html').href)
  await p.evaluate(() => {
    const change = (id, value) => {
      const el = document.getElementById(id)
      if (typeof value === 'boolean') el.checked = value
      else el.value = value
      el.dispatchEvent(new Event(id === 'frame' ? 'input' : 'change'))
    }
    const strip = id => document.querySelector('#' + id + ' canvas').toDataURL()
    for (const n of [0, 8, 14, 20, 25, 30]) {
      change('frame', n)
      const a = strip('plane'), b = strip('curve')
      if (n === 0 && a !== b) throw Error('Frontal eye mismatch')
      const error = document.getElementById('miss').textContent
      document.getElementById('curve').click()
      if (document.getElementById('miss').textContent !== error) throw Error('Lid moved the spot')
      change('guide', true)
      change('dent', true)
      for (const method of ['original', 'pivot', 'skull', 'keys', 'pins', 'crease', 'inset']) {
        change('method', method)
        if (a !== strip('plane') || b !== strip('curve')) throw Error('Cheek moved an eye on drawing ' + n)
      }
      change('guide', false)
      change('dent', false)
    }
  })
  console.log(engine, 'eye crops held through all seven placement choices on six drawings')
}

async function playback (p) {
  await p.goto(local('index.html').href)
  await p.evaluate(() => {
    const bar = document.getElementById('frame')
    window.seen = []
    new MutationObserver(() => {
      if (window.seen.at(-1) !== bar.valueAsNumber) window.seen.push(bar.valueAsNumber)
    }).observe(bar, { attributeFilter: ['aria-valuetext'] })
  })
  await p.locator('#play').press('Enter')
  await p.waitForFunction(() => window.seen.length > 3)
  await p.keyboard.press('Escape')
  const pose = await p.inputValue('#frame')
  await p.selectOption('#language', 'ko')
  assert.equal(await p.inputValue('#frame'), pose)
  await p.click('#play')
  await p.waitForFunction(() => window.seen.at(-1) === 42)
  assert.deepEqual(await p.evaluate(() => window.seen), Array.from({ length: 43 }, (_, i) => i))
  console.log(engine, 'all 43 drawings in order with pause, translation and resume')
}

async function illustrations (p) {
  await p.goto(local('index.html').href)
  await p.selectOption('#method', 'original')
  const results = await p.evaluate(() => {
    const img = (c, quality) => c.toDataURL('image/webp', quality)
    const main = document.getElementById('portrait')
    const hero = img(main, .86)
    const proof = document.createElement('canvas')
    proof.width = 1000
    proof.height = 486
    const c = proof.getContext('2d')
    c.fillStyle = '#101d2a'
    c.fillRect(0, 0, 1000, 486)
    const label = (x, y, s, color = '#fff2d4') => {
      c.font = '600 21px system-ui,sans-serif'
      c.fillStyle = color
      c.fillText(s, x, y)
    }
    label(30, 39, 'Drawing 20')
    label(223, 39, 'As drawn')
    label(603, 39, 'Three pins')
    for (const [j, dent] of [false, true].entries()) {
      const f = Pilot.pose(20, dent)
      const y = 60 + 215 * j
      label(30, y + 55, dent ? 'Dimple' : 'Broad cheek', '#ffca79')
      label(30, y + 91, 'Check')
      label(30, y + 123, Pilot.mark(f, 'pins', Pilot.witness).error.toFixed(2) + ' px')
      for (const [k, rule] of ['original', 'pins'].entries()) {
        const mark = Pilot.mark(f, rule)
        Portrait.draw(main, { pose: f, mark, eyes: [-1, 1].map(s => Pilot.eye(f, s, 'plane', 'upper')) })
        const x = 223 + k * 380
        c.drawImage(main, 235 * 3, 159 * 3, 48 * 3, 20 * 3, x, y, 360, 150)
        label(x, y + 181, 'Spot error  ' + mark.error.toFixed(2) + ' px')
      }
    }
    return { 'pilot.webp': hero, 'dimple.webp': img(proof, .92) }
  })
  for (const [name, data] of Object.entries(results)) {
    assert(data.startsWith('data:image/webp'))
    await writeFile(local(name), Buffer.from(data.split(',')[1], 'base64'))
  }
}

try {
  const p = await browser.newPage({ reducedMotion: 'reduce' })
  await p.route(/^https?:/, r => r.abort())
  const faults = []
  p.on('pageerror', error => faults.push(error.message))
  p.on('request', r => { if (!r.url().startsWith('file:')) faults.push(r.url()) })
  await p.goto(local('index.html').href)
  if (process.argv.includes('--save')) await illustrations(p)
  await measurements(p)
  await isolate(p)
  await editions(p)
  await playback(p)
  assert.deepEqual(faults, [])
} finally {
  await browser.close()
}
