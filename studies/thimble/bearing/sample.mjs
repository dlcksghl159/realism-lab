/** Re-evaluate the shipped toy and compare the tables. --write regenerates them. */
import assert from 'node:assert/strict'
import { readFile, writeFile } from 'node:fs/promises'
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { turnPhase, runSupport, screenFacing, footChange } from '../../../skills/realism-lab/scripts/bootstep.mjs'
import { probes } from './rays.mjs'

const path = file => new URL(file, import.meta.url)
const save = process.argv[2] === '--write'
assert(process.argv.length === (save ? 3 : 2), 'Optional argument is --write')
const raw = await readFile(path('../../../docs/thimble/Thimble.glb'))
const { scene, animations } = await new GLTFLoader().parseAsync(
  raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), '',
)
const mixer = new T.AnimationMixer(scene)
const action = mixer.clipAction(animations.find(a => a.name === 'Run')).play()
const steps = Array.from({ length: 24 }, (_, i) => i)
const signs = [-1, 1]
const phase = i => (i % 24 + 24) % 24
const dist = (a, b) => Math.hypot(...a.map((v, k) => v - b[k]))
const speed = 2.25

// Studio millimetres. X runs along the desk, Z points up.
function point(node, x = 0, z = 0) {
  const p = new T.Vector3(x / 1000, z / 1000, 0)
    .applyMatrix4(scene.getObjectByName(node).matrixWorld)
  return [p.x * 1000, -p.z * 1000, p.y * 1000]
}
function sample(i) {
  action.time = i / 60
  mixer.update(0)
  scene.updateMatrixWorld(true)
  const row = { joint: point('Hips'), head: point('Head'), tip: point('Head', 25.04, -4.86) }
  for (const name of ['Near', 'Far']) {
    const f = name.toLowerCase()
    row[f] = point('Boot_' + name, 3.12)
    row[f + 'Toward'] = point('Boot_' + name, 11.31)
    row[f + 'Back'] = point('Boot_' + name, -5.07)
    row[f + 'Socket'] = point('Boot_' + name, 0, 6.86)
    row[f + 'Shin'] = point('Knee_' + name, 0, -10.84)
    row[f + 'Hip'] = point('Hip_' + name)
  }
  return row
}
const keys = steps.map(sample)
const place = ([x, y, z], face, offset = 0) => [offset + x * face, y * face, z]
// Cross-check the shorthand used by the sweeps against a real parent-node yaw.
scene.rotation.y = Math.PI
for (const i of steps) {
  const turned = sample(i)
  for (const name in turned) assert(dist(turned[name], place(keys[i][name], -1)) < 0.0001)
}
const extra = sample(17.25)
assert(Math.abs(dist(keys[3].near, extra.far) - 0.5625) < 0.0001)
assert(dist(extra.farShin, extra.farSocket) < 0.0001)
scene.rotation.y = 0
function boot(i, f, face, offset = 0, flat = false) {
  const p = suffix => {
    const [x, y, z] = place(keys[phase(i)][f + suffix], face, offset)
    return flat ? [x, z] : [x, y, z]
  }
  return { center: p(''), toe: p('Toward'), heel: p('Back') }
}

// Two schedules. Compare at the cut, then compare a full step after the cut.
const cuts = [['i','foot','j','left','delay','samePhase','sprite','toe','segment','yaw',
  'yawToe','handoff','pinGap','pinReach','otherReach','step','noStep','stepFirst']]
for (const i of steps) {
  const { foot: f, age } = runSupport(i)
  const j = turnPhase(i)
  const { foot: next, remaining } = runSupport(j)
  assert.equal(f, next)
  assert.equal(age, remaining)
  const row = [i, f ?? 'air', j, remaining ?? '.', f ? age + 1 : 0]
  if (!f) {
    cuts.push(row.concat(Array(cuts[0].length - row.length).fill('.')))
    continue
  }
  const old = boot(i, f, 1)
  const other = f === 'near' ? 'far' : 'near'
  const flat = (tick, step = 0) => footChange(boot(i, f, 1, 0, true), boot(tick, f, -1, -step, true))
  const sprite = flat(j)
  const yaw = footChange(old, boot(j, f, -1))
  const swap = footChange(old, boot(j + 12, other, -1))
  const lock = (tick, name) => dist(keys[i][f + 'Socket'], place(keys[phase(tick)][name], -1))
  const after = tick => runSupport(tick).foot === f ? flat(tick, speed).center : '.'
  cuts.push(row.concat(flat(i).center, sprite.center, sprite.toe, sprite.unordered,
    yaw.center, yaw.toe, swap.center, lock(j, f + 'Shin'), lock(j, f + 'Hip'),
    lock(j + 12, other + 'Hip'), after(j + 1), after(j), after(turnPhase(i + 1))))
}

// 128 mm high at the target. Mirror a view only after projecting both arrows.
function camera(degrees, perspective, size, aspect = 1) {
  const angle = degrees * Math.PI / 180
  const camera = perspective
    ? new T.PerspectiveCamera(360 / Math.PI * Math.atan(64 / 380), aspect, 1, 800)
    : new T.OrthographicCamera(-64 * aspect, 64 * aspect, 64, -64, 1, 800)
  camera.position.set(380 * Math.sin(angle), 47, 380 * Math.cos(angle))
  camera.lookAt(0, 47, 0)
  camera.updateMatrixWorld(true)
  return ([x, y, z], mirror) => {
    const ndc = new T.Vector3(x, z, -y).project(camera)
    if (Math.max(Math.abs(ndc.x), Math.abs(ndc.y), Math.abs(ndc.z)) > 1) return null
    return [(1 + mirror * ndc.x) * size * aspect / 2, (1 - ndc.y) * size / 2]
  }
}
function read(project, i, want, face, mirror, offset = 0) {
  const row = keys[phase(i)]
  const head = place(row.head, face, offset)
  const tip = place(row.tip, face, offset)
  const axis = [head[0] + 25.04 * want, head[1], head[2]]
  return screenFacing(p => project(p, mirror), [head, axis], [head, tip])
}
const views = [['deg','lens','px','face','match','wrong','ambiguous','minWant','maxWant','minTip','maxTip',
  'oppositeMatches','oppositeAmbiguous']]
for (let angle = 0; angle <= 180; angle++) {
  for (const lens of ['flat', 'persp']) for (const size of [24, 48]) {
    const project = camera(angle, lens === 'persp', size)
    for (const face of signs) {
      const count = { match: 0, wrong: 0, ambiguous: 0 }
      const want = [], tip = []
      let falseMatch = 0, uncertain = 0
      for (const i of steps) {
        const a = read(project, i, face, face, 1)
        const b = read(project, i, face, face, -1)
        assert(a.state !== 'clipped' && b.state === a.state)
        const opposite = read(project, i, face, -face, 1)
        assert(opposite.state !== 'clipped')
        falseMatch += Number(opposite.state === 'match')
        uncertain += Number(opposite.state === 'ambiguous')
        assert(Math.abs(a.wantedDx + b.wantedDx) + Math.abs(a.shownDx + b.shownDx) < 1e-10)
        count[a.state]++
        want.push(a.wantedDx)
        tip.push(a.shownDx)
      }
      views.push([angle, lens, size, face, count.match, count.wrong, count.ambiguous,
        Math.min(...want), Math.max(...want), Math.min(...tip), Math.max(...tip), falseMatch, uncertain])
    }
  }
}

// Tick zero is the cut itself. t=24 closes the last interval without counting the pose twice.
const passes = [['policy', 'base', 'move', 'mirror', 'travel', 'first', 'matched',
  'planted', 'slid', 'maxCenter', 'maxTip', 'lost', 'sameBoot', 'sameCenter', 'sameToe']]
const side = camera(0, false, 24, 2)
for (const policy of ['forward', 'stale', 'rewind', 'backward', 'turn', 'late', 'air', 'swap', 'skip']) {
  for (const [base, carrier, pan] of [['A', 0, 0], ['B', 3.5, 0.4]]) {
    for (const move of signs) for (const mirror of signs) {
      const want = policy === 'backward' ? -move : move
      const relative = move * speed + carrier - pan
      let first = 0, matched = 0, planted = 0, slid = 0, center = 0, toe = 0
      let lost = 0, sameBoot = 0, sameCenter = 0, sameToe = 0
      for (const i of steps) {
        let prev = null
        const start = runSupport(i)
        for (let t = 0; t <= 24; t++) {
          const reverse = ['rewind', 'backward'].includes(policy) ||
            (policy === 'late' && !t) || (policy === 'air' && start.foot && t <= start.age)
          const face = reverse || policy === 'stale' ? -move : move
          let k = turnPhase(i) + t
          if (reverse) k = i - t
          else if (policy === 'stale' || policy === 'forward') k = i + t
          else if (policy === 'swap') k += 12
          else if (policy === 'skip' && start.foot) k = i + start.remaining + 1 + t

          if (t < 24) {
            const a = read(side, k, want, face, mirror, relative * (t - 12))
            assert(a.state === 'match' || a.state === 'wrong')
            if (a.state === 'match') {
              matched++
              if (!t) first++
            }
          }
          const { foot } = runSupport(k)
          const world = (carrier + move * speed) * t
          const sample = foot && boot(k, foot, face, world - carrier * t)
          if (!t && start.foot) {
            if (!foot) lost++
            else {
              const delta = footChange(boot(i, start.foot, -move), sample)
              sameBoot += Number(start.foot === foot)
              sameCenter += Number(delta.center <= 0.0001)
              sameToe += Number(delta.toe <= 0.0001)
            }
          }
          if (foot && foot === prev?.foot) {
            const delta = footChange(prev.sample, sample)
            planted++
            slid += Number(delta.center > 0.0001)
            center = Math.max(center, delta.center)
            toe = Math.max(toe, delta.toe)
          }
          prev = { foot, sample }
        }
      }
      const u = t => side([t * relative, 0, 0], mirror)[0]
      passes.push([policy, base, move, mirror, Math.sign(u(1) - u(0)),
        first, matched, planted, slid, center, toe, lost, sameBoot, sameCenter, sameToe])
    }
  }
}

const unit = p => p
const right = [[0,0],[1,0]]
const temp = new Float64Array(2)
function reuse(p) {
  temp.set(p)
  return temp
}
assert.deepEqual(screenFacing(reuse, right, right),
  { state: 'match', wantedDx: 1, shownDx: 1 })
assert.deepEqual(screenFacing(unit, right, [null,right[0]]),
  { state: 'clipped', wantedDx: 1, shownDx: null })
assert.deepEqual(runSupport(20), { foot: 'far', age: 8, remaining: 0 })
assert.deepEqual(runSupport(20.25), { foot: null, age: null, remaining: null })
const small = { center: [0,0], toe: [1,0], heel: [-1,0] }
assert.deepEqual(footChange(small, { ...small, toe: small.heel, heel: small.toe }),
  { center: 0, toe: 2, heel: 2, unordered: 0 })
// Exercise the portable helper beyond integer keys. This checks the phase model only.
for (let n = -2048; n <= 2048; ++n) {
  const tick = n / 32
  const j = turnPhase(tick)
  const a = runSupport(tick)
  const b = runSupport(j)
  assert(j >= 0 && j < 24)
  assert.equal(turnPhase(j), phase(tick))
  assert.equal(a.foot, b.foot)
  assert.equal(a.age, b.remaining)
}
assert.equal(turnPhase(-0.75, 3, 10), 3.75)
assert.deepEqual(runSupport(15.5), { foot: 'far', age: 3.5, remaining: 4.5 })
assert.equal(screenFacing(unit, right, right).state, 'match')
assert.equal(screenFacing(unit, right, [...right].reverse()).state, 'wrong')
assert.equal(screenFacing(unit, right, right, 1.0001).state, 'ambiguous')
assert.equal(screenFacing(unit, right, [right[0], right[0]], 0).state, 'ambiguous')
assert.equal(read(side, 1, 1, 1, 1, 110).state, 'clipped')
assert.throws(() => turnPhase(4, 8, 8))
assert.throws(() => runSupport(Infinity))
assert.throws(() => footChange(boot(1, 'near', 1), boot(1, 'near', 1, 0, true)))
assert.throws(() => screenFacing(unit, right, [[NaN, 0], right[0]]))

function table(rows) {
  return rows.map(r => r.map(n => typeof n === 'number' ? +n.toFixed(4) : n).join('\t')).join('\n') + '\n'
}
const dump = keys.map(k => JSON.stringify(k, (_, n) => typeof n === 'number' ? +n.toFixed(7) : n))
const { rows, rgb } = probes(scene, sample)
const files = { 'keys.json': '[\n' + dump.join(',\n') + '\n]\n',
  'cuts.tsv': table(cuts), 'views.tsv': table(views), 'passes.tsv': table(passes),
  'rays.tsv': table(rows), 'rays.rgb': rgb }
for (const [name, text] of Object.entries(files)) {
  if (save) await writeFile(path(name), text)
  else assert((await readFile(path(name))).equals(Buffer.from(text)), 'Different data in ' + name)
}
console.log('Three r' + T.REVISION, save ? 'wrote' : 'verified',
  keys.length, 'keys,', views.length - 1, 'views,', passes.length - 1, 'stride sweeps and',
  rows.length - 1, 'surface probes.')
