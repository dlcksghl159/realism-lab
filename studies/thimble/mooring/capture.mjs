/** CPU replay of the room's actual puppet. Pass --write to replace only the three trace files. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import { gunzipSync, gzipSync } from 'node:zlib'
import { REVISION } from 'three'
import { readPuppet } from '../../../web/thimble/room/skeleton.mjs'
import { at } from './fixtures.mjs'
import { anchorGap, loopSummary } from './local.mjs'

const write = process.argv[2] === '--write'
assert.equal(process.argv.length, write ? 3 : 2)
const file = name => new URL(name, import.meta.url)
const raw = await readFile(file('../../../docs/thimble/Thimble.glb'))
const puppet = await readPuppet(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length))
const rad = Math.PI / 180
const marks = ['origin', 'joint', 'head', 'tip', 'near', 'far', 'nearToward', 'farToward',
  'nearBack', 'farBack']

function pose(draw) {
  puppet.pose({ ...draw, slope: draw.tilt * rad, actorYaw: 0 })
  return puppet.marks((x, y, z) => [x, y, z])
}

function header(points) {
  return points.flatMap(p => ['X', 'Y', 'Z'].map(k => p + k))
}

async function record(name, rows, compressed) {
  const lines = rows.map(row => row.map(x => {
    if (typeof x !== 'number') return x
    assert(Number.isFinite(x))
    return +x.toFixed(7)
  }).join('\t'))
  const text = lines.join('\n') + '\n'
  if (write) {
    const output = compressed ? gzipSync(text, { level: 9 }) : text
    await writeFile(file(name), output)
  } else {
    const data = await readFile(file(name))
    const saved = (compressed ? gunzipSync(data) : data).toString().replaceAll('\r\n', '\n')
    assert(saved === text, 'Trace differs from ' + name)
  }
  console.log(name, lines.length - 1, 'readings')
}

// The left limit of the wrap has its own row, then the exact wrap activates drawing 0.
const keys = [['action', 'quarter', ...header(marks)]]
const rest = []
for (const action of ['Run', 'Rest']) {
  for (let i = 0; i <= 97; i++) {
    const q = i === 96 ? 'pre' : i === 97 ? 96 : i
    const draw = at(q === 'pre' ? 24 - 2 ** -32 : q / 4, { action }).draw
    const points = pose(draw)
    keys.push([action, q, ...marks.flatMap(k => points[k])])
    if (action === 'Rest' && i < 96) rest.push(points)
  }
}

const controls = ['clean', 'leak', 'reset', 'pulse', 'needle']
const paths = [...controls, 'carrier', 'hidden', 'copy',
  'pin', 'depth', 'ramp', 'flat']
const anchors = ['origin', 'joint', 'near', 'far']
const frames = [['path', 'sample', 'table', 'tilt', 'pan', 'panY', 'planX', 'planY',
  'bodyX', 'bodyY', ...header(anchors)]]
for (const name of paths) {
  for (let i = 0; i <= 480; i++) {
    const tick = i / 4
    const ramp = name === 'ramp' || name === 'flat'
    const hide = name === 'hidden' || name === 'copy'
    const ride = name === 'carrier' || hide
    const scene = at(tick, {
      fault: hide ? 'leak' : controls.includes(name) ? name : 'clean',
      action: ramp ? 'Run' : 'Rest',
      table: ramp ? -tick / 4 : ride ? -tick / 8 : 0,
      tilt: ramp ? 12 : 0,
      travel: ramp ? 2.25 * tick : 0,
    })
    const { draw, body: plan } = scene
    const pan = hide ? 0 : plan.x
    const panY = hide ? -tick / 40 : plan.y
    if (name === 'pin') {
      draw.x += rest[0].joint[0] - rest[i % 96].joint[0]
      draw.y += rest[0].joint[1] - rest[i % 96].joint[1]
    }
    if (name === 'depth') draw.z += tick / 8
    if (name === 'flat') {
      // Hold the visual origin at world height 0. Keep world X and orientation.
      draw.x = plan.x * Math.cos(draw.tilt * rad)
      draw.y = -plan.x * Math.sin(draw.tilt * rad)
    }
    const points = pose(draw)
    const body = name === 'copy' ? points.origin.slice(0, 2) : [plan.x, plan.y]
    frames.push([name, i, draw.table, draw.tilt, pan, panY, plan.x, plan.y, ...body,
      ...anchors.flatMap(k => points[k])])
  }
}
// Open at each of the 24 drawings. The pinned joint uses that opening pose as its target.
const starts = [['path', 'start', 'initial', 'net', 'peak', 'jump', 'repeat', 'off60',
  'off15', 'snap', 'nudge']]
for (const name of [...controls, 'pin']) {
  for (let start = 0; start < 24; start++) {
    const gaps = []
    for (let i = 0; i <= 480; i++) {
      const { draw, body } = at(i / 4, { start, fault: name === 'pin' ? 'clean' : name })
      if (name === 'pin') {
        const hip = rest[(i + 4 * start) % 96].joint
        draw.x = rest[4 * start].joint[0] - hip[0]
        draw.y = rest[4 * start].joint[1] - hip[1]
      }
      const [x, y, z] = pose(draw).origin
      gaps.push(anchorGap({ x, y, z }, body))
    }
    const { net, peak, jump, repeat } = loopSummary(gaps, 96)
    const samples = gaps.slice(0, -1)
    const whole = samples.filter((_, i) => i % 4 === 0)
    const moved = dx => whole.filter(g => Math.round(dx + g.along * 0.375) ||
      Math.round(-g.lift * 0.375)).length
    const away = g => g.distance > 0.0001
    starts.push([name, start, gaps[0].distance, net.distance, peak.distance, jump.distance,
      repeat.distance, samples.filter(away).length, whole.filter(away).length, moved(0), moved(7 / 32)])
  }
}
puppet.dispose()
console.log('Three r' + REVISION)
await record('keys.tsv', keys, false)
await record('trace.tsv.gz', frames, true)
await record('starts.tsv', starts, false)
