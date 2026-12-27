/** Render matching start-screen images through the game, including its light switch. */
import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'
import { mkdir, writeFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'

const url = new URL('play/?check=1', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const cache = new URL('../../.local/bar-play/posters/', import.meta.url)
await mkdir(cache, { recursive: true })
const shots = [
  ['bar', 0, 0.058, 0, 1.06, 2.8],
  ['dial', 1, 0.194, -0.025, 1.05, 2.8],
  ['spout', 2, 0.15, 0.04, 0.975, 5.4],
  ['cup', 3, 0.074, 0.145, 0.97, 6.83],
  ['meal', 4, -0.1, -0.072, 1, 6.83],
]
const browser = await chromium.launch({
  channel: 'chromium',
  args: ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])],
})
try {
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    locale: 'en-US',
  })
  const faults = []
  page.on('pageerror', (e) => faults.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') faults.push(m.text())
  })
  await page.goto(url.href, { timeout: 120000 })
  await page.evaluate(async () => {
    await window.advanceTime(0)
    window.checkBar.clean()
  })
  let t = 0
  for (const [name, i, angle, tilt, zoom, time] of shots) {
    for (const light of [true, false]) {
      const img = await page.evaluate(
        async ([i, angle, tilt, zoom, ms, light]) => {
          const b = window.checkBar
          if (!b.app.quality || b.app.software) throw Error('Hardware rendering required')
          b.select(i)
          b.compare(light)
          Object.assign(b.app.status, { angle, tilt, zoom })
          if (b.game.idle) b.act()
          await window.advanceTime(ms)
          b.pin(16)
          if (b.app.renderer.getContext().getError() !== 0) throw Error('WebGL error')
          return document.querySelector('canvas').toDataURL('image/png')
        },
        [i, angle, tilt, zoom, (time - t) * 1000, light],
      )
      t = time
      const key = name + (light ? '' : '-basic')
      const source = fileURLToPath(new URL(key + '.png', cache))
      await writeFile(source, Buffer.from(img.split(',')[1], 'base64'))
      const publish = (dest, width, q) => {
        execFileSync('ffmpeg', [
          '-y',
          '-nostdin',
          '-loglevel',
          'error',
          '-i',
          source,
          '-vf',
          'scale=' + width + ':-2:flags=lanczos',
          '-c:v',
          'libwebp',
          '-quality',
          String(q),
          fileURLToPath(new URL('../../docs/' + dest, import.meta.url)),
        ])
      }
      if (i === 0 && light) publish('play/arrival.webp', 1280, 87)
      if (i === 0 || i === 2 || i === 1)
        publish('media/play/' + key + '.webp', i === 0 ? 1920 : 960, i === 0 ? 91 : 88)
      console.log(key)
      assert.deepEqual(faults, [])
    }
  }
} finally {
  await browser.close()
}
