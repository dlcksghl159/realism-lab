/** A moving eye against a one-plane copy of the painted paper. See plan.md. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'
import { meridian, facets, surface, cylinders } from '../../web/shade/profile.mjs'
import {
  card,
  pinhole,
  planeDepth,
  parallax,
  limit,
} from '../../skills/realism-lab/scripts/viewcard.mjs'

export const first = { eye: { x: 0, y: 0, z: 700, f: 960 }, shape: cylinders, turn: 0 }
export const shifts = [1, 2, 4, 8, 16, 32, 64, 128]
export const angles = [0, 29, 58]
export const shots = [
  { id: 'hold' },
  { id: 'wide', scale: 0.75 },
  { id: 'long', scale: 1.25 },
  { id: 'left', yaw: -10 },
  { id: 'right', yaw: 10 },
  ...shifts.flatMap((x) => [
    { id: 'x-' + x, x: -x },
    { id: 'x+' + x, x },
  ]),
]
export const painting = [
  ['bud1', -423, 562],
  ['bud2', -200, 753],
  ['bud3', 171, 216],
  ['bud4', 296, 434],
  ['bud5', -457, 465],
  ['bud6', -36, 147],
  ['rose', -93, 391],
  ['pair', 133, 600],
]

export function painted(strips, turn) {
  return painting.map(([name, x, y]) => {
    const t = (strips.length * y) / 1024,
      i = Math.floor(t)
    return { name, ...surface(strips[i], t - i, (x * 360) / 2048 + turn) }
  })
}
export function grid(strips, turn) {
  const dense = []
  for (let a = -120; a <= 120; a += 3)
    for (const [i, s] of strips.entries())
      for (const t of [0.25, 0.75]) {
        const name = [a, i, t * 4].join('/')
        dense.push({ name, ...surface(s, t, a + turn) })
      }
  return dense
}
export function clear(point, eye, strips) {
  // Start at the mark toward the eye. Each ring pair bounds a truncated cone.
  const { x, y, z } = point,
    dx = eye.x - x,
    dy = eye.y - y,
    dz = eye.z - z
  for (const s of strips) {
    if (Math.min(y, eye.y) > s.a.y || Math.max(y, eye.y) < s.b.y) continue
    const r = s.a.r + (y - s.a.y) * s.gradient,
      dr = dy * s.gradient
    const a = dx * dx + dz * dz - dr * dr
    const b = x * dx + z * dz - r * dr
    const c = x * x + z * z - r * r
    const within = (t) => {
      if (!(t > 1e-9 && t < 1)) return false
      const height = y + t * dy
      return height >= s.b.y - 1e-9 && height <= s.a.y + 1e-9
    }
    if (Math.abs(a) < 1e-10) {
      if (b !== 0 && within(-c / (2 * b))) return false
    } else {
      const disc = b * b - a * c
      if (disc < 0) continue
      const q = -b - (b < 0 ? -1 : 1) * Math.sqrt(disc)
      if (within(q / a) || (q !== 0 && within(c / q))) return false
    }
  }
  return true
}
export function context(fold, { shape, turn, eye }, withGrid = true) {
  const strips = facets(meridian(fold, 'chord', shape))
  const record = (p) => {
    const inView = inside(pinhole(p, eye))
    return { p, inView, visible: inView && clear(p, eye, strips) }
  }
  const marks = painted(strips, turn).map(record)
  if (!withGrid) return { fold, strips, eye, marks }
  const samples = grid(strips, turn).map(record)
  const d = samples.filter((v) => v.visible).map((v) => eye.z - v.p.z)
  const near = Math.min(...d),
    far = Math.max(...d)
  return { fold, strips, eye, marks, samples, near, far, zFit: eye.z - planeDepth(near, far) }
}
const inside = (q) => q.x >= -480 && q.x < 480 && q.y >= -300 && q.y < 300
export function compare({ strips, eye }, samples, shot, zFit) {
  const to = { ...eye, x: shot.x || 0, yaw: shot.yaw || 0, f: eye.f * (shot.scale || 1) }
  const counts = {
    source: 0,
    shown: 0,
    shared: 0,
    revealed: 0,
    covered: 0,
    frameIn: 0,
    frameOut: 0,
    liveIn: 0,
    liveOut: 0,
  }
  const models = new Map([
    ['front', 100],
    ['fit', zFit],
    ['depth', undefined],
  ])
  const metrics = Array.from(models.keys(), () => ({ peak: 0, key: '-', over: 0, miss: 0 }))
  const hidden = [],
    shown = [],
    available = []
  for (const { p, inView, visible } of samples) {
    const dest = pinhole(p, to)
    const framed = inside(dest)
    const live = framed && clear(p, to, strips)
    if (visible) counts.source++
    if (live) counts.shown++
    if (!inView || !framed) {
      if (framed) {
        counts.frameIn++
        if (live) counts.liveIn++
      }
      if (inView) {
        counts.frameOut++
        if (visible) counts.liveOut++
      }
      continue
    }
    if (live !== visible) {
      if (live) {
        counts.revealed++
        shown.push(p.name)
      } else {
        counts.covered++
        hidden.push(p.name)
      }
    }
    if (!visible || !live) continue
    available.push(p.name)
    counts.shared++
    let i = 0
    for (const [k, z] of models) {
      if (k === 'fit' && z === undefined) {
        i++
        continue
      }
      const r = metrics[i++]
      const mapped = card(p, eye, z ?? p.z)
      const guess = pinhole(mapped, to)
      const delta = Math.hypot(dest.x - guess.x, dest.y - guess.y)
      if (!to.yaw) {
        const expected = parallax(to.f, to.x, eye.z - p.z, eye.z - mapped.z)
        assert(Math.abs(expected - delta) < 1e-8)
      }
      if (!to.x || k === 'depth') assert(delta < 1e-6)
      if (delta > r.peak + 1e-10) {
        r.peak = delta
        r.key = p.name
      }
      if (delta > 1) r.over++
      if (!inside(guess)) r.miss++
    }
  }
  assert.equal(counts.shared + counts.revealed + counts.liveIn, counts.shown)
  assert.equal(counts.shared + counts.covered + counts.liveOut, counts.source)
  return { counts, metrics, hidden, shown, available }
}

const fix = (v) => v.toFixed(9)
export const fields = [
  'fold',
  'set',
  'view',
  'source',
  'shown',
  'shared',
  'revealed',
  'covered',
  'frameIn',
  'frameOut',
  'liveIn',
  'liveOut',
  ...['front', 'fit', 'depth'].flatMap((a) => ['Peak', 'Point', 'Over', 'Outside'].map((k) => a + k)),
  'newPoint',
  'lostPoint',
]
export function table(env) {
  const rows = [fields],
    fits = [['fold', 'near', 'far', 'planeZ', 'frontLimit', 'fitLimit']]
  const qualifies = new Set(shifts)
  for (const fold of angles) {
    const c = context(fold, env)
    const { near, far, zFit, eye } = c
    fits.push([
      fold,
      ...[near, far, zFit, limit(eye.f, 1, near, far, eye.z - 100), limit(eye.f, 1, near, far)].map(
        fix,
      ),
    ])
    for (const collection of ['samples', 'marks'])
      for (const v of shots) {
        const { counts, metrics, shown, hidden } = compare(c, c[collection], v, zFit)
        if (collection === 'samples' && v.x && (!metrics[0].over || !metrics[1].over))
          qualifies.delete(Math.abs(v.x))
        rows.push([
          fold,
          collection,
          v.id,
          ...Object.values(counts),
          ...metrics.flatMap((m) => [fix(m.peak), m.key, m.over, m.miss]),
          shown[0] || '-',
          hidden[0] || '-',
        ])
      }
  }
  return { rows, fits, dist: [...qualifies] }
}

export function write(file, table) {
  const lines =
    table
      .map((r) => {
        assert.equal(r.length, table[0].length)
        return r.join('\t')
      })
      .join('\n') + '\n'
  const url = new URL(file, import.meta.url)
  if (process.argv.includes('--write')) writeFileSync(url, lines, { flag: 'wx' })
  else assert.equal(lines, readFileSync(url, 'utf8').replace(/\r\n/g, '\n'))
}
