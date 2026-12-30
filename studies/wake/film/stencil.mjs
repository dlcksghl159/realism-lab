// Reduce the English MP4's existing printed numbers to a binary reference.
// Nothing is embedded in the pixels. Check against both encodes.
import { execFileSync } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { frames, cue, scores } from './timeline.mjs'
import { left, top, w, h, stencil, recognizer } from '../../../web/wake/ink.mjs'
const base = new URL('../../../web/wake/ink.txt', import.meta.url)
const source = (key) =>
  execFileSync(
    'ffmpeg',
    [
      '-v',
      'error',
      '-i',
      'docs/media/wake/' + key + '.mp4',
      '-vf',
      'crop=' + [w, h, left, top].join(':') + ',format=gray',
      '-f',
      'rawvideo',
      'pipe:1',
    ],
    { maxBuffer: 8 << 20, windowsHide: true },
  )
const define = (a, i, f = 1, b = 0) => stencil((x, y) => a[i * w * h + y * w + x] * f + b)
const table = scores()
const stamps = Array.from({ length: frames }, (_, i) => {
  const q = cue(i, table)
  if (q.title) return null
  return [q.i, q.name === 'camera' ? Math.round(q.time * 12) : q.time].join('/')
})
const en = source('wake'),
  ko = source('wake.ko')
const records = []
for (let i = 240; i < 1680; ) {
  let j = i + 1
  while (stamps[i] === stamps[j]) j++
  records.push(j - i, ...define(en, i))
  i = j
}
const archive = Buffer.from(records).toString('base64')
const pilot = process.argv.includes('--pilot')
const decoder = recognizer(archive, pilot ? 10 : 8)
const results = [['edition', 'luma', 'interval', 'checks', 'mistakes', 'unknown', 'maxDiff', 'gap']]
for (const [k, src] of [
  ['en', en],
  ['ko', ko],
]) {
  assert.equal(src.length, w * h * frames)
  for (const [mode, gain, bias] of [
    ['original', 1, 0],
    ['limited', 219 / 255, 16],
  ]) {
    for (const kind of ['numbers', 'titles']) {
      let count = 0,
        wrong = 0,
        missed = 0,
        max = 0,
        margin = Infinity
      for (let n = 0; n < frames; n++) {
        const visible = stamps[n] !== null
        if (visible !== (kind === 'numbers')) continue
        const mask = define(src, n, gain, bias)
        for (const offset of [-4, -2, -1, 0, 1, 2, 4]) {
          const near = n + offset
          // A distant title has no readable clock in the search window.
          if (near < 228 || near >= 1692) continue
          const { match, distance, margin: gap } = decoder(mask, near)
          if (visible && match === null) missed++
          else if (match !== null && stamps[match] !== stamps[n]) wrong++
          count++
          if (Number.isFinite(distance)) max = Math.max(max, distance)
          margin = Math.min(margin, gap)
        }
      }
      const row = [k, mode, kind, count, wrong, missed, max, margin]
      results.push(row)
      console.log(row.join(' '))
      assert.equal(wrong, 0)
      if (!process.argv.includes('--pilot')) assert.equal(missed, 0)
    }
  }
}
const report = results.map((r) => r.join('\t')).join('\n') + '\n'
const path = new URL('stencil.tsv', import.meta.url)
if (process.argv.includes('--pilot')) {
  await writeFile(new URL('stencil-pilot.tsv', import.meta.url), report)
} else if (process.argv.includes('--write')) {
  await writeFile(path, report)
  await writeFile(base, archive + '\n')
} else {
  assert.equal(await readFile(path, 'utf8'), report)
  assert.equal((await readFile(base, 'utf8')).trim(), archive)
}
