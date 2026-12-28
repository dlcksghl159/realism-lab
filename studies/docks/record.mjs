// Read the rendered game canvas after each selected fixed frame.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fixture } from './fixture.mjs'
import assert from 'node:assert/strict'

const root = new URL('../../.local/docks/reel/', import.meta.url)
const file = (name) => new URL(name, root)
const stills = [-48, 45, 81, 107, 118, 140, 178, 210, 226, 238, 267, 296, 319, 352, 386, 418, 459, 481]
const movie = process.argv.includes('--film')
const frames = movie ? Array.from({ length: 326 }, (_, i) => i * 2 - 56) : stills
const device = process.argv.includes('--portrait')
const output = device ? 'upright/' : movie ? 'frames/' : 'stills/'
const width = device ? 390 : movie ? 1920 : 1440
const height = device ? 844 : movie ? 1080 : 810
await mkdir(file(output), { recursive: true })
await fixture(
  file,
  async (page, url) => {
    const got = new Set(),
      tasks = []
    await page.exposeFunction('saveFrame', async (index, raw) => {
      if (!Number.isInteger(index) || index < 0 || index >= frames.length || got.has(index))
        throw Error('unexpected frame')
      got.add(index)
      if (movie && index % 60 === 0) console.log('Frame', index)
      tasks.push(
        writeFile(
          file(output + 'shot-' + String(index).padStart(3, '0') + '.png'),
          Buffer.from(raw, 'base64'),
        ),
      )
    })
    await page.addInitScript((schedule) => {
      const target = new Map(schedule.map((v, i) => [v, i]))
      const raf = window.requestAnimationFrame.bind(window)
      window.requestAnimationFrame = (cb) =>
        raf((t) => {
          cb(t)
          const tick = window.reel
          if (!target.has(tick)) return
          const index = target.get(tick)
          target.delete(tick)
          const canvas = document.getElementById('canvas')
          window.saveFrame(index, canvas.toDataURL('image/png').split(',')[1])
        })
    }, frames)
    await page.goto(url)
    await page.waitForFunction(() => window.recording, null, { timeout: 300000 })
    const rows = await page.evaluate(() => JSON.parse(window.recording))
    await writeFile(file(output + 'web.json'), JSON.stringify(rows) + '\n')
    const effects = await page.evaluate(() => JSON.parse(window.effects))
    assert.deepEqual(effects, JSON.parse(await readFile(file('effects.json'), 'utf8')))
    await writeFile(file(output + 'effects.json'), JSON.stringify(effects) + '\n')
    const native = JSON.parse(await readFile(file('native.json'), 'utf8'))
    let worst = 0,
      diverged = 0
    assert.equal(native.length, rows.length)
    for (let i = 0; i < native.length; i++) {
      const [a, b] = [native[i], rows[i]]
      const gap = Math.hypot(a[3] - b[3], a[4] - b[4], a[5] - b[5])
      worst = Math.max(worst, gap)
      if ([0, 1, 2, 6, 8].some((k) => a[k] !== b[k])) diverged++
    }
    await Promise.all(tasks)
    console.log(
      'Captures',
      got.size,
      'ticks',
      rows.length,
      'max mm',
      worst * 1000,
      'different states',
      diverged,
    )
    assert.equal(got.size, frames.length)
    assert.equal(diverged, 0)
    assert.ok(worst < 0.01)
  },
  { viewport: { width, height }, hasTouch: device, isMobile: device },
)
