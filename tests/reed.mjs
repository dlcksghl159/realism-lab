import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { engine, openBrowser } from './engines.mjs'

const site = new URL('reed/', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const gpu = process.env.LAB_GPU === '1'
const b = await openBrowser(
  gpu
    ? { channel: 'chromium', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] }
    : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
)
const errors = []
const ready = async (p) => {
  await p.waitForFunction(
    () => window.render_game_to_text || document.body?.dataset.page === 'unavailable',
  )
  assert.equal(await p.locator('body').getAttribute('data-page'), 'camera')
  await p.evaluate(() => document.fonts.ready)
}
const status = (p) => p.evaluate(() => JSON.parse(render_game_to_text()))
const settle = (p) => p.waitForFunction(() => !JSON.parse(render_game_to_text()).storage.active)
const step = (p, ms = 0) => p.evaluate((ms) => advanceTime(ms), ms)
const click = (p, key) => p.locator('#' + key).click()
const hit = (p, key) => p.keyboard.press(key)
const seek = (p, time) =>
  p.evaluate((t) => {
    const e = document.getElementById('position')
    e.value = t
    e.dispatchEvent(new Event('input'))
    advanceTime(0)
  }, time)
async function launch(query = '?test', init = () => {}, settings = {}) {
  const p = await b.newPage({ viewport: { width: 852, height: 506 }, ...settings })
  p.setDefaultTimeout(60000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 260))
  })
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== site.origin)
      errors.push('Unexpected external request')
  })
  await p.addInitScript(init)
  await p.goto(new URL(query, site).href)
  await ready(p)
  return p
}
async function download(p, target, w, h) {
  const [file] = await Promise.all([p.waitForEvent('download'), click(p, target)])
  assert.match(file.suggestedFilename(), /^reedlight-[a-z0-9-]+\.png$/)
  const bytes = await readFile(await file.path())
  assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a')
  assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [w, h])
  if (target === 'sheet' && process.env.LAB_CONTACT) await file.saveAs(process.env.LAB_CONTACT)
}
async function burst() {
  const p = await launch('?test&direct', () => {
    const native = HTMLCanvasElement.prototype.toBlob
    const wait = []
    let index = 0
    window.completions = []
    HTMLCanvasElement.prototype.toBlob = function (cb, ...args) {
      if (this.id !== 'scene' || index >= 4) return native.call(this, cb, ...args)
      const id = index++
      return native.call(
        this,
        (blob) => {
          wait.push({ id, cb, blob })
          if (wait.length === 4) {
            for (const item of wait.sort((a, b) => b.id - a.id)) {
              window.completions.push(item.id)
              item.cb(item.blob)
            }
          }
        },
        ...args,
      )
    }
  })
  await hit(p, 'p')
  const timestamps = [100, 7580, 9741, 1220]
  const reserved = await p.evaluate((times) => {
    const pos = document.getElementById('position'),
      trigger = document.getElementById('snap')
    for (const t of times) {
      pos.value = t
      pos.dispatchEvent(new Event('input'))
      window.advanceTime(0)
      trigger.click()
    }
    trigger.click()
    document.getElementById('album').click()
    return JSON.parse(window.render_game_to_text()).pending
  }, timestamps)
  assert.equal(reserved, 4)
  await settle(p)
  const s = await status(p)
  assert.deepEqual(await p.evaluate(() => completions), [3, 2, 1, 0])
  assert.deepEqual(s.found, ['portrait', 'flight', 'landing'])
  assert.equal(s.storage.serial, 4)
  assert.equal(s.storage.processed, 4)
  assert(s.storage.writable)
  assert.equal(s.latest.time, 1.22)
  assert.equal(s.goal, 'splash')
  assert.equal(s.dialog, 'journal')
  assert.match(await p.innerText('#details'), /1\.220 s/)
  await download(p, 'save', 852, 506)
  for (const [i, key] of s.found.entries()) {
    await p.locator('[data-entry="' + key + '"]').click()
    const label = await p.innerText('#details')
    assert(label.includes((timestamps[i] / 1000).toFixed(3) + ' s'), label)
  }
  await p.reload()
  await ready(p)
  assert.equal((await status(p)).count, 3)
  await click(p, 'last')
  assert.match(await p.innerText('#details'), /1\.220 s/)
  await p.locator('[data-entry="portrait"]').click()
  assert.match(await p.innerText('#details'), /0\.100 s/)
  await p.locator('[data-entry="splash"]').click()
  assert.equal((await status(p)).dialog, null)
  await p.close()
}
async function matched() {
  const p = await launch()
  await hit(p, 'p')
  for (const [time, expected] of [
    [1220, 'Portrait'],
    [1740, 'Mid-blink'],
    [7580, 'In flight'],
    [9741, 'Touchdown'],
    [7750, 'Below the surface'],
    [7927, 'Waterline'],
  ]) {
    await seek(p, time)
    if (time === 7750 || time === 7927) {
      await hit(p, 'f')
      await step(p)
    }
    await hit(p, 'Space')
    await settle(p)
    const s = await status(p)
    assert.equal(s.result.headline, expected)
    if (time === 7750) {
      assert(s.metrics.a.inside && s.metrics.b.inside)
      assert.equal(s.metrics.a.pixels + s.metrics.b.pixels, 0)
    }
  }
  assert.equal((await status(p)).found.length, 4)
  await hit(p, 'j')
  await download(p, 'sheet', 2370, 2020)
  await download(p, 'save', 852, 506)
  await click(p, 'forget')
  assert.equal((await status(p)).count, 3)
  await hit(p, 'Escape')
  await hit(p, 'j')
  await click(p, 'forget')
  assert.equal((await status(p)).count, 3)
  await click(p, 'forget')
  await settle(p)
  assert.equal((await status(p)).count, 0)
  await p.reload()
  await ready(p)
  assert.equal((await status(p)).count, 0)
  assert.equal((await status(p)).latest, null)
  await p.close()
}
async function memory() {
  const p = await launch(
    '?test',
    () => {
      Object.defineProperty(window, 'indexedDB', {
        get() {
          throw Error('Unavailable')
        },
      })
    },
    { reducedMotion: 'reduce' },
  )
  const initial = await status(p)
  assert(!initial.storage.writable && initial.steady && initial.still)
  await click(p, 'snap')
  await settle(p)
  assert.equal((await status(p)).count, 1)
  assert(await p.locator('#flash').isHidden())
  await click(p, 'last')
  assert.match(await p.innerText('#privacy'), /tab only/)
  await download(p, 'save', 852, 506)
  await p.reload()
  await ready(p)
  assert.equal((await status(p)).count, 0)
  await p.close()
}
try {
  await burst()
  await matched()
  await memory()
  assert.deepEqual(errors, [])
  console.log(
    engine,
    'four reordered encodes, first and latest after reload, four assignments, two occlusions, PNG and sheet, denied storage, clear and cancel',
  )
} finally {
  await b.close()
}
