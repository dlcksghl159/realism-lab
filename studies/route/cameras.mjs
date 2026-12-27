/** Replay the camera benchmark using only Node.js and the saved reference. */
import { strict as assert } from 'node:assert'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { gzipSync, gunzipSync } from 'node:zlib'
import { fixtures } from './fixtures.mjs'
import { castBoom, gate } from '../../skills/realism-lab/scripts/boom.mjs'

export const strategies = ['ray', 'corners', 'sphere', 'box', 'pyramid']
const cache = new URL('../../.local/route/', import.meta.url)
const snapshot = new URL('camera.json.gz', import.meta.url)
const units = [0, 1, 2]
function ray(origin, dir, { min, max }, limit) {
  let lo = 0,
    hi = limit
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dir[i]) < 1e-14) {
      if (origin[i] < min[i] || origin[i] > max[i]) return Infinity
    } else {
      const a = (min[i] - origin[i]) / dir[i],
        b = (max[i] - origin[i]) / dir[i]
      lo = Math.max(lo, Math.min(a, b))
      hi = Math.min(hi, Math.max(a, b))
      if (hi < lo) return Infinity
    }
  }
  return lo
}

// Squared distance from a point moving along a line to the box is quadratic
// on intervals bounded by the six face crossings. Include edges and corners.
function sphere(origin, dir, { min, max }, limit, r) {
  const cuts = [0, limit]
  for (const i of units)
    for (const p of [min[i], max[i]]) {
      if (!dir[i]) continue
      const t = (p - origin[i]) / dir[i]
      if (t > 0 && t < limit) cuts.push(t)
    }
  cuts.sort((x, y) => x - y)
  for (let j = 1; j < cuts.length; j++) {
    const l = cuts[j - 1],
      u = cuts[j]
    let a = 0,
      b = 0,
      c = -r * r
    for (const k of units) {
      const p = origin[k] + (l + u) * 0.5 * dir[k]
      if (p >= min[k] && p <= max[k]) continue
      const s = origin[k] + l * dir[k] - (p < min[k] ? min[k] : max[k])
      a += dir[k] * dir[k]
      b += s * dir[k]
      c += s * s
    }
    if (c <= 0) return l
    const determinant = b * b - a * c
    if (b >= 0 || determinant < 0) continue
    const t = l + c / (-b + Math.sqrt(determinant))
    if (t <= u) return t
  }
  return Infinity
}

function baseline(p, method) {
  const { anchor, near, boxes, length } = p
  const { right, up, back, h, w } = gate(p)
  let stop = Infinity
  const r = Math.max(near, Math.hypot(w, h))
  for (const box of boxes) {
    if (method === 'sphere') {
      stop = Math.min(stop, near + sphere(anchor, back, box, length - near, r))
      continue
    }
    stop = Math.min(stop, ray(anchor, back, box, length))
    if (method === 'corners') {
      for (const a of [-w, w])
        for (const b of [-h, h]) {
          const corner = anchor.map((x, i) => x + a * right[i] + b * up[i])
          stop = Math.min(stop, near + ray(corner, back, box, length - near))
        }
    }
  }
  return {
    distance: Math.min(length, Math.max(near, stop)),
    hit: stop <= length ? 0 : -1,
    blocked: stop <= near,
  }
}
function policy(p, name) {
  if (name === 'box' || name === 'pyramid') return castBoom(p, p.boxes, { shape: name })
  return baseline(p, name)
}
function median(sorted) {
  const mid = sorted.length * 0.5
  return (sorted[Math.floor(mid)] + sorted[Math.ceil(mid) - 1]) / 2
}
function summarize(cases, reference, name) {
  const rows = []
  let detected = 0,
    extra = 0,
    clear = 0
  for (const p of cases) {
    const { id, group } = p
    const x = policy(p, name)
    assert(Number.isFinite(x.distance) && x.distance >= p.near - 1e-10 && x.distance <= p.length + 1e-10)
    if (group === 'clear' && x.hit >= 0) clear++
    if (reference.overlap[id]) {
      detected += Number(x.blocked)
      continue
    }
    extra += Number(x.blocked)
    rows.push({ id, group, distance: x.distance, diff: (x.distance - reference.length[id]) * 1000 })
  }
  const groups = {}
  for (const k of ['all', ...new Set(cases.map((c) => c.group))]) {
    const sub = rows.filter((r) => k === 'all' || r.group === k)
    const excess = sub.filter((v) => v.diff > 0.01)
    const loss = sub.map((v) => Math.max(-v.diff, 0)).sort((a, b) => a - b)
    const worst = (direction) => sub.reduce((a, b) => (direction * (a.diff - b.diff) >= 0 ? a : b))
    groups[k] = {
      n: sub.length,
      unsafe: excess.length,
      extra: loss.filter((x) => x > 10).length,
      median: median(loss),
      p95: loss[Math.ceil(0.95 * loss.length) - 1],
      max: loss.at(-1),
      worstPull: worst(-1).id,
      overreach: Math.max(0, worst(1).diff),
      worstMiss: worst(1).id,
    }
  }
  const all = groups.all
  const accepted = all.unsafe === 0 && clear === 0 && all.p95 <= 10
  return { accepted, detected, extra, clear, groups }
}
export function decide(cases, ref) {
  assert.equal(cases.length, 6912)
  assert.equal(
    ref.programs,
    cases.reduce((t, v) => t + v.boxes.length, 0),
  )
  assert(ref.checked === Math.ceil(ref.programs / 13) && ref.finite > 0 && ref.max_error_m <= 1e-5)
  for (const key of ['overlap', 'contact', 'length']) assert.equal(ref[key].length, cases.length)
  for (const p of cases) {
    const k = p.id
    assert(ref.length[k] >= p.near && ref.length[k] <= p.length)
    assert.equal(ref.overlap[k], ref.length[k] === p.near)
    assert.equal(ref.contact[k], ref.length[k] < p.length)
  }
  const scores = Object.fromEntries(strategies.map((k) => [k, summarize(cases, ref, k)]))
  const eligible = strategies.filter((k) => scores[k].accepted)
  const chosen = eligible.sort((a, b) => scores[a].groups.all.max - scores[b].groups.all.max)[0] ?? null
  return { overlaps: ref.overlap.filter(Boolean).length, scores, chosen }
}
export function example(p, ref) {
  return {
    fixture: p,
    reference: ref.length[p.id],
    values: Object.fromEntries(strategies.map((k) => [k, policy(p, k).distance])),
  }
}
export async function readReference() {
  return JSON.parse(gunzipSync(await readFile(snapshot)))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cases = Array.from(fixtures())
  const fresh = process.argv.includes('--fresh')
  const ref = fresh ? JSON.parse(await readFile(new URL('oracle.json', cache))) : await readReference()
  const results = decide(cases, ref)
  if (fresh)
    await writeFile(new URL('camera.json.gz', cache), gzipSync(JSON.stringify(ref), { level: 9 }))
  for (const [k, r] of Object.entries(results.scores)) {
    const a = r.groups.all
    console.log(
      k,
      'missed',
      a.unsafe,
      'retracted',
      a.extra,
      'median / p95 / max',
      ...[a.median, a.p95, a.max].map((n) => n.toFixed(4)),
      'mm. Worst pull / miss IDs',
      a.worstPull,
      a.worstMiss,
      'Starts detected / extra',
      r.detected,
      r.extra,
    )
  }
  console.log('Selected', results.chosen, 'Blocked starts', results.overlaps)
  if (!fresh) assert.equal(results.chosen, 'pyramid')
  if (process.argv.includes('--report')) console.log(JSON.stringify(results))
}
