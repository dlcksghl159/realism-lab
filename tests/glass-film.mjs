/** Link every exposure to its actual simulation clock. No browser required. */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { attempts, cuts, at, pose } from '../studies/threshold/film/edit.mjs'
import { score, duration, onScreen } from '../studies/threshold/film/foley.mjs'
import { readHash } from '../web/glass/session.mjs'
import { plan, cut, GATE, START, END } from '../web/glass/motion.mjs'
import {
  frameAt,
  frames,
  fps,
  position,
  stamp,
  seekTime,
  parse,
  link,
  subtitles,
  starts,
  slot,
} from '../web/glass/film/time.mjs'
const words = JSON.parse(await readFile(new URL('../web/glass/film/words.json', import.meta.url)))
const tags = Object.keys(words)
assert.equal(duration, 26)
assert.equal(fps, 30)
assert.equal(frames, 780)
assert.equal(tags.length, 9)
assert.deepEqual(cuts, [0, 60, 126, 207, 276, 372, 510, 594, 672, 780])
assert.deepEqual(subtitles, [0, 60, 126, 189, 276, 372, 420, 510, 594, 672, 780])
assert.deepEqual(starts, [0, 126, 276, 372, 510, 594])
assert.deepEqual(parse('#constructor/780', words), { tag: 'en', frame: 0 })
assert.deepEqual(parse('#ko/-5', words), { tag: 'ko', frame: 0 })
assert.equal(stamp(779), '00:25.97')
assert.equal(stamp(0), '00:00.00')
assert.equal(frameAt(26.02133), 779)
assert.equal(frameAt(-0.003), 0)
const near = (a, b, tol = 1e-10) => assert(Math.abs(a - b) < tol, String(a) + ' vs ' + b)
// Independent time endpoints from the shot list. The two overhead views
// run at different rates, and the third diagram keeps both clocks.
const extents = [
  [-2.5, -1.95],
  [-1.95, -1.46],
  [-1.46, -0.38],
  [-0.38, -0.134],
  [-0.91, -0.12280767370946],
  null,
  [-0.92, 0.138],
  [0.138, 1.38],
  [1.38, 3],
]
const closest = [-0.12280767370946286, -0.12936724961455454]
const gaps = [-0.000417823146684, 0.0009167142240346]
for (const [j, a] of attempts.entries()) {
  assert.equal(a.ticks, 37 + j)
  near(a.at, closest[j])
  near(a.gap, gaps[j])
  const [x, z] = plan(a.at, a.press)[0]
  near(z, 0)
  near(x + GATE, gaps[j])
  near(cut(a.at, a.press).gap, gaps[j])
}
const smooth = (t) => t * t * (3 - 2 * t)
let links = 0,
  exposures = 0,
  wrong = 0,
  separate = 0,
  worst = 0,
  simpleGap = 0
let passage = Infinity
for (let f = 0; f < frames; f++) {
  const n = cuts.findLastIndex((k) => k <= f)
  const u = (f + 0.5 - cuts[n]) / (cuts[n + 1] - cuts[n])
  const p = pose(f + 0.5),
    positions = position(f)
  assert.equal(n, p.i)
  assert.equal(frameAt(seekTime(f)), f)
  assert.equal(frameAt(f / fps, true), f)
  assert(slot(subtitles, f) >= 0 && slot(subtitles, f) < 10)
  assert.equal(onScreen(f), n !== 5)
  assert.equal(positions.length, 1 + Number(n === 5))
  const physical = n <= 3 || n >= 7
  if (physical) {
    let sum = 0
    for (let i = 0; i < 32; i++) {
      const ray = at(f, i, 32)
      assert.equal(ray.name, p.name)
      assert(Math.hypot(ray.dx, ray.dy) < p.radius)
      assert(ray.frame >= f && ray.frame < f + 1)
      sum += ray.frame / 32
      exposures++
      if (n === 8 && Math.abs(ray.eye[2]) < 0.045) {
        const [x, y] = ray.eye
        passage = Math.min(passage, GATE - Math.abs(x) - p.radius, 2.2 - y - p.radius)
      }
    }
    near(sum, f + 0.5)
  }
  for (const [branch, s] of positions.entries()) {
    const j = n === 5 ? branch : Number(n >= 6)
    const cmd = -(37 + j) / 60
    const span = extents[n]
    const t =
      n === 5
        ? closest[j] - 0.003 * (1 - smooth(Math.min(1, u / 0.348)))
        : span[0] + (span[1] - span[0]) * (n === 4 ? smooth(Math.min(1, u * 1.32)) : u)
    near(s.t, t)
    if (n !== 5) near(p.t, s.t)
    assert.equal(s.press, cmd)
    assert.equal(s.view, physical ? 'ride' : 'plan')
    const bad = START + ((END - START) * (f + 0.5)) / frames
    const gap = cut(bad, cmd)?.gap
    if (Math.abs(t - bad) > 1 / 60) wrong++
    if (n === 5 && (gap === undefined || Math.abs(gap - cut(t, cmd).gap) > 0.0001)) simpleGap++
    worst = Math.max(worst, Math.abs(t - bad))
    if (n === 5) separate++
    for (const tag of tags) {
      assert.deepEqual(parse('#' + tag + '/' + f, words), { tag, frame: f })
      const url = link(s, tag)
      assert(url.startsWith('./#' + tag + '&'))
      assert.deepEqual(readHash(url.slice(2), tags), { s, lang: tag })
      links++
    }
  }
}
assert(passage > 0.1 && passage < 0.25)
assert.equal(separate, 276)
assert.equal(links, 8262)
assert(wrong > 750 && simpleGap > 200)
// Use the independently extracted cart, including both ends of each lug.
const section = (await readFile(new URL('../studies/rolling/section.tsv', import.meta.url), 'utf8'))
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((s) => s.split('\t').map(Number))
assert.equal(section.length, 46)
const perimeter = section.reduce((sum, [y, z], i) => {
  const [v, w] = section[(i + 1) % section.length]
  return sum + Math.hypot(v - y, w - z)
}, 0)
const sound = score()
assert.equal(sound.length, 165)
const counts = {}
for (const [i, row] of sound.entries()) {
  const { at, type, t } = row
  assert(at >= 0 && at < duration && (i === 0 || sound[i - 1].at <= at))
  counts[type] = (counts[type] || 0) + 1
  if (t === undefined) continue
  const p = pose(fps * at)
  near(p.t, t)
  assert.equal(p.i, row.i)
  if (type === 'lever') near(t, p.press)
  if (type === 'catch') near(t, p.press + 1)
  if (type === 'joint') near(row.z - p.t, (row.j + 0.5) * 0.32)
  if (type === 'lug') near(((p.t - START) * 23) / perimeter, row.j + 0.5)
}
assert.deepEqual(counts, {
  joint: 45,
  lug: 110,
  lever: 3,
  marker: 2,
  stop: 1,
  slide: 1,
  read: 1,
  pass: 1,
  catch: 1,
})
console.log({ links, exposures, passage, wrong, worst, simpleGap, counts })
