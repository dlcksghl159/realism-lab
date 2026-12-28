/** Check two rotating capsules in a common rotating frame and with independent motion. */
import { Vector3 as V, Quaternion as Q } from 'three'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { gzipSync, gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { swing } from '../../skills/realism-lab/scripts/swing.mjs'
import { moving, blade, obstacle } from '../../web/court/contact.js'
const tolerance = 1e-6
const opts = { budget: 192, tolerance }
const turn = (axis, a) => new Q().setFromAxisAngle(axis, a)
const tau = 2 * Math.PI
const v = (...p) => new V(...p)
function sequence(seed) {
  const r = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296
  const f = () => r() * 2 - 1
  const vec = (s = 1) => v(f(), f(), f()).multiplyScalar(s)
  return { r, f, vec, unit: () => vec().normalize() }
}

function piece(p, d, axis, angle, a, b, radius) {
  return { p, d, axis, angle, geom: { a, b, radius } }
}
const pose = (object, t) => ({
  p: object.p.clone().addScaledVector(object.d, t),
  q: turn(object.axis, object.angle * t),
})
const span = (obj, t0, t1) => moving(pose(obj, t0), pose(obj, t1))
const fixture = (x, y, t0 = 0, t1 = 1) => {
  const first = span(x, t0, t1)
  return swing({ ...first, blade: blade(first, x.geom), target: obstacle(span(y, t0, t1), y.geom) })
}
function common({ r, f, vec, unit }) {
  const axis = unit()
  const right = v().crossVectors(axis, unit()).normalize()
  const base = vec(1.2),
    d = vec(0.32)
  const ri = 0.061 + 0.58 * r()
  const radius = 0.005 + 0.03 * r(),
    other = 0.005 + 0.026 * r()
  const a = f() * Math.PI,
    b = f() * Math.PI,
    az = f() * Math.PI
  const dz = (radius + other) * 1.42 * f()
  const ax = right.clone().applyQuaternion(turn(axis, az))
  const start = right.clone().multiplyScalar(ri).addScaledVector(axis, dz)
  const end = start.clone().addScaledVector(right, 0.1 + r())
  const x = piece(
    base,
    d,
    axis,
    a,
    ax.clone().multiplyScalar(ri),
    ax.clone().multiplyScalar(ri + 0.1 + r()),
    radius,
  )
  const y = piece(base, d, axis, b, start, end, other)
  const saved = obstacle(span(y, 0, 1), y.geom)
  delete saved.spin
  const ref = swing({
    hub: base.toArray(),
    move: d.toArray(),
    axis: axis.toArray(),
    turn: a - b,
    blade: blade(span(x, 0, 1), x.geom),
    target: saved,
  })
  return { x, y, ref, measure: [ri, radius + other, a, b, az, dz] }
}
function independent(rng, hit) {
  const { vec, unit, r, f } = rng
  function sample() {
    const a = vec(0.68)
    const b = a.clone().addScaledVector(unit(), 0.09 + 0.77 * r())
    return piece(vec(1.32), vec(0.56), unit(), Math.PI * f(), a, b, 0.006 + r() * 0.032)
  }
  const x = sample(),
    y = sample()
  const t = 0.02 + 0.96 * r()
  const here = (p) => {
    const k = pose(p, t)
    return p.geom.a
      .clone()
      .lerp(p.geom.b, 0.08 + 0.84 * r())
      .applyQuaternion(k.q)
      .add(k.p)
  }
  if (hit) {
    y.p.add(here(x).sub(here(y))).addScaledVector(unit(), (x.geom.radius + y.geom.radius) * r() * 0.93)
  } else {
    const size = (a) => Math.max(a.geom.a.length(), a.geom.b.length()) + a.geom.radius
    const separation = size(x) + size(y) + x.d.clone().sub(y.d).length() + r() * 0.19 + 0.002
    y.p = x.p.clone().addScaledVector(unit(), separation)
  }
  return { x, y, t, hit }
}
function encode(r, t = 0, d = 1) {
  return [
    r.state === 'hit' ? 1 : r.state === 'clear' ? 0 : -1,
    r.samples,
    r.window ? t + d * r.window[0] : null,
    r.window ? t + d * r.window[1] : null,
  ]
}
function split(x, y, follow) {
  const l = fixture(x, y, 0, 0.5).trace({ ...opts, follow, tolerance: 2 * tolerance })
  const r = fixture(x, y, 0.5, 1).trace({ ...opts, follow, tolerance: 2 * tolerance })
  const row = l.state === 'clear' ? encode(r, 0.5, 0.5) : encode(l, 0, 0.5)
  row[1] = l.samples + r.samples
  return row
}
function check(f, follow, both) {
  const cfg = { ...opts, follow }
  const one = fixture(f.x, f.y),
    two = fixture(f.y, f.x)
  const ab = one.trace(cfg),
    ba = two.trace(cfg)
  const out = [encode(ab), encode(ba)]
  let separation = 0
  if (both) {
    if (f.hit) assert.ok(one.at(f.t).gap < 0)
    out.push(split(f.x, f.y, follow), split(f.y, f.x, follow))
  } else out.push(encode(f.ref.trace(cfg)))
  if (ab.state === 'hit') {
    assert.ok(one.at(ab.contact.phase).gap <= 0)
    const c = two.at(ab.contact.phase)
    const diff = (a, b) => (a && b ? v(...a).distanceTo(v(...b)) : 0)
    separation = Math.max(
      diff(c.targetPoint, ab.contact.bladePoint),
      diff(c.bladePoint, ab.contact.targetPoint),
    )
  }
  return [separation, ...out]
}

function boundaries() {
  const a = piece(v(0, 0, 0), v(), v(0, 1, 0), 0, v(0, 0, 0), v(0, 0, 0), 0.1)
  const b = piece(v(1, 0, 0), v(), v(0, 1, 0), Math.PI, v(0, 0, -1), v(0, 0, -1), 0.1)
  const probe = (k) => fixture(a, { ...b, p: v(1 + k, 0, 0) }).trace(opts)
  assert.equal(probe(0).state, 'hit')
  assert.equal(probe(0.20001).state, 'clear')
  // At a mathematical tangency a binary64 witness depends on rounding.
  const tangent = probe(0.2)
  assert.ok(tangent.state !== 'clear')
  assert.equal(fixture(a, a).trace().contact.phase, 0)
  const test = {
    hub: [0, 0, 0],
    axis: [0, 1, 0],
    turn: 0,
    blade: blade(span(a, 0, 1), a.geom),
    target: obstacle(span(b, 0, 1), b.geom),
  }
  assert.throws(
    () => swing({ ...test, target: { ...test.target, spin: { ...test.target.spin, axis: [0, 0, 0] } } }),
    RangeError,
  )
  assert.throws(
    () => swing({ ...test, target: { ...test.target, spin: { ...test.target.spin, turn: 7 } } }),
    RangeError,
  )
  return encode(tangent)
}
const first = sequence(81641),
  second = sequence(16907)
const data = { common: [], independent: [], tangent: boundaries() }
for (let i = 0; i < 4096; i++) {
  const c = common(first)
  data.common.push([c.measure, check(c, false, false), check(c, true, false)])
  const d = independent(second, i % 2 === 0)
  data.independent.push([[d.hit, d.t], check(d, false, true), check(d, true, true)])
}
const file = fileURLToPath(new URL('crossing.json.gz', import.meta.url))
if (process.argv.includes('--write')) writeFileSync(file, gzipSync(JSON.stringify(data), { level: 9 }))
const saved = JSON.parse(gunzipSync(readFileSync(file)))
for (const key of ['common', 'independent']) {
  assert.equal(saved[key].length, 4096)
  for (const [i, row] of data[key].entries()) {
    assert.deepEqual(row[0], saved[key][i][0])
    for (const f of [1, 2]) {
      const trial = row[f],
        prior = saved[key][i][f]
      assert.ok(trial[0] < 1e-9)
      for (let j = 1; j < trial.length; j++) assert.deepEqual(trial[j], prior[j])
    }
  }
  for (const f of [1, 2]) {
    const runs = data[key].flatMap((row) => row[f].slice(1))
    console.log(
      key,
      f,
      runs.length,
      'uncertain',
      runs.filter((x) => x[0] < 0).length,
      'max',
      Math.max(...runs.map((x) => x[1])),
    )
  }
}
console.log('Tangent', data.tangent)
