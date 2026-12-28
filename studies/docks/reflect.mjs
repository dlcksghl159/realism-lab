/** Capture the real WebGL canvas with a color classification shader. */
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { fixture } from './fixture.mjs'
const file = (name) => new URL('../../.local/docks/reflect/' + name, import.meta.url)
await mkdir(file('id/'), { recursive: true })
await fixture(
  file,
  async (page, url) => {
    const done = new Set(),
      writes = []
    await page.exposeFunction('storeID', (n, str) => {
      assert(Number.isInteger(n) && n >= 0 && n < 165 && !done.has(n))
      done.add(n)
      writes.push(writeFile(file('id/' + n + '.png'), Buffer.from(str, 'base64')))
    })
    await page.addInitScript(() => {
      const raf = requestAnimationFrame.bind(window)
      let last = -1
      window.requestAnimationFrame = (fn) =>
        raf((t) => {
          fn(t)
          if (Number.isInteger(window.water_frame) && window.water_frame > last) {
            last = window.water_frame
            window.storeID(last, document.querySelector('canvas').toDataURL('image/png').split(',')[1])
          }
        })
    })
    await page.goto(url)
    await page.waitForFunction(() => window.water_end, null, { timeout: 42000 })
    const log = await page.evaluate(() => JSON.parse(window.water_end))
    await Promise.all(writes)
    console.log(done.size, 'frames', log.length, 'shots')
    assert.equal(done.size, 165)
    assert.equal(log.length, 165)
    await writeFile(file('views.json'), JSON.stringify(log) + '\n')
  },
  { viewport: { width: 960, height: 540 } },
)
