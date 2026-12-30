/** Measure decoded pictures separately from the transport's own time.
 * Run against a local copy of docs, with FFmpeg on PATH.
 */
import { spawnSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { openBrowser, engine } from '../../../tests/engines.mjs'
import { fps, cuts, frames } from './edit.mjs'
import { stamp } from '../../../web/glass/film/time.mjs'
export const anchors = [
  ...new Set([
    0,
    frames - 1,
    30,
    116,
    151,
    246,
    334,
    408,
    490,
    532,
    628,
    720,
    ...cuts.slice(1, -1).flatMap((i) => [i - 1, i, i + 1]),
  ]),
].sort((a, b) => a - b)
const address = new URL('glass/film.html#en', process.env.LAB_URL || 'http://127.0.0.1:4178/')
const args = process.argv.slice(2)
const force = args.find((n) => n === 'mp4' || n === 'webm')
const record = args.includes('--record')
const order = args.includes('--reverse') ? 'back' : 'forward'
const size = 80 * 45
function reference(ext) {
  const file = process.env.LAB_VIDEO_DIR
    ? resolve(process.env.LAB_VIDEO_DIR, 'glasshouse.' + ext)
    : fileURLToPath(new URL('../../../docs/media/glass/glasshouse.' + ext, import.meta.url))
  const { status, stdout, stderr } = spawnSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-i',
      file,
      '-an',
      '-vf',
      'scale=80:45:flags=area,format=gray',
      '-pix_fmt',
      'gray',
      '-f',
      'rawvideo',
      'pipe:1',
    ],
    { maxBuffer: size * frames + 65536 },
  )
  assert.equal(status, 0, stderr?.toString())
  assert.equal(stdout.length, frames * size)
  return stdout
}
function delta(bytes, i, read) {
  let area = 0
  for (let k = 0; k < size; k++) {
    const a = bytes[i * size + k],
      b = read[k]
    area += (a - b) * (a - b)
  }
  return Math.sqrt(area / size)
}
async function measure(p, f) {
  return p.evaluate(async (frame) => {
    const movie = document.getElementById('video')
    const input = document.getElementById('seek')
    let recent = null,
      job
    if (movie.requestVideoFrameCallback)
      job = movie.requestVideoFrameCallback((t, m) => {
        recent = m.mediaTime
      })
    const jump = new Promise((resolve, reject) => {
      const limit = setTimeout(() => reject(Error('seek timeout ' + frame)), 12000)
      movie.addEventListener(
        'seeked',
        () => {
          clearTimeout(limit)
          resolve()
        },
        { once: true },
      )
    })
    input.value = frame
    input.dispatchEvent(new Event('input'))
    await jump
    // Let the compositor present a paused picture before reading it.
    await new Promise((done) =>
      requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done))),
    )
    if (job !== undefined) movie.cancelVideoFrameCallback(job)
    const c = document.createElement('canvas')
    // Some media backends expose the display size here. Normalize the
    // uncropped picture to the coded dimensions before measuring it.
    c.width = 1280
    c.height = 720
    const g = c.getContext('2d')
    g.drawImage(movie, 0, 0, c.width, c.height)
    const rgba = g.getImageData(0, 0, 1280, 720).data
    const means = new Float32Array(80 * 45)
    let k = 0
    for (let y = 0; y < 720; y++)
      for (let x = 0; x < 1280; x++, k += 4) {
        means[(y >> 4) * 80 + (x >> 4)] +=
          (0.2126 * rgba[k] + 0.7152 * rgba[k + 1] + 0.0722 * rgba[k + 2]) / 256
      }
    return {
      recent,
      clock: movie.currentTime,
      cursor: +input.value,
      stamp: document.getElementById('time').value,
      means: Array.from(means),
    }
  }, f)
}
const browser = await openBrowser({ channel: 'chromium' })
try {
  const p = await browser.newPage({ viewport: { width: 1208, height: 820 } })
  await p.goto(address.href, { waitUntil: 'domcontentloaded' })
  if (force)
    await p.locator('#video').evaluate((el, format) => {
      el.src = Array.from(el.querySelectorAll('source')).find((s) => s.src.endsWith('.' + format)).src
      el.load()
    }, force)
  await p.waitForFunction(
    () => document.body.dataset.ready && document.getElementById('video').readyState >= 1,
    undefined,
    { timeout: 12000 },
  )
  const url = await p.locator('#video').evaluate((el) => el.currentSrc)
  const ext = url.split('.').at(-1)
  console.log(engine, browser.version(), order, ext)
  assert(['mp4', 'webm'].includes(ext))
  if (force) assert.equal(ext, force)
  const bytes = reference(ext)
  const rows = []
  for (const frame of order === 'forward' ? anchors : [...anchors].reverse()) {
    const m = await measure(p, frame)
    const diffs = Array.from({ length: frames }, (_, n) => delta(bytes, n, m.means))
    const best = Math.min(...diffs)
    const ties = diffs.flatMap((d, n) => (d === best ? [n] : []))
    const shot = cuts.findLastIndex((k) => k <= frame)
    const correct = ties.every((n) => n >= cuts[shot] && n < cuts[shot + 1])
    const first = ties[0],
      last = ties.at(-1)
    const callback = m.recent === null ? null : Math.round(m.recent * fps)
    const row = {
      frame,
      cursor: m.cursor,
      stamp_ok: +(m.stamp === stamp(frame)),
      clock: m.clock.toFixed(5),
      callback: callback ?? '-',
      first,
      last,
      ties: ties.length,
      hit: +ties.includes(frame),
      shot_ok: +correct,
      requested_rms: diffs[frame].toFixed(4),
      best_rms: best.toFixed(4),
    }
    if (!row.hit || row.cursor !== frame || !correct || !row.stamp_ok) console.log(row)
    rows.push(row)
  }
  const by = (k) => rows.filter((r) => r[k]).length
  console.log({
    probes: rows.length,
    hit: by('hit'),
    shot: by('shot_ok'),
    ties: rows.filter((r) => r.ties > 1).length,
  })
  if (record) {
    assert(!process.env.LAB_VIDEO_DIR, 'Only archive the files in docs')
    const content =
      [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))].map((a) => a.join('\t')).join('\n') +
      '\n'
    await writeFile(
      new URL('./' + engine + '-' + ext + '-' + order + '.tsv', import.meta.url),
      content,
      { flag: 'wx' },
    )
  }
} finally {
  await browser.close()
}
