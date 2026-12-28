/** Compare the paired captures before lossy encoding. */
import { fixture } from './fixture.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
const file = (name) => new URL('../../.local/docks/plates/' + name, import.meta.url)
const high = process.argv.includes('--high')
const width = high ? 2240 : 960
const dir = high ? 'high/' : 'check/'
await mkdir(file(dir), { recursive: true })
await fixture(
  file,
  async (page, url) => {
    const images = new Map(),
      writes = []
    await page.exposeFunction('receivePlate', (n, b64) => {
      assert(Number.isSafeInteger(n) && n >= 0 && n < 64 && !images.has(n))
      const png = Buffer.from(b64, 'base64')
      assert.equal(png.readUInt32BE(16), width)
      const digest = createHash('sha256').update(png).digest('hex')
      images.set(n, digest)
      if (n % 4 <= 1) {
        const index = 2 * Math.floor(n / 4) + (n % 4)
        writes.push(writeFile(file(dir + 'shot-' + String(index).padStart(3, '0') + '.png'), png))
      }
    })
    await page.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window)
      let old = -1
      window.requestAnimationFrame = (fn) =>
        raf((t) => {
          fn(t)
          if (!(window.plate > old)) return
          old = window.plate
          window.receivePlate(
            old,
            document.getElementById('canvas').toDataURL('image/png').split(',')[1],
          )
        })
    })
    await page.goto(url)
    await page.waitForFunction(() => window.plates, null, { polling: 250, timeout: 130000 })
    const log = await page.evaluate(() => JSON.parse(window.plates))
    await Promise.all(writes)
    assert.equal(log.length, 64)
    assert.equal(images.size, 64)
    const report = []
    for (let k = 0; k < 64; k += 4) {
      const stamps = Array.from({ length: 4 }, (_, j) => images.get(k + j))
      const repeat = stamps[0] === stamps[3] && stamps[1] === stamps[2]
      const pair = stamps[0] !== stamps[1]
      for (let j = 1; j < 4; j++) assert.deepEqual(log[k + j].slice(1, 7), log[k].slice(1, 7))
      report.push({ view: k / 4, repeat, pair, stamps, record: log.slice(k, k + 4) })
      console.log(k / 4, repeat, pair, ...(k >= 52 ? [log[k].slice(-3), log[k + 1].slice(-3)] : []))
    }
    await writeFile(file(dir + 'report.json'), JSON.stringify(report, null, 2) + '\n')
    assert(report.every((r) => r.repeat))
  },
  { viewport: { width, height: (width * 9) / 16 } },
)
