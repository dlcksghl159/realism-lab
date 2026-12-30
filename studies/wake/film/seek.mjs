// Seek the encoded film. Identify the printed time by pixels, independently
// of the media clock and the JS function that builds the interactive link.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { writeFile, readFile } from 'node:fs/promises'
import { openBrowser, engine } from '../../../tests/engines.mjs'
import { index } from '../../../web/wake/watch-time.mjs'
import { cue, scores } from './timeline.mjs'

const site = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const more = process.argv.includes('--later')
const blank = process.argv.includes('--coded')
const korean = process.argv.includes('--korean')
const activate = process.argv.includes('--activate')
const fitted = activate || korean || process.argv.includes('--fitted')
const page = blank || fitted || process.argv.includes('--follow-up')
const path = new URL(
  (activate ? 'activate-' : process.argv.includes('--settle') ? 'settled-' : '') +
    (korean
      ? 'korean-'
      : fitted
        ? 'fitted-'
        : blank
          ? 'blank-'
          : page
            ? 'follow-'
            : more
              ? 'later-'
              : 'seek-') +
    engine +
    '.tsv',
  import.meta.url,
)
const table = scores()
const rect = { w: 176, h: 52, x: 1696, y: 846 }
const stride = rect.w * rect.h
const pixels = execFileSync(
  'ffmpeg',
  [
    '-v',
    'error',
    '-i',
    'docs/media/wake/wake' + (korean ? '.ko' : '') + '.mp4',
    '-vf',
    'crop=' + [rect.w, rect.h, rect.x, rect.y].join(':') + ',format=gray',
    '-f',
    'rawvideo',
    'pipe:1',
  ],
  { windowsHide: true, maxBuffer: 32 << 20 },
)
assert.equal(pixels.length, stride * 1920)
const b = await openBrowser({ channel: 'chromium' })
const list = [
  ['browser', 'shot', 'pass', 'inside', 'frame', 'clock', 'report', 'nearest', 'mae', 'margin', 'link'],
]
if (activate) list[0].push('waiting', 'side')
try {
  const p = await b.newPage({
    viewport: activate ? { width: 390, height: 800 } : { width: 1340, height: 875 },
  })
  if (page && !fitted) {
    // Historical layout. In this control the browser chooses the size to decode.
    await p.addInitScript(() => {
      window.ResizeObserver = undefined
    })
  }
  if (!page)
    await p.route('**/wake/seek-test', (route) =>
      route.fulfill({
        contentType: 'text/html',
        body: '<video id="film" preload="auto" src="../media/wake/wake.mp4"></video>',
      }),
    )
  await p.goto(
    new URL(page ? 'wake/watch.html#' + (korean ? 'ko' : 'en') : 'wake/seek-test', site).href,
    {
      waitUntil: 'domcontentloaded',
    },
  )
  await p.waitForFunction(() => document.querySelector('video').readyState >= 1)
  const metadata = await p.evaluate(({ w, h, x, y }) => {
    const v = document.querySelector('#film'),
      canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const g = canvas.getContext('2d', { willReadFrequently: true })
    let report = null
    const mark = (_, q) => {
      report = Math.round(q.mediaTime * 60)
      v.requestVideoFrameCallback(mark)
    }
    v.requestVideoFrameCallback?.(mark)
    window.readFilm = async ({ n, add, page, blank, activate }) => {
      report = null
      await new Promise((resolve, reject) => {
        const abort = setTimeout(() => reject(Error('Seek timeout ' + n)), 6500)
        v.addEventListener(
          'seeked',
          () => {
            clearTimeout(abort)
            resolve()
          },
          { once: true },
        )
        if (page) {
          const r = document.querySelector('#position')
          r.value = n
          r.dispatchEvent(new Event('input'))
        } else v.currentTime = (n + add) / 60
      })
      if (page) {
        let waits = 0
        while (v.hasAttribute('aria-busy') || v.seeking) {
          if (++waits > 120) throw Error('Motion did not settle')
          await new Promise((resolve) => requestAnimationFrame(resolve))
        }
      }
      for (let j = 0; j < 3; j++) await new Promise((r) => requestAnimationFrame(r))
      const sx = v.videoWidth / 1920,
        sy = v.videoHeight / 1080
      g.clearRect(0, 0, w, h)
      if (page && !blank) g.drawImage(v, x * sx, y * sy, w * sx, h * sy, 0, 0, w, h)
      else g.drawImage(v, x, y, w, h, 0, 0, w, h)
      const values = g.getImageData(0, 0, w, h).data
      if (!blank && page && (!values[3] || !values.at(-1)))
        throw Error('Missing print area ' + v.videoWidth + 'x' + v.videoHeight)
      let gray = ''
      for (let k = 0; k < values.length; k += 4)
        gray += String.fromCharCode(
          Math.round(0.2126 * values[k] + 0.7152 * values[k + 1] + 0.0722 * values[k + 2]),
        )
      const side = n % 2 === 0 ? 'a' : 'b'
      const action = page ? document.getElementById(activate ? side : 'a') : null
      const waiting = action?.href
      if (activate) {
        action.addEventListener('click', (e) => e.preventDefault(), { once: true })
        action.click()
      }
      return { gray: btoa(gray), report, clock: v.currentTime, url: action?.href, waiting, side }
    }
    return [v.videoWidth, v.videoHeight, v.duration]
  }, rect)
  assert.equal(metadata[2], 32)
  const primary = [277, 637, 1357].flatMap((t) => Array.from({ length: 36 }, (_, i) => i + t))
  const fresh = [240, 600, 1320].flatMap((t) =>
    (korean
      ? [4, 8, 15, 16, 21, 22, 42, 69, 117, 123, 150, 169, 200, 227, 238, 264]
      : [5, 7, 13, 20, 28, 35, 89, 93, 106, 153, 177, 181, 210, 229, 243, 258]
    ).map((v) => t + v),
  )
  for (const add of page ? [0.5] : more ? [0.5, 0.875] : [0, 0.125])
    for (const pass of ['up', 'down']) {
      const ids = activate
        ? [240, 600, 1320].flatMap((t) =>
            [6, 11, 18, 23, 29, 37, 45, 53, 70, 100, 143, 187, 199, 228, 238, 262].map((v) => t + v),
          )
        : [...(page ? fresh : primary)]
      if (pass === 'down') ids.reverse()
      let wrong = 0,
        linked = 0,
        absent = 0
      for (const n of ids) {
        const result = await p.evaluate((opts) => window.readFilm(opts), {
          n,
          add,
          page,
          blank,
          activate,
        })
        const values = Buffer.from(result.gray, 'base64')
        assert.equal(values.length, stride)
        const match = []
        for (let k = n - 3; k <= n + 3; k++) {
          let delta = 0
          for (let i = 0; i < stride; i++) delta += Math.abs(values[i] - pixels[k * stride + i])
          match.push([delta / stride, k])
        }
        match.sort((a, b) => a[0] - b[0] || Math.abs(n - a[1]) - Math.abs(n - b[1]))
        const [[mae, nearest], [next]] = match
        let link = '-',
          passive = '-'
        if (page) {
          const input = new URLSearchParams(new URL(result.url).hash.slice(1))
          const t = Number(input.get('t'))
          const q = cue(n, table)
          assert.equal(input.get('test') || 'water', q.name)
          const interval = q.speed / 60
          link = n + Math.round((t - q.time) / interval)
          passive =
            n +
            Math.round(
              (Number(new URLSearchParams(new URL(result.waiting).hash.slice(1)).get('t')) - q.time) /
                interval,
            )
          if (activate) assert.equal(input.get('take') || 'b', result.side)
          if (link !== n) linked++
        }
        if (nearest !== n) wrong++
        if (result.report === null) absent++
        list.push([
          engine,
          table[index(n / 60)].name,
          pass,
          add,
          n,
          (result.clock * 60).toFixed(5),
          result.report ?? '-',
          nearest,
          mae.toFixed(5),
          (next - mae).toFixed(5),
          link,
          ...(activate ? [passive, result.side] : []),
        ])
      }
      console.log(
        engine,
        b.version(),
        add,
        pass,
        ids.length,
        'picture',
        wrong,
        'link',
        linked,
        'no callback',
        absent,
      )
    }
} finally {
  await b.close()
}
const output = list.map((x) => x.join('\t')).join('\n') + '\n'
if (process.argv.includes('--write')) await writeFile(path, output)
else if (process.argv.includes('--compare')) assert.equal(output, await readFile(path, 'utf8'))
