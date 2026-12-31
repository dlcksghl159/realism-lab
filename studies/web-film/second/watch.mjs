/** Observe the delivered MP4 at paused seeks. Set LAB_URL and LAB_ENGINE.
 * Keep control state, decoded frame callback and visible cues separate. */
import assert from 'node:assert/strict'
import { engine, openBrowser } from '../../../tests/engines.mjs'

const base = new URL(process.env.LAB_URL || 'http://127.0.0.1:4178/')
const fixture = new URL('film-check.html', base)
const browser = await openBrowser({ channel: 'chromium' })
const desk = [442, 250, 279, 419, 454, 366, 350, 309, 384, 410, 279, 301]
// First decoded tour, original 1920 px raster. See cues.py (cutoff 192).
const handle = [849.5, 1015, 1353.5, 849.5, 849.5, 614.5, 481, 1073.5, 834, 849.5, 1353.5, 1211.5]
const reserve = process.argv.includes('--reserve')
const hinge = reserve
  ? [
      25, 201, 30, 196, 34, 189, 39, 185, 43, 179, 51, 176, 92, 169, 97, 166, 101, 161, 105, 156, 109,
      151, 115, 147,
    ]
  : [203, 23, 53, 170, 48, 89, 150, 117, 36, 191, 54, 112]
const frame = (f) =>
  f < 23 ? 0 : f < 54 ? f - 22 : f < 90 ? 32 : f < 117 ? f - 57 : f < 146 ? 60 : f < 205 ? 205 - f : 0
const returnTrip = [539, 156, 307, 1, 305, 364, 353, 155, 306, 157, 492, 2]
const files = [
  ['reed/return.mp4', 60, 540, returnTrip],
  ['reed/desk.mp4', 48, 672, desk],
  ['reed/desk.ko.mp4', 48, 672, desk],
  ['media/moon/hinge.mp4', 30, 216, hinge],
]
try {
  const page = await browser.newPage({ viewport: { width: 1984, height: 1120 } })
  await page.route(fixture.href, (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><title>Seek</title><video muted playsinline width="1920"></video>',
    }),
  )
  await page.goto(fixture.href)
  const rows = []
  const pointers = process.argv.includes('--pointers')
  for (const [file, rate, total, times] of files) {
    if (pointers && times === returnTrip) continue
    if (reserve && times !== hinge) continue
    const results = await page.evaluate(
      async ({ file, rate, times }) => {
        const v = document.querySelector('video')
        v.preload = 'auto'
        const next = () => new Promise((ok) => requestAnimationFrame(ok))
        const event = (type) =>
          new Promise((ok, fail) => {
            const clear = () => {
              v.removeEventListener(type, pass)
              v.removeEventListener('error', error)
              clearTimeout(timer)
            }
            const error = () => {
              clear()
              fail(new Error(file + ' ' + type + ' ' + (v.error?.message || 'unavailable')))
            }
            const pass = () => {
              clear()
              ok()
            }
            const timer = setTimeout(error, 14000)
            v.addEventListener(type, pass)
            v.addEventListener('error', error)
          })
        const ready = event('loadeddata')
        v.src = file
        await ready
        await next()
        await next()
        const canvas = document.createElement('canvas')
        canvas.width = 1920
        canvas.height = 1080
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        const tour = file.includes('desk'),
          lid = file.includes('hinge')
        const row = lid ? 1007 : tour ? 487 : 540
        const centers = () => {
          ctx.clearRect(0, 0, 1920, 1080)
          ctx.drawImage(v, 0, 0, 1920, 1080)
          const bytes = ctx.getImageData(0, row, 1920, 1).data
          const line = Array.from(
            { length: 1920 },
            (_, i) => 0.2126 * bytes[4 * i] + 0.7152 * bytes[4 * i + 1] + 0.0722 * bytes[4 * i + 2],
          )
          if (!(Math.max(...line) - Math.min(...line) > 36)) return null
          const center = (start, end) => {
            let best = 0,
              bestX = -1,
              n = 0
            for (let x = start; x < end; x++) {
              n = line[x] >= 204 ? n + 1 : 0
              if (n > best) {
                best = n
                bestX = x - (n - 1) / 2
              }
            }
            return bestX
          }
          return lid ? [center(0, 960), center(960, 1920)] : tour ? [center(96, 1824)] : []
        }
        const waitForImage = async () => {
          const start = performance.now()
          let p
          while (!(p = centers())) {
            if (performance.now() - start > 3500) throw Error(file + ' empty video at ' + v.currentTime)
            await next()
          }
          return p
        }
        // Loading metadata and loadeddata can both precede an opaque image.
        // Start muted playback first, then do all the seeks while paused.
        v.muted = true
        await v.play()
        const start = performance.now()
        while (v.currentTime < 0.46) {
          if (performance.now() - start > 7000) throw Error(file + ' stalled during warmup')
          await next()
        }
        v.pause()
        await waitForImage()
        await next()
        await next()
        const records = []
        for (const t of times) {
          let seen = null
          let id
          const capture = (_, meta) => {
            seen = meta.mediaTime
            if (Math.abs(seen * rate - t) > 0.51) id = v.requestVideoFrameCallback(capture)
          }
          if (v.requestVideoFrameCallback) id = v.requestVideoFrameCallback(capture)
          const done = event('seeked')
          v.currentTime = (t + 0.5) / rate
          await done
          await next()
          await next()
          if (id !== undefined && seen == null) await next()
          if (id !== undefined) v.cancelVideoFrameCallback(id)
          const read = await waitForImage()
          records.push([t, v.currentTime, seen, read])
        }
        return { duration: v.duration, size: [v.videoWidth, v.videoHeight], records }
      },
      { file, rate, times },
    )
    assert.deepEqual(results.size, [1920, 1080])
    assert(Math.abs(results.duration - total / rate) < 0.03)
    for (const [i, [at, time, seen, points]] of results.records.entries()) {
      const aim =
        times === desk
          ? [handle[i]]
          : times === hinge
            ? [48, 1008].map((x) => x + Math.round((frame(at) * 864) / 60))
            : []
      const drift = Math.abs(time * rate - at - 0.5)
      assert.equal(aim.length, points.length)
      const maxError = points.includes(-1)
        ? null
        : Math.max(0, ...aim.map((x, j) => Math.abs(points[j] - x)))
      const offset = seen == null ? null : Number((seen * rate - at).toFixed(3))
      if (process.env.LAB_VERBOSE)
        console.log(
          [
            engine,
            file,
            at,
            time,
            seen ?? '-',
            offset ?? '-',
            points.join(',') || '-',
            aim.join(',') || '-',
            maxError ?? '-',
          ].join('\t'),
        )
      rows.push({ maxError, offset, points, drift })
    }
  }
  const count = (pred) => rows.filter(pred).length
  const sum = rows.reduce((s, r) => s + r.points.length, 0)
  console.log(
    engine,
    rows.length,
    'seeks,',
    count((r) => r.offset === 0),
    'frame-start callbacks,',
    count((r) => r.offset === 0.5),
    'midpoint callbacks,',
    count((r) => r.offset === null),
    'unobserved,',
    sum,
    'cues,',
    Math.max(...rows.map((r) => r.maxError)),
    'px max across detected centers,',
    count((r) => r.maxError == null),
    'missing,',
    count((r) => r.maxError > 2),
    'seeks over 2px,',
    count((r) => r.drift >= 0.15),
    'clock errors >= .15 frames',
  )
  assert.equal(rows.length, reserve ? 24 : pointers ? 36 : 48)
  assert.equal(sum, 48)
  if (process.argv.includes('--strict')) {
    assert(rows.every((r) => r.drift < 0.15))
    assert(rows.every((r) => r.maxError != null && r.maxError <= 2))
  }
} finally {
  await browser.close()
}
