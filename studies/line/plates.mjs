/** Two matched frames per subject plus a second capture of A. The published
 * lossless files can be checked without a renderer or a second GPU.
 */
import { experiment } from './experiment.mjs'
import { edits } from './film-cut.mjs'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
const target = new URL('../../docs/orchard/frames/', import.meta.url)
const dir = new URL('../../.local/line/film/plates/', import.meta.url)
const subjects = ['title', 'contact', 'shade', 'current', 'room', 'mill']
const width = 1600,
  height = 900,
  limit = 8
const render = process.argv.includes('--render')
const args = ['-loglevel', 'error', '-nostdin', '-y', '-threads', '2']
function ff(...cmd) {
  const status = spawnSync('ffmpeg', [...args, ...cmd], { maxBuffer: width * height * 5 })
  if (status.error) throw status.error
  assert.equal(status.status, 0, status.stderr.toString())
  return status.stdout
}
function rgb(path) {
  const a = ff(
    '-i',
    fileURLToPath(path),
    '-frames:v',
    '1',
    '-pix_fmt',
    'rgb24',
    '-f',
    'rawvideo',
    'pipe:1',
  )
  assert.equal(a.length, width * height * 3)
  return a
}
function measure(a, b) {
  let sum = 0,
    changed = 0,
    peak = 0
  const count = a.length / 3
  for (let n = 0; n < a.length; n += 3) {
    const d = Math.max(
      Math.abs(a[n] - b[n]),
      Math.abs(a[n + 1] - b[n + 1]),
      Math.abs(a[n + 2] - b[n + 2]),
    )
    changed += d >= limit
    sum += d
    peak = Math.max(d, peak)
  }
  return { changed, count, peak, meanPeak: Math.round((sum * 1e4) / count) / 1e4 }
}
if (render) {
  await mkdir(dir, { recursive: true })
  await mkdir(target, { recursive: true })
  await experiment(
    'film-stage.js',
    async (p) => {
      await p.waitForFunction(() => window.failure || window.photo, null, { timeout: 45000 })
      assert.ok(!(await p.evaluate(() => window.failure)))
      for (const name of subjects) {
        const { frames } = edits.find((e) => e.name === name)
        const f = name === 'title' ? 189 : name === 'mill' ? 132 : frames / 2
        let control
        for (const key of ['on', 'off', 'check']) {
          const png = new URL(name + '-' + key + '.png', dir)
          const data = await p.evaluate(
            (opts) => {
              window.clearFrames()
              return window.photo(opts)
            },
            { name, f, on: key !== 'off', samples: 64, shutter: 0 },
          )
          await writeFile(png, Buffer.from(data.split(',')[1], 'base64'))
          const source = rgb(png)
          if (key === 'check') {
            const diff = measure(control, source)
            console.log(name, 'repeat', diff)
            assert.equal(diff.changed, 0)
            continue
          }
          if (key === 'on') control = source
          const path = new URL(name + '-' + key + '.webp', target)
          ff(
            '-i',
            fileURLToPath(png),
            '-frames:v',
            '1',
            '-c:v',
            'libwebp',
            '-pix_fmt',
            'bgra',
            '-lossless',
            '1',
            '-compression_level',
            '6',
            fileURLToPath(path),
          )
          assert.ok(source.equals(rgb(path)))
        }
      }
    },
    { width, height },
  )
}
if (process.argv.includes('--thumbs') || render) {
  const scaler = (file, key, w, opts = []) =>
    ff(
      ...opts,
      '-i',
      fileURLToPath(file),
      '-vf',
      'scale=' + w + ':-2:flags=lanczos',
      '-frames:v',
      '1',
      '-c:v',
      'libwebp',
      '-quality',
      '86',
      fileURLToPath(new URL('../' + key + '.webp', target)),
    )
  for (const name of subjects) scaler(new URL(name + '-on.webp', target), name, 256)
  if (process.argv.includes('--thumbs'))
    scaler(new URL('../film.mp4', target), 'crossing', 1280, ['-ss', '1.65'])
}
const output = { width, height, limit, frames: {} }
for (const name of subjects) {
  const [a, b] = ['on', 'off'].map((k) => rgb(new URL(name + '-' + k + '.webp', target)))
  const result = measure(a, b)
  assert.ok(result.changed > 0 && result.changed < result.count)
  output.frames[name] = result
  console.log(
    name,
    result.changed,
    ((100 * result.changed) / result.count).toFixed(1),
    result.peak,
    result.meanPeak,
  )
}
const json = new URL('../changes.json', target)
if (render) await writeFile(json, JSON.stringify(output, null, 2) + '\n')
else assert.deepEqual(output, JSON.parse(await readFile(json)))
