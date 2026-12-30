// Replay straight tunnel passes with the installed camera functions. Node only.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { castBoom, resolveBoom, followBoom } from '../../skills/realism-lab/scripts/boom.mjs'

const file = name => new URL(name, import.meta.url)
const read = name => readFileSync(file(name), 'utf8').replace(/\r/g, '')
const { boxes, paths, cases } = JSON.parse(read('routes.json'))
const skin = { skin: 0.03 }
const rules = ['retry', 'full', 'match', 'fixed']
const later = ['ease1', 'ease2', 'ease4']
const unit = x => x.toFixed(6)
const mode = process.argv[2] ?? '--check'
assert(['--first', '--record', '--trace', '--check'].includes(mode))

// A previous plane is a candidate to cast again. Never reuse yesterday's eye.
function choose(rule, rig, scene, floor, previousNear, previous, hz) {
  const small = near => resolveBoom({ ...rig, near }, scene, floor, skin)
  if (rule === 'fixed') return small(floor)
  if (rule === 'retry' || previousNear >= rig.near) return small(rig.near)
  if (later.includes(rule)) {
    const larger = small(rig.near)
    if (larger.blocked || larger.near <= previousNear) return larger
    const fits = previous.distance >= larger.near - 1e-9 &&
                 previous.distance <= larger.distance + 1e-9
    if (fits && larger.distance > larger.near + 1e-9) return larger
    const held = small(previousNear)
    if (held.blocked) return larger
    const request = Math.max(larger.distance, previous.distance - Number(rule.at(-1)) / hz)
    return { ...held, request: Math.min(held.distance, request) }
  }
  const standard = castBoom(rig, scene, skin)
  if (!standard.blocked && standard.distance === rig.length) return standard
  const held = small(previousNear)
  if (rule === 'match' && !standard.blocked &&
      (held.blocked || standard.distance + 1e-9 >= held.distance)) return standard
  return held
}

function run({ id, boxes: names, path = 'return', hz = 60, floor = .1,
               fov = 90, aspect = [16, 9] }, rule) {
  const scene = names.map(name => boxes[name])
  const rig = { back: [0, 0, 1], vFov: fov * Math.PI / 180, near: .2,
                aspect: aspect[0] / aspect[1], length: 4 }
  const route = paths[path]
  const last = route.at(-1)[0] * hz
  const log = createHash('sha256')
  const stops = []
  let previous = null, near = rig.near, segment = 1
  let inward = 0, outward = 0, changes = 0, failed = 0, at10 = 0, at5 = 0
  for (let i = 0; i <= last; i++) {
    if (i > route[segment][0] * hz) segment++
    const [a, za] = route[segment - 1], [b, zb] = route[segment]
    // Form the integer weighted sum before dividing. Both legs hit the same z.
    const z = (za * (b * hz - i) + zb * (i - a * hz)) / ((b - a) * hz)
    const spec = { ...rig, anchor: [0, 1.5, z] }
    const choice = choose(rule, spec, scene, floor, near, previous, hz)
    const command = { near: choice.near, blocked: choice.blocked,
                      distance: choice.request ?? choice.distance }
    const state = followBoom(previous, command, 1 / hz, .12)
    if (mode === '--trace') console.log([i, i / hz, z, choice.near,
      choice.blocked ? '-' : choice.distance, state?.distance ?? '-'].join('\t'))
    if (choice.blocked) {
      assert.equal(state, null)
      failed++
      log.update('gap\n')
      previous = null
      near = rig.near
      continue
    }
    const d = state.distance
    assert(d >= choice.near && d <= command.distance &&
           command.distance <= choice.distance && choice.distance <= rig.length)
    if (previous) {
      inward = Math.max(inward, previous.distance - d)
      outward = Math.max(outward, d - previous.distance)
      if (near !== choice.near) changes++
    }
    near = choice.near
    if (i < last && near === .1) at10++
    if (i < last && near === .05) at5++
    if (za === zb && i === b * hz) stops.push(unit(d))
    log.update(Math.round(100 * near) + ' ' + Math.round(1e6 * d) + '\n')
    previous = state
  }
  return [id, rule, last + 1, failed, changes, unit(inward), unit(outward),
          unit(at10 / hz), unit(at5 / hz), stops.join(',') || '-', log.digest('hex')]
}

if (mode === '--trace') {
  const task = cases.find(row => row.id === process.argv[3])
  const rule = process.argv[4]
  assert(task && [...rules, ...later].includes(rule), 'Expected case and rule, e.g. --trace roof retry')
  console.log('tick\ts\tanchor_z_m\tnear_attempt_m\tlimit_m\tarm_m')
  run(task, rule)
} else for (const [name, options] of [['results.tsv', rules], ['return.tsv', later]]) {
  if (mode === '--first' && options === later) continue
  const table = ['route\trule\tsamples\trejected\tchanges\tin_m\tout_m\tat10_s\tat5_s\tstops_m\ttrace_sha256']
  for (const c of cases) {
    if (mode === '--first' && c.reserved) continue
    if (c.later && options === rules) continue
    for (const rule of options) table.push(run(c, rule).join('\t'))
  }
  const text = table.join('\n') + '\n'
  if (mode === '--first') process.stdout.write(text)
  if (mode === '--record') writeFileSync(file(name), text)
  if (mode === '--check') {
    assert.equal(read(name), text)
    console.log('Verified ' + (table.length - 1) + ' camera replays in ' + name)
  }
}
