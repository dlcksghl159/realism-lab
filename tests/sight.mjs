/** Exercise the public controls and check three independent views of the archived data. */
import { readFile } from 'node:fs/promises'
import { gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { engine, openBrowser } from './engines.mjs'

const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const url = new URL('sight.html', base)
const browser = await openBrowser()
const errors = []
const read = async (name) => readFile(new URL('../studies/watch/' + name, import.meta.url))
const unpack = async (name) => JSON.parse(gunzipSync(await read(name)))
const sizes = [
  [1440, 930],
  [1920, 1080],
  [1252, 750],
  [1031, 720],
  [1024, 700],
  [912, 860],
  [822, 538],
  [768, 980],
  [640, 480],
  [568, 320],
  [420, 900],
  [390, 844],
  [375, 700],
  [360, 640],
  [320, 570],
]

try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push([r.url(), r.status()])
  })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (s) => {
          window.copied = s
        },
      },
    })
  })
  async function go(link) {
    await page.goto(link.toString())
    await page.waitForSelector('body[data-ready=yes]')
    await page.evaluate(() => document.fonts.ready)
  }
  const text = (s) => page.locator('#' + s).textContent()
  const set = async (id, n, event = 'input') =>
    page.locator('#' + id).evaluate(
      (e, { n, event }) => {
        e.value = n
        e.dispatchEvent(new Event(event, { bubbles: true }))
      },
      { n, event },
    )
  async function share(section) {
    await page.locator('#' + section + ' .share').click()
    await page.waitForFunction(() => !!window.copied)
    const link = await page.evaluate(() => window.copied)
    assert.equal(new URL(link).hash, '#' + section)
    await go(link)
  }
  await go(url)
  assert.equal(await text('actual'), '67%')
  assert.equal(await text('guess'), '0%')
  assert.equal(await text('result1'), 'Alert at 73')
  assert.equal(await text('result2'), 'No alert')
  await page.locator('[data-policy="3"]').click()
  assert.equal(await text('guess'), '67%')
  await page.locator('#reveal').click()
  await share('sight')
  assert.equal(await page.locator('#reveal').getAttribute('aria-pressed'), 'true')
  assert.equal(await text('guess'), '67%')
  await page.locator('#restart').click()
  assert.equal(await text('guess'), '0%')
  await page.locator('#opening').press('ArrowRight')
  assert.equal(await text('gap'), '68.75%')
  await page.locator('#opening').press('ArrowLeft')
  await page.locator('#dots').click()
  assert.equal(await text('dots'), 'Show points')
  await page.locator('#dots').click()
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    const bad = await page.evaluate(() => {
      const issues = []
      if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('horizontal overflow')
      for (const box of document.querySelectorAll(
        'button,a,select,.scores>div,.subjects,.paths figure,.status,.tabs,.lab,.trace',
      )) {
        const r = box.getBoundingClientRect()
        if (!r.width || box.classList.contains('skip')) continue
        if (box.scrollWidth > box.clientWidth + 2 || r.left < 0 || r.right > innerWidth + 1)
          issues.push([
            box.tagName,
            box.className,
            box.textContent.slice(0, 22),
            box.scrollWidth,
            box.clientWidth,
          ])
      }
      const first = document.querySelector('#studio')
      const ratio = first.width / first.getBoundingClientRect().width
      if (ratio < 0.97 || ratio > 2.02) issues.push('resolution ' + ratio)
      return issues
    })
    assert.deepEqual(bad, [], JSON.stringify({ width, height, bad }))
  }
  await page.setViewportSize({ width: 740, height: 852 })
  const source = await unpack('sight-views.json.gz')
  const reps = engine === 'chromium' && process.env.LAB_FULL ? 'all' : 'short'
  const results = await page.evaluate(async (reps) => {
    const lab = await (await fetch('media/watch/lab.json')).json()
    const readout = []
    for (let i = 0; i < 3; i++) {
      document.querySelector('[data-subject="' + i + '"]').click()
      for (let c = 0; c < 6; c++) {
        const cover = document.getElementById('cover')
        cover.selectedIndex = c
        cover.dispatchEvent(new Event('change'))
        for (const p of [0, 1, 2, 3]) {
          document.querySelector('[data-policy="' + p + '"]').click()
          for (const q of reps === 'all' ? Array.from({ length: 40 }, (_, i) => i) : [0, 20, 26, 39]) {
            const slider = document.getElementById('opening')
            slider.value = q
            slider.dispatchEvent(new Event('input'))
            readout.push([
              i,
              c,
              p,
              q,
              document.getElementById('actual').textContent,
              parseInt(document.getElementById('hitData').textContent),
            ])
          }
        }
      }
    }
    return [lab, readout]
  }, reps)
  const [lab, readout] = results
  for (const [i, c, p, q, ref, hit] of readout) {
    const card = lab.cards[i]
    const raw = source.subjects[card.name].find((v) => v.camera.join() == card.angle.join())
    assert.equal(ref, Math.round((raw.reference[c][q] * 100) / raw.size) + '%')
    if (p < 3) assert.equal(hit, raw.predictions[[0, 2, 4][p]][c][q])
    else {
      const expected = card.ray[3].filter(([u, v]) => {
        const a = (4 * u + 0.137) % 1
        return (
          [u, v, 0.6 * u + 0.4 * v, Math.abs(2 * u - 1), a, Math.max(a, (3 * v + 0.37) % 1)][c] <
          (q + 0.5) / 40
        )
      })
      assert.equal(hit, expected.length)
    }
  }
  await set('duration', 36)
  await set('clockTick', 72)
  await share('timing')
  assert.equal(await text('result0'), 'Alert at 72')
  assert.equal(await text('result1'), 'Alert at 73')
  assert.equal(await text('result2'), 'No alert')
  assert.equal(await text('result3'), 'Alert at 72')
  const saved = await unpack('notice-runs.json.gz')
  const clipData = await unpack('shutter.json.gz')
  const edgeData = await unpack('refresh-runs.json.gz')
  const samples = await page.evaluate(() => {
    const rows = []
    const set = (id, n) => {
      const el = document.getElementById(id)
      el.value = n
      el.dispatchEvent(new Event('input'))
    }
    for (const n of [12, 35, 36, 37, 72]) {
      set('duration', n)
      let r = 0
      for (const p of [1, 3, 6, 12, 24]) {
        set('interval', p)
        for (let f = 0; f < p; f++) {
          set('phase', f)
          const events = [0, 1, 2, 3].map((i) =>
            Number(document.getElementById('result' + i).textContent.split('at ')[1] ?? -1),
          )
          rows.push([n, r++, events])
        }
      }
    }
    return rows
  })
  for (const [n, r, events] of samples) {
    const idx = clipData.findIndex((v) => v[3] === n && v[4] === 'Full')
    assert.deepEqual(events, [
      n >= 36 ? 72 : -1,
      saved[idx][r][0][0],
      saved[idx][r][1][0],
      edgeData[idx][r][0][0],
    ])
  }
  await page.locator('#resetClock').click()
  await page.locator('#clockPlay').click()
  await page.waitForFunction(() => +document.getElementById('clockTick').value > 73)
  await page.locator('#clockPlay').click()
  await set('speed', 900, 'change')
  await set('delay', 6, 'change')
  await set('routeTick', 143)
  await share('pursuit')
  assert.equal(await text('seconds'), '6.00 s')
  for (const field of lab.sets) {
    await set('speed', field.speed, 'change')
    await set('delay', field.delay, 'change')
    for (const frame of [0, 12, 58, 143, 239]) {
      await set('routeTick', frame)
      for (let m = 0; m < 4; m++) {
        const [x, z] = field.actors[m][frame]
        assert.equal(
          await text('distance' + m),
          (Math.hypot(field.x[frame] - x, 6000 - z) / 1000).toFixed(2) + ' m',
        )
      }
    }
  }
  await page.locator('#routePlay').click()
  await page.waitForFunction(() => +document.getElementById('routeTick').value < 20)
  await page.locator('#routePlay').click()
  assert.deepEqual(errors, [])
  console.log(
    engine,
    sizes.length,
    'sizes',
    readout.length,
    'mask checks',
    samples.length,
    'timelines and 120 path readings',
  )
} finally {
  await browser.close()
}
