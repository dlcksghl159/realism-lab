/** Generate matching markers, run Godot locally and keep paired measurements. */
import { copyFileSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { gunzipSync, gzipSync } from 'node:zlib'
import { Vector3 } from 'three'
import { kitLevels, actions, action, speed } from './kit.mjs'
import { legs } from './tripod.mjs'
import { work, loaded } from './reader.mjs'

const step = 240
const root = fileURLToPath(work)
const project = fileURLToPath(new URL('readback/', work))
const marks = [
  ['Body', 0, 0, 0],
  ['Body', 0, 1.4, -2.2],
]
for (const { name: k, heading: h } of legs) {
  marks.push(
    ['Shin' + k, 0, 0, 0],
    ['Foot' + k, 0, 0, 0],
    ['Foot' + k, 0, -0.118, 0],
    ['Foot' + k, -0.25 * Math.sin(h), -0.118, -0.25 * Math.cos(h)],
  )
}
marks.push(
  ['WingL', -1.1, -0.25, 1.8],
  ['WingR', 1.1, -0.25, 1.8],
  ['Lift', 0, 0, 0],
  ['Hour', 0.19, 0, -0.14],
  ['Minute', -0.16, 0, -0.32],
)
const grid = Object.fromEntries(actions.map((k) => [k, action(k)]))
const spec = {
  marks,
  models: kitLevels,
  rates: [30, 60, 120],
  clips: actions.map((k) => [k, 2 * grid[k].length - 1, { Across: 'Walk', Wake: 'Creep' }[k] || '']),
}
mkdirSync(project, { recursive: true })
writeFileSync(
  new URL('readback/project.godot', work),
  'config_version=5\n[application]\nconfig/name="Rig reader"\n',
)
writeFileSync(new URL('markers.json', work), JSON.stringify(spec))
const program = process.env.GODOT || 'godot'
const script = fileURLToPath(new URL('readback.gd', import.meta.url))
const proc = spawnSync(program, ['--path', project, '--headless', '--script', script, '--', root], {
  timeout: 1000 * 180,
  windowsHide: true,
  stdio: 'inherit',
})
if (proc.error || proc.status !== 0) throw proc.error || Error('Godot exited ' + proc.status)

const data = JSON.parse(readFileSync(new URL('reader.json', work)))
const bytes = readFileSync(new URL('probes.bin', work))
const cases = []
let cursor = 0
function read() {
  return marks.map(() => {
    const pt = new Vector3(
      bytes.readFloatLE(cursor),
      bytes.readFloatLE(cursor + 4),
      bytes.readFloatLE(cursor + 8),
    )
    cursor += 12
    return pt
  })
}
const round = (n) => Math.round(n * 1e6) / 1e6
const gaps = (a, b) => a.map((v, i) => round(v.distanceTo(b[i])))
const first = {}
for (const [key, rate, name, length, tracks, keys, then] of data.runs) {
  const file = await loaded(new URL(key + '.glb', work), name)
  const states = grid[name]
  const rows = []
  const len = 2 * states.length - 1
  for (let n = 0; n < len; n++) {
    const godot = read()
    const nodes = file.sample(n / step)
    const web = marks.map(([k, x, y, z]) =>
      new Vector3(x, y, z).multiplyScalar(0.01).applyMatrix4(nodes[k].matrixWorld).multiplyScalar(1000),
    )
    const delta = gaps(godot, web)
    const peak = Math.max(...delta)
    if (!n) first[key + rate + name] = godot
    const i = Math.min(n >> 1, states.length - 2)
    const pads = []
    for (const [j, u] of states[i].feet.entries()) {
      const v = states[i + 1].feet[j]
      if (!u.planted || !v.planted || !u.goal.every((x, k) => v.goal[k] === x)) continue
      const pad = godot[4 + 4 * j]
      pads.push([
        j,
        round(Math.hypot(pad.x - u.goal[0] * 10, pad.z - (u.goal[2] + (speed(name) * n) / step) * 10)),
        round(Math.abs(pad.y)),
      ])
    }
    rows.push([peak, delta.indexOf(peak), pads])
  }

  cases.push({
    key,
    rate,
    name,
    length,
    tracks,
    keys,
    rows,
    then,
    ordered: then ? read() : null,
    webTracks: file.animation.tracks.length,
    webKeys: file.animation.tracks.reduce((s, t) => s + t.times.length, 0),
  })
}
if (cursor !== bytes.length) throw Error('Unexpected number of measurements')
for (const c of cases) {
  if (c.then) {
    c.direct = gaps(c.ordered, first[c.key + c.rate + c.then])
    delete c.ordered
  }
  if (c.key === 'Field') {
    const p = c.rows.flatMap((r) => r[2])
    console.log(
      c.rate,
      c.name,
      c.keys,
      Math.max(...c.rows.map((r) => r[0])),
      Math.max(...p.map((r) => r[1])),
      Math.max(...p.map((r) => r[2])),
      c.direct ? Math.max(...c.direct) : '',
    )
  }
}
const raw = Buffer.from(JSON.stringify({ version: data.version, spec, cases }) + '\n')
const file = new URL('reader-runs.json.gz', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, gzipSync(raw, { level: 9 }))
else if (!gunzipSync(readFileSync(file)).equals(raw)) throw Error('Reader output changed')

if (process.argv.includes('--switch')) {
  copyFileSync(
    new URL('../../skills/realism-lab/scripts/rigid_player.gd', import.meta.url),
    new URL('readback/rigid_player.gd', work),
  )
  const script = fileURLToPath(new URL('switch.gd', import.meta.url))
  const run = spawnSync(program, ['--path', project, '--headless', '--script', script, '--', root], {
    timeout: 1000 * 300,
    windowsHide: true,
    stdio: 'inherit',
  })
  if (run.error || run.status !== 0) throw run.error || Error('Switch test exited ' + run.status)
  const capture = readFileSync(new URL('switch.json', work))
  const saved = gunzipSync(readFileSync(new URL('switch-runs.json.gz', import.meta.url)))
  if (!saved.equals(capture)) throw Error('Transition mismatch')
}
