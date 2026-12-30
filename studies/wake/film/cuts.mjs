// Identify the side of an edit from the whole picture, without reading the ink.
import { execFileSync } from 'node:child_process'
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { frames, cuts, cue, scores } from './timeline.mjs'
import { openBrowser, engine } from '../../../tests/engines.mjs'
const list = [
  [
    'edition',
    'pass',
    'cut',
    'wanted',
    'clock',
    'cursor',
    'picture',
    'error',
    'other',
    'test',
    'sceneTime',
    'matchesCursor',
  ],
]
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const table = scores()
const w = 96,
  h = 54,
  area = w * h
const file = new URL(
  (process.argv.includes('--settle') ? 'settled-cuts-' : 'cuts-') + engine + '.tsv',
  import.meta.url,
)
const b = await openBrowser({ channel: 'chromium' })
try {
  for (const lang of ['en', 'ko']) {
    const source = execFileSync(
      'ffmpeg',
      [
        '-v',
        'error',
        '-i',
        'docs/media/wake/wake' + (lang === 'ko' ? '.ko' : '') + '.mp4',
        '-vf',
        'scale=96:54:flags=area,format=gray',
        '-f',
        'rawvideo',
        'pipe:1',
      ],
      { windowsHide: true, maxBuffer: 14 << 20 },
    )
    assert.equal(source.length, frames * area)
    const p = await b.newPage({ viewport: { width: lang === 'ko' ? 390 : 1280, height: 800 } })
    await p.goto(new URL('wake/watch.html#' + lang, base).href, { waitUntil: 'domcontentloaded' })
    await p.waitForFunction(() => document.getElementById('film').readyState >= 1)
    await p.evaluate(
      ({ w, h }) => {
        const v = document.getElementById('film')
        const bar = document.getElementById('position')
        const c = document.createElement('canvas')
        // Many canvas implementations expose only bilinear filtering for video.
        // Sample a 4x larger image and average the 4 by 4 patches here.
        c.width = w * 4
        c.height = h * 4
        const g = c.getContext('2d', { willReadFrequently: true })
        const tick = () => new Promise((r) => requestAnimationFrame(r))
        window.readChapter = async (n) => {
          bar.value = n
          bar.dispatchEvent(new Event('input'))
          let waited = 0
          while (v.hasAttribute('aria-busy') || v.seeking || v.readyState < 2) {
            if (++waited > 240) throw Error('Unsettled video')
            await tick()
          }
          await tick()
          await tick()
          await tick()
          g.clearRect(0, 0, c.width, c.height)
          g.drawImage(v, 0, 0, c.width, c.height)
          const data = g.getImageData(0, 0, c.width, c.height).data
          const bins = new Float64Array(w * h)
          for (let y = 0, i = 0; y < c.height; y++)
            for (let x = 0; x < c.width; x++, i += 4) {
              if (data[i + 3] < 250) throw Error('Incomplete frame')
              bins[(y >> 2) * w + (x >> 2)] +=
                (data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722) / 16
            }
          const url = new URLSearchParams(document.getElementById('a').hash.slice(1))
          return {
            gray: Array.from(bins, Math.round),
            cursor: +bar.value,
            clock: v.currentTime * 60,
            key: url.get('test') || 'water',
            time: +url.get('t'),
          }
        }
      },
      { w, h },
    )
    const probes = cuts.slice(1).flatMap((c) => [-3, -2, -1, 0, 1, 2].map((j) => [c, c + j]))
    for (const pass of ['up', 'down']) {
      let lost = 0,
        wrong = 0,
        disagree = 0,
        slip = 0,
        min = Infinity
      for (const [cut, n] of pass === 'up' ? probes : [...probes].reverse()) {
        const a = await p.evaluate((k) => window.readChapter(k), n)
        function error(k) {
          let e = 0
          for (let j = 0; j < area; j++) e += Math.abs(a.gray[j] - source[k * area + j])
          return e / area
        }
        function best(i) {
          return Math.min(...Array.from({ length: 9 }, (_, j) => error(i + j)))
        }
        const pre = best(cut - 9),
          post = best(cut)
        const before = pre < post
        assert.notEqual(pre, post)
        const q = cue(a.cursor, table)
        const t = q.title ? q.time : q.deck.frame(q.time, true).t
        const match = a.key === (q.name || 'water') && Math.abs(t - a.time) < 1e-9
        if (!match) disagree++
        if (n !== a.cursor) slip++
        if (n < cut !== before) lost++
        if (a.cursor < cut !== before) wrong++
        min = Math.min(min, Math.abs(pre - post))
        list.push([
          lang,
          pass,
          cut,
          n,
          a.clock.toFixed(5),
          a.cursor,
          before ? 'pre' : 'post',
          Math.min(pre, post).toFixed(5),
          Math.max(pre, post).toFixed(5),
          a.key,
          a.time.toFixed(7),
          +match,
        ])
      }
      console.log(b.version(), lang, pass, { targets: probes.length, lost, wrong, slip, disagree, min })
    }
    await p.close()
  }
} finally {
  await b.close()
}
if (process.argv.includes('--write'))
  await writeFile(file, list.map((r) => r.join('\t')).join('\n') + '\n')
