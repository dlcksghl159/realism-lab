/** Measure imported glTF contacts at and between the exported key times.
 * All measurements are in centimetres through the solve and then in mm on disk.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { Vector3, REVISION } from 'three'
import { Clockwork, present } from '../../web/moon/clockwork.js'
import { bind, frame, imported } from './reader.mjs'
import { fixture } from './fixture.mjs'

const pivots = bind()
const legs = JSON.parse(readFileSync(new URL('rig.json', import.meta.url)))
const axis = (from, to) => new Vector3(...pivots[to]).sub(new Vector3(...pivots[from]))
const dist = (v, p) => v.distanceTo(new Vector3(...p))
const offset = (pose, at) => at.clone().applyQuaternion(pose.q).add(pose.p)
const metric = (n) => Math.round(n * 1e7)
const sole = new Vector3(0, -0.118, 0)
const anchors = legs.map(({ name, hip }) => ({
  femur: 'Femur' + name,
  shin: 'Shin' + name,
  foot: 'Foot' + name,
  hip: new Vector3(...hip),
  upper: axis('Femur' + name, 'Shin' + name),
  lower: axis('Shin' + name, 'Foot' + name),
}))

function runtime(states) {
  const rig = new Clockwork(pivots, legs)
  return {
    layout: 'Solve',
    rate: 120,
    scale: 1,
    base: null,
    bytes: null,
    sha256: null,
    sample(t) {
      const j = Math.min(states.length - 2, Math.floor(t * 120))
      const state = present(legs, states[j], states[j + 1], t * 120 - j)
      rig.pose(state).updateMatrixWorld(true)
      return rig.parts
    },
  }
}
function assess(track, states) {
  const rows = []
  const { rate, layout, scale, base, bytes, sha256 } = track
  for (let n = 0; n <= 3072; n++) {
    const i = Math.min(383, n >> 3)
    const a = states[i],
      b = states[i + 1]
    const turn = Number(a.yaw !== b.yaw)
    const exact = n % (960 / rate) === 0
    const nodes = track.sample(n / 960)
    const body = frame(nodes.Body, scale)
    const group = []
    for (const [j, m] of anchors.entries()) {
      const upper = frame(nodes[m.femur], scale),
        lower = frame(nodes[m.shin], scale),
        toe = frame(nodes[m.foot], scale)
      const hip = offset(body, m.hip)
      const knee = offset(upper, m.upper)
      const ankle = offset(lower, m.lower)
      const pad = offset(toe, sole)
      const u = a.feet[j],
        v = b.feet[j]
      const fixed = u.planted && v.planted && u.goal.every((x, k) => x === v.goal[k])
      const slip = fixed ? Math.hypot(pad.x - u.goal[0], pad.z - u.goal[2]) : null
      let key = null
      if (exact) {
        const { hip: h, knee: k, foot: f } = states[n / 8].feet[j]
        key = Math.max(
          dist(upper.p, h),
          dist(lower.p, k),
          dist(toe.p, f),
          dist(hip, h),
          dist(knee, k),
          dist(ankle, f),
          dist(pad, [f[0], f[1] - 0.118, f[2]]),
        )
      }
      group.push([
        key === null ? null : metric(key),
        metric(hip.distanceTo(upper.p)),
        metric(knee.distanceTo(lower.p)),
        metric(ankle.distanceTo(toe.p)),
        fixed ? metric(slip) : null,
        fixed ? metric(Math.abs(pad.y)) : null,
        metric(Math.max(0, -pad.y)),
      ])
    }
    rows.push([turn, ...group])
  }
  return { layout, rate, base, bytes, sha256, rows }
}

const states = fixture(legs)
const data = { version: REVISION, order: legs.map((x) => x.name), clips: [] }
for (const k of ['World', 'Root', 'Chain'])
  for (const hz of [30, 60, 120]) {
    const record = assess(await imported(k, hz), states)
    data.clips.push(record)
    console.log(k, hz, record.bytes - record.base)
  }
data.clips.push(assess(runtime(states), states))
const file = new URL('bake-runs.json.gz', import.meta.url)
const bytes = Buffer.from(JSON.stringify(data) + '\n')
if (process.argv.includes('--write')) writeFileSync(file, gzipSync(bytes, { level: 9 }))
else if (!gunzipSync(readFileSync(file)).equals(bytes)) throw Error('Reimport changed')
