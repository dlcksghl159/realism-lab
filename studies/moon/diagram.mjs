/** Compact public projection of the verified west sweep. No player data. */
import { gunzipSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { recording, paths } from './crossings.mjs'
import { Night, chime } from '../../web/moon/night.js'
import { chart, sites, solids, scale } from '../../web/moon/dial.js'
import { moment, timing } from '../../web/moon/replay.js'

const frame = recording(paths.west, false)
const { sweep, rows } = JSON.parse(
  gunzipSync(readFileSync(new URL('timing-runs.json.gz', import.meta.url))),
)
const west = rows.find((r) => r.i === -1 && r.route === 'west')
const guards = new Night().eyes
const pt = (f) => [scale(f.x) / 100, scale(f.z) / 100]
const path = []
for (let t = 0; t < frame.length; t += 8) path.push(pt(frame[t]))
const stops = []
for (let i = 1; i < frame.length; i++) if (frame[i].step > frame[i - 1].step) stops.push(i)
assert(sweep.length === 353)
function point(r, t) {
  const end = pt(frame[r.end - 1])
  assert.equal(moment(timing(String(t))), t === 'off' ? -1 : t)
  const result = { end: r.end, by: r.caught, p: end, warnings: r.warnings.length }
  if (t === 'off') return result
  assert.deepEqual(r.from, pt(frame[t]).map(scale))
  let mask = 0
  const distance = guards.map((g, i) => {
    const ray = g.ear.path(r.from)
    if (g.ear.hear(r.from, chime.budget)) mask |= 1 << i
    return [Math.round(ray.length) / 100, ...ray.points.slice(1, -1).map((p) => p.map((v) => v / 100))]
  })
  for (const [k, m] of r.rings) assert.equal(m, frame[k].on ? mask : 0)
  return { ...result, at: pt(frame[t]), distance, heard: r.rings.map((k) => k[1]) }
}
const summary = {
  guards: chart.eyes.map(pt),
  home: sites.map((p) => [p.x, p.z, p.radius]),
  bounds: chart.rim,
  blocks: solids,
  path,
  stops,
  hz: 120,
  budget: chime.budget / 100,
  runs: sweep.map(point),
  off: point(west.none, 'off'),
}
const file = new URL('../../docs/media/moon/drops.json', import.meta.url)
const data = JSON.stringify(summary) + '\n'
if (process.argv.includes('--write')) writeFileSync(file, data)
assert(readFileSync(file, 'utf8') === data, 'Diagram changed')
console.log('Bell projection', sweep.length, 'placements and one control', data.length, 'bytes')
