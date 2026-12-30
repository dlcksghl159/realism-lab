// Chord accuracy versus drawing-buffer size. Compare only local samples,
// while counting every vertex required by the real line.
import { sectionPoints, sectionHeight, sectionScale } from './trace.mjs'
import { createTrial } from '../../web/wake/motion.mjs'
import { mix } from '../../web/wake/space.mjs'
import { readFile, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const first = [0, -0.34, 0.34]
const offsets = first.concat(Array.from({ length: 17 }, (_, j) => 0.72 * ((j + 0.37) / 17 - 0.5)))
const scans = [
  [
    'initial',
    [0, 35, 65, 90],
    [
      [320, 285],
      [390, 347],
      [780, 694],
      [1152, 728],
    ],
    0,
    true,
  ],
  [
    'further',
    [11, 42, 72, 88, 90],
    [
      [303, 281],
      [427, 345],
      [845, 661],
      [1376, 612],
    ],
    3,
    false,
  ],
]
const header = [
  'set',
  'camera',
  'width',
  'height',
  's',
  'cross',
  'rule',
  'frames',
  'vertices',
  'named_mm',
  'other_mm',
  'named_fails',
  'other_fails',
  'peak_px',
  'worst_tick',
  'probe',
  'signed_mm',
  'pilot_mm',
]
const rows = []
function estimate(scene, scale, where, levels, cache) {
  let lo = 0,
    hi = levels.length - 1
  assert.ok(where >= levels[lo] && where <= levels[hi])
  while (hi - lo > 1) {
    const j = (hi + lo) >> 1
    if (where < levels[j]) hi = j
    else lo = j
  }
  const at = (u) => {
    if (!cache.has(u)) cache.set(u, sectionHeight(scene, scale, u))
    return cache.get(u)
  }
  const a = levels[lo],
    b = levels[hi]
  assert.ok(a <= where && where <= b && a < b)
  return mix(at(a), at(b), (where - a) / (b - a))
}
function sample(series, s, angle, w, h, shots) {
  const view = sectionScale(w, h)
  const px = view.px
  const coarse = Array.from({ length: Math.floor(w / 2) + 2 }, (_, i) => i * 2)
  const fine = Array.from({ length: (w + 2) * 2 + 1 }, (_, i) => i / 2)
  const policies = ['uniform', 'named', 'local', 'fine']
  const stats = policies.map(() => ({
    vertices: 0,
    named: 0,
    other: 0,
    near: 0,
    far: 0,
    peak: 0,
    tick: 0,
    index: 0,
    sign: 0,
    pilot: '-',
  }))
  for (const [tick, scene, ys] of shots) {
    const cache = new Map()
    const center = scene.body.p[0]
    const x = offsets.map((dx) => view.mid + px * (center + dx - scene.camera))
    const line = sectionPoints(w, px, x[0])
    assert.ok(line.every((u, j) => !j || u > line[j - 1]))
    const tuned = [...new Set([...coarse, ...x.slice(0, 3)])].sort((a, b) => a - b)
    const nets = [coarse, tuned, line, fine]
    for (const [k, net] of nets.entries()) {
      const r = stats[k]
      r.vertices += net.length
      for (let j = 0; j < x.length; j++) {
        const signed = (estimate(scene, view, x[j], net, cache) - ys[j]) * 1000
        const mm = Math.abs(signed)
        if (j < 3) {
          r.named = Math.max(mm, r.named)
          r.near += Number(mm > 1)
        } else {
          r.other = Math.max(mm, r.other)
          r.far += Number(mm > 1)
        }
        if (mm > r.peak) {
          r.peak = mm
          r.tick = tick
          r.index = j
          r.sign = signed
        }
        if (tick === 800 && s === 90 && angle === 60 && j === 0) r.pilot = signed.toFixed(8)
      }
    }
  }
  for (const [k, r] of stats.entries()) {
    rows.push([
      series,
      shots[0][1].fixed ? 'B' : 'A',
      w,
      h,
      s,
      angle,
      policies[k],
      shots.length,
      r.vertices,
      r.named.toFixed(8),
      r.other.toFixed(8),
      r.near,
      r.far,
      ((r.peak * px) / 1000).toFixed(9),
      r.tick,
      r.index,
      r.sign.toFixed(8),
      r.pilot,
    ])
  }
}
const tolerance = { tolerance: 1e-13, steps: 48 }
const forward = [['s', 'angle', 'count', 'height_mm', 'label_mm', 'world_mm', 'steps', 'evaluations']]
for (const [series, strengths, shapes, offset, fixed] of scans)
  for (const s of strengths)
    for (const angle of [0, 60]) {
      const run = createTrial({ trial: 'camera', rate: 120, s, angle })
      const shots = []
      for (let f = 0; f < 120; f++) {
        const tick = f * 8 + offset
        const scene = run.sample(tick / 120, fixed)
        const ys = offsets.map((dx) => {
          const point = run.sea.at(scene.body.p[0] + dx, 0, scene.t, tolerance)
          assert.ok(point.ok)
          return point.y
        })
        shots.push([tick, scene, ys])
      }
      for (const [w, h] of shapes) sample(series, s, angle, w, h, shots)
    }
for (const [s, angle] of [
  [0, 0],
  [65, 0],
  [90, 0],
  [0, 60],
  [65, 60],
  [90, 60],
  [72, 37],
  [90, 82],
]) {
  const { sea } = createTrial({ s, angle })
  let n = 0,
    y = 0,
    uv = 0,
    xz = 0,
    steps = 0,
    evaluations = 0
  for (let i = 0; i < 61; i++)
    for (let j = 0; j < 27; j++) {
      const t = (8 * ((541 * i + j * 11) % 3247)) / 3247
      const u = -3 + i / 10,
        v = -1.3 + j / 10
      const truth = sea.label(u, v, t)
      const q = sea.at(truth.x, truth.z, t, tolerance)
      assert.ok(q.ok)
      y = Math.max(y, Math.abs(q.y - truth.y))
      uv = Math.max(uv, Math.hypot(q.u - u, q.v - v))
      xz = Math.max(xz, Math.hypot(q.x - truth.x, q.z - truth.z))
      steps = Math.max(steps, q.steps)
      evaluations += q.evaluations
      n++
    }
  assert.ok(Math.max(y, uv, xz) < 2e-12)
  forward.push([
    s,
    angle,
    n,
    ...[y, uv, xz].map((m) => (m * 1000).toExponential(3)),
    steps,
    evaluations,
  ])
}
for (const [key, table] of [
  ['chords', [header, ...rows]],
  ['forward', forward],
]) {
  const path = new URL('./' + key + '.tsv', import.meta.url)
  const data = table.map((r) => r.join('\t')).join('\n') + '\n'
  if (process.argv.includes('--write')) await writeFile(path, data)
  else assert.equal(await readFile(path, 'utf8'), data)
  console.log(key, table.length - 1, 'comparisons')
}
