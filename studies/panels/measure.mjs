// Read displacements from Wake's transforms before rendering. A run is one
// viewing condition. A case is one prescribed alternative to the clean frame.
import { createTrial, contact, length } from '../../web/wake/motion.mjs'
import { lens, xyz } from '../../web/wake/space.mjs'
import { sectionScale } from '../../web/wake/section.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const cases = [
  'clean',
  'label',
  'time',
  'place',
  'body',
  'eye',
  'endpoint',
  'tangent',
  'rig',
  'frame',
  'shift',
]
const tests = [
  ['whole', 'shot'],
  ['center', 'shot'],
  ['landmark', 'shot'],
  ['station', 'shot'],
  ['lateral', 'side'],
  ['vertical', 'side'],
  ['tilt', 'side'],
  ['waterline', 'side'],
  ['tripod-x', 'lock'],
  ['tripod-lamp', 'lock'],
  ['tripod-tilt', 'lock'],
  ['tripod-water', 'lock'],
  ['flat-whole', 'flat'],
  ['flat-center', 'flat'],
  ['flat-tilt', 'flat'],
  ['flat-water', 'flat'],
]
const allCases = cases.concat('compound')
const extended = [...tests, ['stopped', 'park'], ['behind', 'trace']]
// The pilot used the scene's composition offset. Record every decision
// that changes when the tripod really looks at world X = 0 as specified.
const aimChanges = [['px', 'run', 'test', 'case', 'pilot', 'centered'].join('\t')]
const times = [0.13, 0.37, 0.94, 1.81, 2.27, 3.73, 5.45, 7.04]
function geometry(shot, previous, variant) {
  const { t, pose, camera, sea, driven } = shot
  const x = pose.p[0],
    old = previous.pose.p[0]
  const move = (p) => ({ ...pose, p })
  const y = (v) => move([x, v, 0])
  const height = (x, t) => {
    const q = sea.at(x, 0, t)
    assert.ok(q.ok)
    return q.y
  }
  const opts = {
    clean: [],
    label: [shot.other],
    compound: [shot.other, previous.camera],
    time: [y(height(x, previous.t))],
    place: [y(height(old, t))],
    body: [previous.pose],
    eye: [pose, previous.camera],
    endpoint: [pose, driven.a],
    tangent: [contact(sea, t, x, { radius: 0, gain: 0.34 }).pose],
    rig: [previous.pose, previous.camera],
    frame: [previous.pose, previous.camera, previous.t],
    shift: [move([x + 0.08, pose.p[1], 0]), camera + 0.08],
  }
  const [q = pose, c = camera, time = t] = opts[variant]
  return {
    c,
    b: q.p,
    l: xyz(q, [0, 1.142, 0]),
    post: [0.8, 0.65, -2],
    water: [0, height(0, time), 0],
    gap: q.p[1] - height(q.p[0], time),
  }
}
function readings(w, h, a, b, offset) {
  const vec = ([x, y], [u, v]) => [x - u, y - v]
  const delta = (p, q) => Math.hypot(...vec(p, q))
  function projection(state, tripod) {
    const view = tripod ? lens(w, h, 0, { distance: 6.7, azimuth: -0.8, offset }) : lens(w, h, state.c)
    const p = view.project
    const base = p(state.b),
      lamp = p(state.l)
    return { base, lamp, tilt: vec(lamp, base), landmark: p(state.post), water: p(state.water) }
  }
  const p = projection(a, false),
    q = projection(b, false),
    i = projection(a, true),
    j = projection(b, true)
  const { px } = sectionScale(w, h)
  const sideX = (s) => s.b[0] - s.c
  const center = delta(p.base, q.base)
  return {
    full: [
      Math.max(center, delta(p.lamp, q.lamp)),
      center,
      delta(p.landmark, q.landmark),
      delta(p.water, q.water),
      px * Math.abs(sideX(a) - sideX(b)),
      px * Math.abs(a.b[1] - b.b[1]),
      px * delta(vec(a.l, a.b), vec(b.l, b.b)),
      px * Math.abs(a.gap - b.gap),
      Math.abs(i.base[0] - j.base[0]),
      delta(i.lamp, j.lamp),
      delta(i.tilt, j.tilt),
      Math.abs(i.water[1] - j.water[1]),
    ],
    flat: [
      Math.max(center, delta(p.lamp, q.lamp)),
      center,
      delta(p.tilt, q.tilt),
      delta(p.water, q.water),
    ],
  }
}

function measure(w, h, rate, s, angle, shift, offset = 0) {
  const runs = [
    createTrial({ trial: 'camera', rate, s, angle }),
    createTrial({ trial: 'camera', rate, s: 0, angle: 0 }),
  ]
  const result = extended.map(() => allCases.map(() => 0))
  const { px } = sectionScale(w, h)
  for (const time of times) {
    const tick = Math.round((time + shift) * rate)
    const frames = runs.map((run) => {
      const now = run.sample(tick / rate)
      const prev = run.sample(((tick + length * rate - 1) % (length * rate)) / rate)
      return allCases.map((v) => geometry(now, prev, v))
    })
    const parked = (t) => {
      const step = runs[0].sample(t)
      return { ...step, ...contact(step.sea, step.t, 0) }
    }
    const stationary = parked(tick / rate)
    const prior = parked(((tick + length * rate - 1) % (length * rate)) / rate)
    for (let k = 0; k < allCases.length; k++) {
      const full = readings(w, h, frames[0][0], frames[0][k], offset).full
      const flat = readings(w, h, frames[1][0], frames[1][k]).flat
      const locked = geometry(stationary, prior, allCases[k])
      const stopped = px * Math.abs(locked.b[1] - stationary.pose.p[1])
      const behind = time === times[2] ? px * Math.max(0, frames[0][0].c - frames[0][k].c) : 0
      const fresh = full.concat(flat, [stopped, behind])
      assert.equal(fresh.length, extended.length)
      for (let j = 0; j < extended.length; j++) {
        assert.ok(Number.isFinite(fresh[j]) && fresh[j] >= 0)
        result[j][k] = Math.max(result[j][k], fresh[j])
      }
    }
  }
  for (const row of result) assert.equal(row[0], 0)
  return result
}

const line = (fields) => fields.join('\t')
const arms = [[1030, 726, 24, 65, 0, 0]]
for (const [w, h] of [
  [390, 347],
  [1376, 612],
])
  for (const hz of [12, 30, 60])
    for (const s of [17, 54, 86]) for (const angle of [0, 60]) arms.push([w, h, hz, s, angle, 0.071])
const header = ['test', 'family', ...cases]
const extra = [line(['run', ...header, 'compound'])]
const sample = [line(header)],
  rows = [line(['run', 'width', 'height', 'hz', 's', 'angle', 'offset', ...header])]
for (const [id, args] of arms.entries()) {
  const scores = measure(...args)
  const pilot = measure(...args, 0.27)
  for (const [j, values] of scores.entries()) {
    for (let c = 0; c < values.length; c++) {
      const q = pilot[j][c].toFixed(8),
        r = values[c].toFixed(8)
      for (const px of [1, 2, 4])
        if (Number(q) > px !== Number(r) > px) {
          aimChanges.push(line([px, id, extended[j][0], allCases[c], q, r]))
        }
    }
    // Publish the continuous measurement first. These decimal values define
    // the threshold comparisons in the independently checked table.
    extra.push(line([id, ...extended[j], ...values.map((v) => v.toFixed(8))]))
    if (j >= tests.length) continue
    const fields = values.slice(0, cases.length).map((v) => v.toFixed(8))
    rows.push(line([id, ...args, ...tests[j], ...fields]))
    if (!id) sample.push(line([...tests[j], ...fields.map((x) => (Number(x) > 2 ? 1 : 0))]))
  }
}
for (const [file, entries] of [
  ['aim.tsv', aimChanges],
  ['observed.tsv', rows],
  ['follow-up.tsv', extra],
  ['../../skills/realism-lab/scripts/distinguish.tsv', sample],
]) {
  const path = new URL(file, import.meta.url)
  const data = entries.join('\n') + '\n'
  if (process.argv.includes('--write')) await writeFile(path, data)
  else assert.equal(data, await readFile(path, 'utf8'))
}
console.log(
  'Captured',
  arms.length,
  'shot conditions,',
  tests.length,
  'checks and',
  cases.length,
  'cases',
)
