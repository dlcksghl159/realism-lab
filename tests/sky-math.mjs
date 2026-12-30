/** Check the playable camera against recorded measurements and independent manual bearings. */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { initial, underCover, solve, share, restore, occluded, photoStatus } from '../web/sky/scope.mjs'
import { firstTick, lastTick, fits } from '../web/sky/rig.mjs'
const languages = ['en', 'ko', 'pt-BR']
function data(path) {
  const [keys, ...rows] = readFileSync(new URL('../studies/' + path + '.tsv', import.meta.url), 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((line) => line.split('\t'))
  return rows.map((values) => Object.fromEntries(keys.map((k, i) => [k, values[i]])))
}
function roundtrip(settings) {
  for (const lang of languages)
    assert.deepEqual(restore(share(lang, settings), languages), { lang, settings })
}
function close(x, y) {
  if (x === null) assert.equal(y, '-')
  else assert(Math.abs(x - Number(y)) < 5.1e-11, x + ' vs ' + y)
}
const delayOf = { primary: 21, early: 12, late: 30 }
const stored = data('presets/shots').filter((row) => row.condition in delayOf)
const roofs = data('awning/shots')
const rays = data('awning/rays')
assert.equal(stored.length, 288)
assert.equal(roofs.length, 192)
assert.equal(rays.length, 528)
const seen = new Set()
let n = 0
for (const row of stored) {
  const flight = ['crane', 'vine', 'tide'].indexOf(row.scene)
  const { word, edit } = row
  const delay = delayOf[row.condition]
  const s = { ...initial(), flight, word, edit, delay, tick: delay }
  const trace = solve(s)
  for (const [key, x] of Object.entries(trace.result)) close(x, row[key])
  assert.equal(trace.absent.length, delay + 1)
  assert.equal(trace.absent.filter(Boolean).length, +row.lost)
  assert.equal(trace.at(delay), trace.photo)
  assert.equal(trace.frames.length, lastTick - firstTick + 1)
  assert.equal(trace.photo.visible, +row.shownAtPhoto)
  assert.equal(trace.pressed.eligible.map(Number).join(''), row.inViewAtPress)
  for (const roof of [true, false]) {
    roundtrip({ ...s, roof })
    const status = photoStatus(trace, roof)
    const target = trace.result.target
    const p = trace.photo.projected[target]
    if (delay === 21) {
      const entry = roofs.find(
        (r) =>
          +r.flight === flight &&
          r.word === word &&
          r.camera === edit &&
          r.town === (roof ? 'long' : 'short'),
      )
      assert(entry && !seen.has(entry))
      seen.add(entry)
      assert.equal(+entry.mark, target)
      assert.equal(+entry.without, +row.lost)
      assert.equal(+entry.hit, +row.hit)
      assert.equal(+(status === 'center'), +entry.hit - +entry.blockedHit)
      const ray = rays.find(
        (r) =>
          +r.flight === flight &&
          +r.height === trace.photo.view.eye[1] &&
          +r.tick === delay &&
          +r.id === target,
      )
      if (ray) assert.equal(status === 'hiddenCenter', fits(p) && ray[entry.town + 'Face'] >= 0)
    }
    n++
  }
}
assert.equal(seen.size, roofs.length)
let blocked = 0
const traces = new Map()
for (const { flight, height, tick, id, longFace, shortFace } of rays) {
  const key = [flight, height].join()
  if (!traces.has(key))
    traces.set(key, solve({ ...initial(), flight: +flight, word: height === '2' ? '0000' : '0010' }))
  const shot = traces.get(key).at(+tick)
  assert.equal(shot.view.eye[1], +height)
  const args = [shot.view.eye, shot.points[+id]]
  const a = occluded(...args, true),
    b = occluded(...args, false)
  assert.equal(a, longFace >= 0)
  assert.equal(b, shortFace >= 0)
  blocked += a
}
assert.equal(blocked, 44)
assert.equal(photoStatus(solve(initial()), false), 'miss')
assert.equal(photoStatus(solve(underCover()), true), 'hiddenCenter')
assert.equal(photoStatus(solve(underCover()), false), 'center')
const locked = solve({ ...initial(), edit: 'reserve' })
assert.equal(photoStatus(locked, false), 'center')
assert.equal(locked.result.lost, 10)
assert.deepEqual(restore('#unknown/7/no/location/0/8/22/-3/245/8', languages), {
  lang: 'en',
  settings: initial(),
})
assert.equal(restore('#en/0/0011/reserve/1/12/134/76/-12/0', languages).settings.yaw, 0)

let manual = 0,
  empty = 0,
  hit = 0
for (const flight of [0, 1, 2])
  for (const delay of [12, 21, 30])
    for (const where of [0, 1, 2, 3]) {
      const word = '0' + (where >> 1) + (where % 2) + '0'
      for (const [yaw, pitch] of [
        [-38, -32],
        [42, 32],
        [0, 0],
        [29.9, 14.9],
        [-14.2, 9.6],
      ]) {
        const setup = {
          ...initial(),
          flight,
          delay,
          tick: delay,
          yaw,
          pitch,
          word,
          edit: 'manual',
          guides: false,
        }
        roundtrip(setup)
        const a = solve(setup),
          b = solve({ ...setup, word: '1' + word.slice(1, 3) + '1' })
        assert.deepEqual(a.result, b.result)
        for (const frame of a.frames.filter((f) => f.tick >= 0 && f.tick <= delay)) {
          assert.equal(frame.view.yaw, yaw)
          assert.equal(frame.view.pitch, pitch)
        }
        const mark = a.at(0)
        const candidates = mark.points
          .map((p, i) => [i, Math.hypot(...p.map((x, j) => x - mark.view.eye[j]))])
          .filter(([i]) => word[1] === '1' || fits(mark.projected[i]))
          .sort((a, b) => a[1] - b[1])
        assert.equal(a.result.target, candidates[0]?.[0] ?? -1)
        if (!candidates.length) {
          assert.equal(photoStatus(a, false), 'empty')
          empty++
        } else {
          // Reconstruct the projected bearing without the rig's matrix or vector helpers.
          const [x, y, z] = a.photo.points[a.result.target].map((v, i) => v - a.photo.view.eye[i])
          const d = Math.PI / 180
          const az = Math.atan2(x, z) - yaw * d
          const h = Math.hypot(x, z)
          const front = h * Math.cos(az)
          const depth = front * Math.cos(pitch * d) + y * Math.sin(pitch * d)
          if (depth > 0) {
            const up = y * Math.cos(pitch * d) - front * Math.sin(pitch * d)
            close(a.result.sx, 0.5 + (Math.sqrt(3) * 0.5 * h * Math.sin(az)) / depth)
            close(a.result.sy, 0.5 - (((Math.sqrt(3) * 8) / 9) * up) / depth)
          } else assert.equal(a.result.sx, null)
          if (photoStatus(a, false) === 'center') hit++
        }
        manual++
      }
    }
assert(empty && hit)
assert.equal(photoStatus(solve({ ...initial(), edit: 'manual', yaw: 30, pitch: 16 }), false), 'center')
console.log(
  n,
  'camera and roof combinations,',
  2 * rays.length,
  'center rays,',
  manual,
  'manual shots,',
  empty,
  'without a mark,',
  hit,
  'inside the box',
)
