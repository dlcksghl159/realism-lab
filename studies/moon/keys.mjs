/** Sweep the delivered animations. Save summaries per leg before comparing methods. */
import { writeFileSync, readFileSync, statSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { Vector3, Quaternion } from 'three'
import { work, bind, loaded } from './reader.mjs'
import { variable, thresholds, fractions, names, points, rules, seeds, sequence } from './strip.mjs'
import { legs } from './tripod.mjs'

const pose = bind()
const probes = legs.map((l) => points(l, pose))
const dest = new URL(variable ? 'limit/' : 'keys/', work)
const zero = statSync(new URL('StaticChain.glb', work)).size
const vec = new Vector3(),
  q = new Quaternion(),
  a = new Quaternion()
const r6 = (n) => Math.round(n * 1e6) / 1e6
const keys = ['distance', 'atTick', 'angle', 'slip', 'height']
const size = 24 // 4 marker positions, three quaternions
function save(nodes, j, buffer, base) {
  let offset = base,
    k = base + 12
  const ids = names(legs[j].name)
  for (let z = 0; z < 3; z++) {
    const link = nodes[ids[z]]
    for (const point of probes[j][z].points) {
      vec.fromArray(point).multiplyScalar(0.01).applyMatrix4(link.matrixWorld).multiplyScalar(1000)
      vec.toArray(buffer, offset)
      offset += 3
    }
    q.copy(link.quaternion).normalize().toArray(buffer, k)
    k += 4
  }
}

function maximum(entry, id, x, n, k) {
  if (entry.peak[id] < x) {
    entry.peak[id] = x
    entry.at[id] = [n, k]
  }
}

function assess(source, states, base, rule, amount) {
  const count = (states.length - 1) * 8 + 1
  const grid = source.animation.tracks
  const budget = rule === 'Limit' ? [] : 1 + Math.round((amount * (states.length - 1)) / 100)
  const rows = []
  for (const [idx, leg] of legs.entries()) {
    const times = names(leg.name).map((k) => grid.find((t) => t.name === k + '.quaternion').times)
    assert.deepEqual(times[0], times[1])
    assert.deepEqual(times[0], times[2])
    if (rule === 'Limit') budget.push(times[0].length)
    else assert.equal(times[0].length, budget)
    assert.equal(times[0][0], 0)
    assert.equal(times[0].at(-1), Math.fround((states.length - 1) / 120))
    const bins = Array.from(times[0], (x) => Math.round(x * 120))
    assert.equal(new Set(bins).size, times[0].length)
    rows.push({ leg: idx, peak: keys.map(() => 0), at: keys.map(() => null), away: 0, plants: 0 })
  }
  const current = new Float64Array(size)
  let above = 0
  for (let n = 0; n < count; n++) {
    const nodes = source.sample(n / 960)
    const tick = Math.min(n >> 3, states.length - 2)
    let any = false
    for (let j = 0; j < 6; j++) {
      const i = (n * 6 + j) * size
      const row = rows[j]
      save(nodes, j, current, 0)
      if (rule === 'Full') base.set(current, i)
      let worst = 0
      for (let k = 0; k < 12; k += 3) {
        const d = Math.hypot(...[k, k + 1, k + 2].map((f) => base[i + f] - current[f]))
        if (!(n % 8)) maximum(row, 1, d, n, k / 3)
        maximum(row, 0, d, n, k / 3)
        worst = Math.max(worst, d)
      }
      if (worst > 0.1) {
        row.away++
        any = true
      }
      for (let k = 12; k < 24; k += 4) {
        const u = a.fromArray(base, i + k),
          v = q.fromArray(current, k)
        const s = u.dot(v) < 0 ? -1 : 1
        const d = Math.hypot(u.x - s * v.x, u.y - s * v.y, u.z - s * v.z, u.w - s * v.w)
        maximum(row, 2, (4 * Math.asin(Math.min(1, d * 0.5)) * 180) / Math.PI, n, (k - 12) / 4)
      }
      const u = states[tick].feet[j],
        v = states[tick + 1].feet[j]
      if (u.planted && v.planted && u.goal.every((x, k) => x === v.goal[k])) {
        row.plants++
        maximum(row, 3, Math.hypot(current[6] - u.goal[0] * 10, current[8] - u.goal[2] * 10), n, 2)
        maximum(row, 4, Math.abs(current[7]), n, 2)
      }
    }
    if (any) above++
  }
  for (const row of rows) row.peak = row.peak.map(r6)
  return { rule, amount, count, budget, above, rows, bytes: source.bytes, sha256: source.sha256 }
}

const results = []
for (const seed of seeds) {
  const states = sequence(seed, legs)
  const base = new Float64Array(size * 6 * ((states.length - 1) * 8 + 1))
  const series = variable
    ? [['Angle', 80], ...thresholds.map((n) => ['Limit', n])]
    : fractions.flatMap((n) => rules.map((r) => [r, n]))
  for (const [rule, pct] of [['Full', 100], ...series]) {
    const stem = (rule === 'Full' ? 'Full' : rule + pct) + '-' + seed + '.glb'
    const file = await loaded(new URL(stem, dest))
    results.push({ seed, ...assess(file, states, base, rule, pct) })
  }
  console.log(seed, results.length)
}
const raw = Buffer.from(JSON.stringify({ zero, keys, results }) + '\n')
const file = new URL(variable ? 'limit-runs.json.gz' : 'keys-runs.json.gz', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, gzipSync(raw, { level: 9 }))
else if (!gunzipSync(readFileSync(file)).equals(raw)) throw Error('Capture changed')
