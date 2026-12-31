/** Does the raster still cover a 1920 x 1080 canvas after playback starts? */
import assert from 'node:assert/strict'
import { engine, openBrowser } from '../../../tests/engines.mjs'

const base = new URL(process.env.LAB_URL || 'http://127.0.0.1:4178/')
const browser = await openBrowser({ channel: 'chromium' })
try {
  const page = await browser.newPage({ viewport: { width: 1984, height: 1120 } })
  const url = new URL('film-check.html', base).href
  await page.route(url, (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><title>Size</title><body></body>',
    }),
  )
  await page.goto(url)
  const records = await page.evaluate(async () => {
    const out = []
    for (const width of [960, 1920, 640, 960, 0]) {
      const v = document.createElement('video')
      v.muted = true
      v.playsInline = true
      if (width) v.width = width
      document.body.append(v)
      const dim = () => [v.videoWidth, v.videoHeight]
      const ready = new Promise((ok, fail) => {
        v.onloadedmetadata = ok
        v.onerror = () => fail(Error('Return could not load'))
      })
      v.src = 'reed/return.mp4'
      await ready
      const first = dim()
      await v.play()
      await new Promise((ok) => setTimeout(ok, 580))
      v.pause()
      const played = dim()
      const alpha = (fit) => {
        const c = document.createElement('canvas')
        c.width = 1920
        c.height = 1080
        const ctx = c.getContext('2d')
        if (fit) ctx.drawImage(v, 0, 0, c.width, c.height)
        else ctx.drawImage(v, 0, 0)
        return [
          [82, 182],
          [1840, 1007],
        ].map(([x, y]) => ctx.getImageData(x, y, 1, 1).data[3])
      }
      out.push({ width, first, played, time: v.currentTime, native: alpha(false), fit: alpha(true) })
      v.removeAttribute('src')
      v.load()
      v.remove()
    }
    return out
  })
  for (const row of records) {
    console.log(engine, JSON.stringify(row))
    assert(row.time > 0)
    assert.deepEqual(row.fit, [255, 255])
  }
} finally {
  await browser.close()
}
