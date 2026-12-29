// Bake only while a part can move. Dump the original mesh before changing it.
import { closeSync, openSync, writeSync, writeFileSync, mkdirSync } from 'node:fs'
import { endianness } from 'node:os'
import { join } from 'node:path'
import assert from 'node:assert/strict'
import { kingfisher } from '../../../web/reed/actor.mjs'
import { eyeSurface } from '../../../web/reed/bird.mjs'
import { V } from '../../../web/reed/form.mjs'
import { LOOP, behavior } from '../../../web/reed/track.mjs'
import { samples, wings } from './poses.mjs'

const folder = process.argv[2]
assert.ok(folder, 'Provide a scratch folder')
assert.equal(endianness(), 'LE')
mkdirSync(folder, { recursive: true })

const bird = kingfisher(undefined, 1, false, true)
const pieces = { ...bird.pose, blink: bird.pose.head.children[0] }
const meta = { parts: {}, times: [], wings: [], feet: [], frame: [], loop: LOOP }

// Map each column to a fraction of the exposed cap. The source uses
// an index range and the GLB uses a fixed topology. Compare both.
const cap = pieces.blink.geometry
function membrane(amount) {
  const { position, normal, uv } = cap.attributes
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i) * amount,
      v = uv.getY(i)
    const a = (u * 2 - 1) * 1.08,
      b = (2 * v - 1) * Math.sqrt(Math.max(1e-6, 1.18 - a * a))
    const r = Math.hypot(a, b)
    const { p, n } = eyeSurface(i < position.count / 2 ? 1 : -1, true)(
      Math.atan2(b, a),
      r,
      2.245 - 1.31 * r * r,
    )
    p.sub(V(-3, 63, 0))
    position.setXYZ(i, p.x, p.y, p.z)
    normal.setXYZ(i, n.x, n.y, n.z)
  }
}

const raw = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength)
function save(name, array) {
  writeFileSync(join(folder, name + '.bin'), raw(array))
}
for (const [key, mesh] of Object.entries(pieces)) {
  const { attributes, index } = mesh.geometry
  const { name } = mesh
  const labels = Object.keys(attributes)
  meta.parts[key] = { name, labels, count: attributes.position.count, offset: mesh.position.toArray() }
  save(key + '-indices', Uint32Array.from(index.array))
  for (const label of labels) save(key + '-' + label, attributes[label].array)
}
bird.step(0)
const all = Object.fromEntries(
  [...wings, 'legs', 'blink'].map((name) => [name, openSync(join(folder, name + '.bin'), 'w')]),
)
function record(key) {
  const { position, normal } = pieces[key].geometry.attributes
  for (const attr of [position, normal]) {
    const bytes = raw(attr.array)
    assert.equal(writeSync(all[key], bytes), bytes.length)
  }
}
const fine = Number(process.argv[3] || 1920)
const rest = 120
const shift = Number(process.argv[4] || 0)
assert.ok(Number.isSafeInteger(fine) && fine > 0 && fine % 5 === 0)
// STEP keys need the actual column crossings, even at rest.
const column = (t) => Math.round(behavior(t).blink * 29)
meta.lid = [[0, column(0)]]
for (let i = 1; i <= Math.round(1920 * LOOP); i++) {
  const after = column(i / 1920),
    before = meta.lid.at(-1)[1]
  if (after === before) continue
  assert.equal(Math.abs(after - before), 1)
  let a = (i - 1) / 1920,
    b = i / 1920
  for (let j = 0; j < 18; j++) {
    const mid = (a + b) / 2
    if (column(mid) === after) b = mid
    else a = mid
  }
  meta.lid.push([b, after])
}
meta.hz = fine
meta.shift = shift
const trim = (a) => (shift ? a : a.slice(0, -1))
meta.times = [
  ...trim(samples(0, 7.4, rest, shift)),
  ...samples(7.4, 10, fine, shift),
  ...samples(10, LOOP, rest, shift).slice(shift ? 0 : 1),
]
try {
  const m = bird.markers()
  meta.bill = V(-64.25, 73.41, 0).sub(pieces.head.position).toArray()
  meta.eye = pieces.head.worldToLocal(m.a).toArray()
  for (const [j, time] of meta.times.entries()) {
    const s = bird.step(time)
    const { model, pose } = bird
    meta.frame.push([
      ...model.position.toArray(),
      ...model.quaternion.toArray(),
      ...pose.head.quaternion.toArray(),
      ...pose.tail.quaternion.toArray(),
      s.fan,
      s.blink,
      s.tuck,
      s.spread,
      s.release,
      s.lift,
    ])
    if (time >= 7.4 && time <= 10) {
      for (const key of wings) record(key)
      meta.wings.push(j)
    }
    if (s.tuck !== 1 || meta.frame[j - 1]?.[17] !== 1 || behavior(meta.times[j + 1] ?? 0).tuck !== 1) {
      record('legs')
      meta.feet.push(j)
    }
  }
  for (let i = 0; i <= 29; i++) {
    membrane(i / 29)
    record('blink')
  }
  const { position } = cap.attributes
  for (let i = 0; i < position.count * 3; i++) {
    assert.ok(Number.isFinite(position.array[i]))
  }
} finally {
  for (const f of Object.values(all)) closeSync(f)
}
writeFileSync(join(folder, 'actor.json'), JSON.stringify(meta) + '\n')
console.log(
  folder,
  meta.times.length,
  'body samples',
  meta.wings.length,
  'wings',
  meta.feet.length,
  'feet',
)
