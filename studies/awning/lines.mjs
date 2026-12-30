/** Ray through each previously measured center. Two-sided, open at both ends. */
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { coastline } from '../../web/sky/hills.mjs'
import { shoot, fits } from '../../web/sky/rig.mjs'
import scenes from '../presets/sky.json' with { type: 'json' }

const write = process.argv.includes('--write')
const at = (p) => new URL(p, import.meta.url)
function table(path, rows) {
  const s = rows.map((r) => r.join('\t')).join('\n') + '\n'
  if (write) writeFileSync(at(path), s, { flag: 'wx' })
  else assert.equal(readFileSync(at(path), 'utf8').replace(/\r\n/g, '\n'), s, path)
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x]
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
function touch(eye, delta, a, b, c) {
  const e = sub(b, a),
    f = sub(c, a)
  const p = cross(delta, f)
  const det = dot(e, p)
  if (det === 0) return Infinity
  const r = sub(eye, a),
    q = cross(r, e)
  const u = dot(r, p) / det,
    v = dot(delta, q) / det,
    t = dot(f, q) / det
  return u >= 0 && v >= 0 && u + v <= 1 && t > 0 && t < 1 ? t : Infinity
}

const triangle = [
  [-2, -1, 1],
  [1, -1, 1],
  [0, 2, 1],
]
for (const v of [triangle, [...triangle].reverse()]) {
  for (const [start, stop, x, want] of [
    [0, 0.5, 0, Infinity],
    [0, 1, 0, Infinity],
    [0, 2, 0, 0.5],
    [2, 0, 0, 0.5],
    [1, 3, 0, Infinity],
    [0, 3, 3, Infinity],
    [0, 2, 1, Infinity],
  ]) {
    assert.equal(touch([x, 0, start], [0, 0, stop - start], ...v), want)
  }
}
function make(full) {
  const v = coastline(full)
  const mesh = []
  for (let j = 0; j < v.length; j += 18) {
    const tri = [],
      index = j / 18
    for (const i of [0, 6, 12]) tri.push([v[j + i], v[j + i + 1], v[j + i + 2]])
    const lo = [],
      hi = []
    for (let k = 0; k < 3; k++) {
      lo.push(Math.min(...tri.map((p) => p[k])))
      hi.push(Math.max(...tri.map((p) => p[k])))
    }
    // Bounds enclose all endpoints. The per-query filter below is tighter.
    if (hi[0] >= -12 && lo[0] <= 10 && hi[1] >= 1 && lo[1] <= 11 && hi[2] >= 0 && lo[2] <= 26)
      mesh.push({ index, tri, lo, hi })
  }
  return (eye, p) => {
    for (const pt of [eye, p])
      assert(pt[0] >= -12 && pt[0] <= 10 && pt[1] >= 1 && pt[1] <= 11 && pt[2] >= 0 && pt[2] <= 26)
    const d = sub(p, eye)
    let best = Infinity,
      id = -1
    for (const { index, tri, lo, hi } of mesh) {
      if (lo[2] > p[2] || hi[2] < eye[2]) continue
      if (lo[0] > Math.max(eye[0], p[0]) || hi[0] < Math.min(eye[0], p[0])) continue
      if (lo[1] > Math.max(eye[1], p[1]) || hi[1] < Math.min(eye[1], p[1])) continue
      const hit = touch(eye, d, ...tri)
      if (hit < best) {
        best = hit
        id = index
      }
    }
    return id
  }
}

const towns = ['long', 'short']
const trace = towns.map((t) => make(t === 'long'))
const query = [['flight', 'height', 'tick', 'id', 'longFace', 'shortFace']]
const areas = [['flight', 'word', 'camera', 'town', 'id', 'projected', 'blocked', 'runs']]
const total = [
  [
    'flight',
    'word',
    'camera',
    'town',
    'mark',
    'hit',
    'blockedHit',
    'without',
    'withoutClear',
    'projected',
    'blocked',
  ],
]
for (const [f, scene] of scenes.entries())
  for (const height of [2, 10]) {
    const word0 = height === 10 ? '0010' : '0000'
    const moments = shoot(scene, word0, 'blend').frames.filter((x) => x.tick >= 0 && x.tick <= 21)
    const hidden = moments.map(({ view, tick, points }) =>
      points.map((p, id) => {
        const indices = trace.map((ray) => ray(view.eye, p))
        query.push([f, height, tick, id, ...indices])
        return indices.map((i) => i >= 0)
      }),
    )
    for (let m = 0; m < 16; m++) {
      const word = m.toString(2).padStart(4, '0')
      if (word[2] !== word0[2]) continue
      for (const edit of ['blend', 'reserve']) {
        const { frames, result } = shoot(scene, word, edit)
        const group = frames.filter((x) => x.tick >= 0 && x.tick <= 21)
        const points = group.map((x) => x.projected.map((p) => fits(p)))
        assert.equal(points.length, 22)
        for (const [i, town] of towns.entries()) {
          const prefix = [f, word, edit, town]
          const hits = points.map((row, t) => row.map((v, id) => v && hidden[t][id][i]))
          const clear = points.map((row, t) => row.map((v, id) => v && !hits[t][id]))
          const count = (r) => r.filter(Boolean).length
          const none = (all) => all.filter((a) => !a.slice(0, 3).some(Boolean)).length
          assert.equal(none(points), result.lost)
          for (let id = 0; id < 4; id++) {
            const runs = []
            for (let t = 0; t < 22; t++) {
              if (!hits[t][id]) continue
              const last = runs.at(-1)
              if (last && last[1] === t - 1) last[1] = t
              else runs.push([t, t])
            }
            const intervals = runs.map(([a, b]) => [a, b, b - a + 1].join('/')).join(',') || '-'
            areas.push([
              ...prefix,
              id,
              count(points.map((r) => r[id])),
              count(hits.map((r) => r[id])),
              intervals,
            ])
          }
          const blocked = result.hit && hits[21][result.target]
          total.push([
            ...prefix,
            result.target,
            +result.hit,
            +blocked,
            none(points),
            none(clear),
            count(points.flat()),
            count(hits.flat()),
          ])
        }
      }
    }
  }
table('rays.tsv', query)
table('intervals.tsv', areas)
table('shots.tsv', total)
console.log('Geometric queries', query.length - 1, 'traces with town', total.length - 1)
for (const i of [4, 5]) console.log(query[0][i], query.slice(1).filter((r) => r[i] >= 0).length)
for (const town of towns)
  for (const edit of ['blend', 'reserve']) {
    const selected = total.slice(1).filter((r) => r[2] === edit && r[3] === town)
    console.log(
      town,
      edit,
      ...total[0]
        .slice(5)
        .map((name, k) => name + '=' + selected.reduce((n, row) => n + row[k + 5], 0)),
    )
  }
