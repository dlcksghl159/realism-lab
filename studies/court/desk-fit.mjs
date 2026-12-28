import assert from 'node:assert/strict'
import { Vector3, Quaternion } from 'three'
import { readFileSync, writeFileSync } from 'node:fs'
import { playableView, portraitView } from '../../web/court/bounds.js'
import { Director } from '../../web/court/lock.js'
import { readAttack } from '../../web/court/round.js'
import { Bout, handInFrame } from '../../web/court/bout.js'
import { demonstrate } from '../../web/court/demo.js'
import { dummy } from './rig-fixture.mjs'
import { controller } from './grip-input.mjs'

const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url)))
const before = read('desk-first.json')
const initial = process.argv.includes('--baseline')
const held = process.argv.includes('--extra')
const after = initial ? before : read('desk-boxes.json')
const a = dummy()
const up = new Vector3(0, 1, 0)
function markers(frame) {
  const root = new Vector3(frame.x, 0, frame.z)
  const q = new Quaternion().setFromAxisAngle(up, frame.yaw)
  a.fit(frame.pose, frame.feet, frame.flex, handInFrame(frame))
  function joint(name, x, y, z) {
    const at = a.i[name]
    return new Vector3(x, y, z)
      .applyQuaternion(a.rotations[at])
      .add(a.targets[at])
      .applyQuaternion(q)
      .add(root)
  }
  return {
    head: [joint('head', 0, 0.266, 0), joint('head', 0, 0.127, 0.12)],
    foot: ['R', 'L'].flatMap((k) => [
      joint('foot' + k, 0, -0.104, -0.052),
      joint('foot' + k, 0, -0.104, 0.163),
    ]),
    grip: [joint('sword', 0, 0, 0)],
    tip: [joint('sword', 0, 0.059, 0.926)],
    height: [root, root.clone().addScaledVector(up, 1.7)],
  }
}
function path(seed, interval = 2) {
  const play = typeof seed === 'number' ? controller(seed) : seed === 'win' ? demonstrate : () => ({})
  const g = new Bout({ target: 'rim', resist: 'firm', grasp: true, practice: typeof seed === 'number' })
  const list = []
  let next = 0,
    dt = 1
  while (g.clock.wall <= 1050) {
    if (g.clock.wall === next) {
      let phase = readAttack(g)
      if (!phase) {
        const event = g.events.findLast((e) =>
          ['hit', 'score', 'blocked', 'short', 'miss', 'parry'].includes(e.key),
        )
        if (event && event.wall + 75 > g.clock.wall) phase = event.key === 'short' ? 'short' : 'hit'
      }
      const frames = g.frames()
      // Reuse these poses across layouts and camera versions.
      for (const f of frames) Object.freeze(f.weapon.p)
      list.push({ frames, points: frames.map(markers), phase: phase || 'idle', dt: dt / 120 })
      dt = Array.isArray(interval) ? interval[(list.length - 1) % interval.length] : interval
      next += dt
    }
    if (g.resultAge >= 119) break
    g.step(play(g))
  }
  return list
}
const variable = process.argv.includes('--mixed')
const sweep = process.argv.includes('--sweep')
const portrait = variable || sweep || process.argv.includes('--portrait')
let routes = (
  held ? Array.from({ length: 8 }, (_, i) => 51001 + i) : ['win', 'loss', 6200, 6201, 6202, 6203]
).map((seed) => path(seed))
const fields = ['head', 'foot', 'grip', 'tip']
const zeros = () => Object.fromEntries(fields.map((k) => [k, 0]))
const tests = process.argv.includes('--scan')
const aabb = (a, b) =>
  Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1
function layout(view) {
  let beyond = 0,
    overlap = 0
  for (const q of Object.values(view.states)) {
    const all = Object.values(q.boxes)
    if (all.some(([l, t, r, b]) => l < -0.1 || t < -0.1 || r > view.w + 0.1 || b > view.h + 0.1))
      beyond++
    if (all.some((p, i) => all.slice(i + 1).some((b) => aabb(p, b)))) overlap++
  }
  return { beyond, overlap }
}
function measure(view, mode, interval = 2) {
  const { w, h, touch, large, states } = view
  const margins = states.idle.margins
  const blocked = zeros(),
    lost = zeros()
  const masks = Object.fromEntries(
    Object.entries(states).map(([key, row]) => [key, Object.values(row.boxes)]),
  )
  let frames = 0,
    small = 0,
    sum = 0,
    peak = 0,
    peakEye = 0,
    minimum = Infinity
  let distance = 0,
    threat = 0,
    run = 0,
    peakRun = 0
  const scratch = new Vector3()
  for (const route of routes) {
    const d = new Director()
    d.margins = margins
    if (mode !== 'before' && mode !== 'room') d.mode = mode
    if (mode === 'budget') playableView(d, h)
    if (portrait || mode === 'release') portraitView(d, h, w / h, mode)
    if (sweep && portrait) d.span = +mode
    run = 0
    let previous = 0
    const eye = new Vector3()
    for (const rec of route) {
      const c = d.frame(rec.frames, rec.dt, w / h)
      if (previous) {
        const z = Math.abs(previous - d.range)
        distance += z
        peak = Math.max(peak, z)
        peakEye = Math.max(peakEye, eye.distanceTo(c.position))
      }
      previous = d.range
      eye.copy(c.position)
      const tests = masks[rec.phase]
      for (const k of fields) {
        let fail = false,
          out = false
        for (const p of rec.points) {
          for (const m of p[k]) {
            const v = scratch.copy(m).project(c)
            const x = (1 + v.x) * 0.5 * w,
              y = (1 - v.y) * 0.5 * h
            if (x < 0 || y < 0 || x > w || y > h || Math.abs(v.z) > 1) {
              out = true
              if (k === 'tip' && p === rec.points[1] && ['high', 'cross'].includes(rec.phase)) threat++
            }
            if (tests.some((b) => x > b[0] - 3 && x < b[2] + 3 && y > b[1] - 3 && y < b[3] + 3))
              fail = true
          }
        }
        if (fail) blocked[k]++
        if (out) lost[k]++
        if (k === 'tip') {
          run = out ? run + 1 : 0
          peakRun = Math.max(peakRun, run)
        }
      }
      for (const p of rec.points) {
        const [a, b] = p.height.map((m) => scratch.copy(m).project(c).y)
        const pixels = (b - a) * 0.5 * h
        sum += pixels
        minimum = Math.min(minimum, pixels)
        if (pixels < 110) small++
      }
      frames++
    }
  }
  const mm = (v) => Math.round(v * 1000)
  return {
    mode,
    w,
    h,
    touch,
    large,
    frames,
    ...layout(view),
    ...(portrait ? { hz: Array.isArray(interval) ? 'mixed' : 120 / interval, threat, peakRun } : {}),
    blocked,
    lost,
    small,
    min: Math.floor(minimum),
    height: Math.round(sum / frames / 2),
    travel: mm(distance),
    peak: mm(peak),
    eye: mm(peakEye),
  }
}

const all = []
if (portrait) {
  for (const stride of variable ? [1, 4, [2, 2, 3, 1, 2, 5, 2, 7, 2, 1, 1, 2]] : sweep ? [2] : [2, 5]) {
    routes = Array.from({ length: variable ? 40 : 32 }, (_, i) =>
      path((variable ? 73321 : 69271) + i, stride),
    )
    for (const mode of variable
      ? ['budget', 'release']
      : sweep
        ? ['5.20', '5.25', '5.30', '5.35', '5.40']
        : ['budget', 'angle', 'reach', 'step']) {
      const rows = after.filter((v) => v.w / v.h < 0.9).map((v) => measure(v, mode, stride))
      const total = (fn) => rows.reduce((a, r) => a + fn(r), 0)
      const max = (k) => Math.max(...rows.map((r) => r[k]))
      console.log(
        rows[0].hz,
        mode,
        JSON.stringify({
          count: total((v) => v.frames),
          tips: total((v) => v.lost.tip),
          other: total((v) => v.lost.foot + v.lost.head + v.lost.grip),
          threat: total((v) => v.threat),
          peakRun: max('peakRun'),
          blocked: fields.map((k) => total((r) => r.blocked[k])),
          small: total((v) => v.small),
          peak: max('peak'),
          eye: max('eye'),
          travel: total((v) => v.travel),
        }),
      )
      all.push(...rows)
    }
  }
} else
  for (const mode of initial
    ? ['before']
    : ['before', 'room', 'bounded', 'zoned', 'budget', 'release']) {
    const set = (mode === 'before' ? before : after).filter((v) => held === v.held)
    const rows = set.map((v) => measure(v, mode))
    const sum = (f) => rows.reduce((a, r) => a + f(r), 0)
    console.log(
      mode,
      JSON.stringify({
        n: rows.length,
        frames: sum((q) => q.frames),
        overlap: sum((q) => q.overlap),
        outside: sum((q) => q.beyond),
        blocked: fields.map((k) => sum((q) => q.blocked[k])),
        lost: fields.map((k) => sum((q) => q.lost[k])),
        small: sum((q) => q.small),
        travel: sum((q) => q.travel),
        peak: Math.max(...rows.map((q) => q.peak)),
        eye: Math.max(...rows.map((q) => q.eye)),
      }),
    )
    if (tests)
      for (const r of rows)
        if (r.overlap + r.beyond + fields.reduce((n, k) => n + r.blocked[k] + r.lost[k], 0))
          console.log(
            r.w,
            r.h,
            +r.touch,
            +r.large,
            r.overlap,
            r.beyond,
            fields.map((k) => r.blocked[k]).join(','),
            fields.map((k) => r.lost[k]).join(','),
            r.small,
            r.height,
            r.peak,
            r.eye,
          )
    all.push(...rows)
  }
const file = new URL(
  variable
    ? 'desk-mixed.json'
    : portrait
      ? 'desk-portrait.json'
      : held
        ? 'desk-extra.json'
        : 'desk-fit.json',
  import.meta.url,
)
if (sweep) process.exit(0)
if (process.argv.includes('--write'))
  writeFileSync(file, '[\n' + all.map((q) => JSON.stringify(q)).join(',\n') + '\n]\n')
else if (!tests && !initial) assert.deepEqual(all, JSON.parse(readFileSync(file)))
