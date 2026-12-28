/** Save native camera views from an isolated WebGL 2 export. */
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { fixture } from './fixture.mjs'

const file = (name) => new URL('../../.local/docks/cinema/' + name, import.meta.url)
const cuts = [0, 176, 318, 462, 606, 768, 926, 1056, 1156, 1354, 1536]
const film = process.argv.includes('--film')
const covers = process.argv.includes('--covers')
const tall = process.argv.includes('--tall')
const shots = process.argv.includes('--preview')
const high = process.argv.includes('--full')
const departure = process.argv.includes('--departure')
const scout = !film && !shots && !departure
const directory = scout
  ? covers
    ? 'covers/'
    : tall
      ? 'portrait/'
      : 'wide/'
  : film
    ? 'frames/'
    : departure
      ? 'departure/'
      : 'preview/'
const selected = scout
  ? covers
    ? [1, 2, 9, 11, 15, 17, 18, 19, 20, 24, 25, 26, 27, 28, 29, 30, 31]
    : Array.from({ length: 32 }, (_, k) => k)
  : film
    ? Array.from({ length: 768 }, (_, k) => 2 * k)
    : departure
      ? Array.from({ length: 79 }, (_, i) => 768 + 2 * i)
      : cuts.slice(0, -1).flatMap((a, i) => [a, Math.floor((a + cuts[i + 1]) / 2), cuts[i + 1] - 2])
const [width, height] = tall
  ? high
    ? [1080, 1920]
    : [432, 768]
  : covers
    ? [2560, 1440]
    : film
      ? [1920, 1080]
      : [960, 540]
await mkdir(file(directory), { recursive: true })
await fixture(
  file,
  async (page, url) => {
    const received = new Set(),
      writes = []
    await page.exposeFunction('deliverFrame', (n, str) => {
      assert(Number.isSafeInteger(n) && n >= 0 && n < selected.length && !received.has(n))
      received.add(n)
      const code = scout ? selected[n] : n
      const png = Buffer.from(str, 'base64')
      assert.equal(png.readUInt32BE(16), width)
      assert.equal(png.readUInt32BE(20), height)
      writes.push(writeFile(file(directory + 'shot-' + String(code).padStart(3, '0') + '.png'), png))
      if (film && n % 96 === 0) console.log(n, 'of', selected.length)
    })
    await page.addInitScript(
      ({ scout, selected }) => {
        window.lake_scout = scout
        const raf = requestAnimationFrame.bind(window)
        const list = new Map(selected.map((tick, n) => [tick, n]))
        window.requestAnimationFrame = (callback) =>
          raf((t) => {
            callback(t)
            const tick = window.lake_frame
            if (!list.has(tick)) return
            const n = list.get(tick)
            list.delete(tick)
            window.deliverFrame(
              n,
              document.getElementById('canvas').toDataURL('image/png').split(',')[1],
            )
          })
      },
      { scout, selected },
    )
    await page.goto(url)
    await page.waitForFunction(() => window.lake_log, null, { polling: 300, timeout: 540000 })
    const run = await page.evaluate(() => JSON.parse(window.lake_log))
    if (!scout) {
      assert.deepEqual(run.slice(0, 4), [3, 0, 0, 3])
      assert.equal(run[5].length, 1536)
      await writeFile(file(directory + 'events.json'), JSON.stringify(run) + '\n')
    }
    await Promise.all(writes)
    assert.equal(received.size, selected.length)
    console.log(directory, width, height, received.size, 'frames', run.slice(0, 4))
  },
  { viewport: { width, height } },
)
