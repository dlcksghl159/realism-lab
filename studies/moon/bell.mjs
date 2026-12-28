/** Compare all three ranges on a shared grid with integer obstacle clearances. */
import assert from 'node:assert/strict'
import { gzipSync, gunzipSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import { chart, solids, barriers, scale, eye } from '../../web/moon/dial.js'
import { settings } from '../../web/moon/walker.js'

const R = scale(settings.radius)
const [l, b, r, t] = chart.rim.map(scale)
const walls = [...solids, ...barriers].map((w) => w.map(scale))
const ears = chart.eyes.map((e) => eye(e, 162))
const poses = ears.map((e) => [scale(e.x), scale(e.z)])
const rows = []
let scanned = 0
for (let x = l; x <= r; x += 20)
  for (let z = b; z <= t; z += 20) {
    scanned++
    if (x - R < l || x + R > r || z - R < b || z + R > t) continue
    if (
      walls.some(
        ([a, b, c, d]) => Math.max(a - x, 0, x - c) ** 2 + Math.max(b - z, 0, z - d) ** 2 < R * R,
      )
    )
      continue
    const brass = poses.some(([u, v]) => (x - u) ** 2 + (z - v) ** 2 < scale(chart.brass) ** 2)
    const result = []
    for (const [i, e] of ears.entries()) {
      const p = e.ear.path([x, z])
      assert(p)
      const first = p.points[1]
      result.push([p.length, first[0], first[1], p.points.length])
      for (const budget of [brass ? 2200 : 1000, 2200, 3600]) {
        const hit = e.ear.hear([x, z], budget)
        assert.equal(Boolean(hit), p.length <= budget + 1e-8)
        if (hit) {
          assert.deepEqual(hit.point, first)
          assert.equal(hit.direct, p.points.length === 2)
        }
      }
    }
    rows.push([x, z, Number(brass), ...result])
  }
const output = new URL('bell-runs.json.gz', import.meta.url)
const data = JSON.stringify({ scanned, poses, rows })
if (process.argv.includes('--write')) writeFileSync(output, gzipSync(data, { level: 9 }))
assert(gunzipSync(readFileSync(output)).toString() === data, 'Hearing grid changed')
console.log(scanned, rows.length)
