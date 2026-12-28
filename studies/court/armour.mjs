import assert from 'node:assert/strict'
import { writeFileSync, readFileSync } from 'node:fs'
import { poses } from '../../web/court/poses.js'
import { neutralFeet } from '../../web/court/rig.js'
import { actions, pointAt, smooth } from '../../web/court/motion.js'
import { blendFrame } from '../../web/court/bout.js'
import { armour } from '../../web/court/plates.js'
import { articulated, labels } from './separation.mjs'
import { stream } from '../../web/court/fall.js'

const variants = ['end', 'trim', 'coat', 'plates', 'bevel', 'short', 'rim', 'badge']
const moves = ['counter', 'slash', 'high', 'cross']
const still = ['ready', 'overhead', 'low', 'open', 'slip']
const first = 91073
export function grid() {
  const list = []
  for (const move of moves)
    for (const pose of still)
      for (const range of [1.075, 1.274, 1.461, 1.592, 1.711, 1.849])
        for (const dx of [-0.395, 0, 0.395])
          list.push({
            move,
            pose,
            range,
            dx,
            turn: 0,
            speed: 0,
            forward: 0,
            spin: 0,
            reach: 0,
            age: 0,
            lean: 0,
          })
  return list
}
export function moving(count = 768, seed = first) {
  const r = stream(seed)
  const list = []
  const choices = ['cross', 'high', 'slip', 'open', 'ward', 'slash', 'hurt', 'answer']
  while (list.length < count) {
    const move = moves[list.length % 4]
    const pose = choices[Math.floor(r() * choices.length)]
    const age = Math.floor(r() * Math.max(1, actions[pose].finish - 14))
    list.push({
      move,
      pose,
      range: 0.951 + r() * 0.988,
      dx: r() * 1.477 - 0.738,
      turn: r() * 2.68 - 1.34,
      speed: r() * 7.48 - 3.74,
      forward: r() * 3.72 - 1.86,
      spin: r() * 7.118 - 3.559,
      reach: r() * 0.299,
      age,
      lean: r() * 0.358 - 0.179,
      advanced: true,
    })
  }
  return list
}
function frame(x, z, yaw, pose) {
  const f = { x, z, yaw, pose, feet: neutralFeet, moving: [false, false], flex: 0, lockFloor: true }
  f.weapon = pointAt(f, pose)
  return f
}
export function posesAt(test) {
  const { move, pose, range, dx, turn, speed, forward, spin, reach, age, lean, advanced } = test
  const attack = actions[move]
  const n = attack.end - attack.start
  const tape = []
  for (let i = 0; i <= n; i++) {
    const t = (i - n * 0.5) / 120
    const anchor = reach * (smooth(i / n) - 0.5)
    const guard = advanced ? actions[pose].sample(age + i) : poses[pose]
    tape.push([
      frame(0, anchor, lean, attack.sample(attack.start + i)),
      frame(dx + speed * t, range + forward * t, Math.PI + turn + spin * t, guard),
    ])
  }
  return tape
}
const at = (tape, i, f) => tape[i - 1].map((p, k) => blendFrame(p, tape[i][k], f))
export function scan(tape, count) {
  let begin = -1,
    hits = 0,
    span = 0,
    run = 0
  for (let j = 0; j <= (tape.length - 1) * count; j++) {
    const frames = j ? at(tape, Math.ceil(j / count), (((j - 1) % count) + 1) / count) : tape[0]
    if (articulated(...frames)) {
      if (begin < 0) begin = j / count
      hits++
      span = Math.max(span, ++run)
    } else run = 0
  }
  return { begin, hits, span }
}
export function predict(tape, policy, prune = false) {
  let samples = 0,
    unsure = 0,
    used = 0
  for (let i = 1; i < tape.length; i++) {
    const [a, b] = tape[i - 1],
      [c, d] = tape[i]
    const hit = armour(a.weapon, c.weapon, b, d, 0, policy, prune)
    const reject = prune ? hit : armour(a.weapon, c.weapon, b, d, 0, policy, true)
    assert.deepEqual(reject.first, hit.first)
    assert.equal(reject.unresolved, hit.unresolved)
    used += reject.samples
    samples += hit.samples
    unsure += +hit.unresolved
    if (hit.first) {
      const { phase, bladePoint, other } = hit.first
      const witness = articulated(...at(tape, i, phase), true, bladePoint)
      assert(witness.marker >= 0 && witness.blade >= 0 && witness.gap >= 0)
      return {
        tick: Math.round((i - 1 + phase) * 1e5) / 1e5,
        zone: other,
        ...Object.fromEntries(['gap', 'marker', 'blade'].map((k) => [k, witness[k].toFixed(3)])),
        part: witness.part,
        samples,
        used,
        unsure,
      }
    }
  }
  return { tick: -1, zone: -1, gap: -1, marker: -1, blade: -1, part: '.', samples, used, unsure }
}
function run(tests, key, pitch = 8) {
  const rows = []
  for (const [id, test] of tests.entries()) {
    const tape = posesAt(test)
    const ref = scan(tape, pitch)
    const dense = key === 'moving' && id % 16 === 0 ? scan(tape, pitch * 2) : { begin: -1, hits: -1 }
    if (dense.hits >= 0) assert(dense.hits >= ref.hits)
    for (const policy of variants)
      rows.push({
        id,
        move: test.move,
        stance: test.pose,
        policy,
        ...ref,
        fine: dense.begin,
        more: dense.hits,
        ...predict(tape, policy),
      })
    if (id % 80 === 79) console.log(id + 1, '/', tests.length)
  }
  const fields = Object.keys(rows[0])
  const csv = [fields.join(','), ...rows.map((r) => fields.map((k) => r[k]).join(','))].join('\n') + '\n'
  const path = new URL('armour-' + key + '.csv', import.meta.url)
  if (process.argv.includes('--write')) writeFileSync(path, csv)
  else if (!process.argv.includes('--smoke'))
    assert.equal(readFileSync(path, 'utf8').replaceAll('\r', ''), csv)
  const summary = variants.map((policy) => {
    const a = rows.filter((x) => x.policy === policy)
    const hit = a.filter((x) => x.tick >= 0)
    const long = a.filter((x) => x.hits >= 4)
    const missed = long.filter((x) => x.tick < 0)
    const p95 = (list, k) =>
      list.map((x) => Number(x[k])).sort((a, b) => a - b)[Math.ceil(0.95 * list.length) - 1]
    return {
      policy,
      n: a.length,
      hit: hit.length,
      long: long.length,
      miss: missed.length,
      extra: hit.filter((x) => !x.hits).length,
      far: hit.filter((x) => x.gap > 30).length,
      p95: p95(hit, 'gap'),
      offset: p95(hit, 'marker'),
      samples: p95(a, 'samples'),
      unsure: a.reduce((s, x) => s + x.unsure, 0),
    }
  })
  console.table(summary)
}
if (process.argv[1]?.endsWith('armour.mjs')) {
  console.log(labels())
  if (process.argv.includes('--smoke'))
    run(
      grid().filter((_, i) => i % 17 === 0),
      'smoke',
    )
  else if (process.argv.includes('--motion')) run(moving(), 'moving')
  else run(grid(), 'grid')
}
