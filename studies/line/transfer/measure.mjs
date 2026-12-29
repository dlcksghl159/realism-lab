/** All metric distances are in millimetres, serialized reader transforms in metres. */
import { Vector3, Matrix4, Quaternion, VectorKeyframeTrack, QuaternionKeyframeTrack } from 'three'
import { keys } from './motion.mjs'
import assert from 'node:assert/strict'
export const intervals = [8, 16, 24, 30, 60, 120]
function grid(n, shift = 0) {
  return Array.from({ length: n }, (_, i) => (i + shift) / n)
}
export const times = Array.from(
  new Set([...grid(720), ...intervals.flatMap((n) => grid(n, 0.5)), 1]),
).sort((a, b) => a - b)
export const reverse = [1, 0, 0.875, 0.25, 0.125, 0.75, 0.5, 0, 0.5, 1]
export const probes = times.concat(reverse)
const mat = new Matrix4(),
  p = new Vector3(),
  q = new Quaternion(),
  s = new Vector3()
function components({ translation, rotation, scale }) {
  return mat.compose(p.fromArray(translation), q.fromArray(rotation), s.fromArray(scale)).toArray()
}
export function evaluate(input, rate, spin = rate) {
  const parts = input.names.map((name, index) => ({ name, index, node: index }))
  const tracks = keys(input.motion, parts, rate, { spin })
  for (const t of tracks) {
    const Track = t.path === 'rotation' ? QuaternionKeyframeTrack : VectorKeyframeTrack
    const track = new Track(
      '.' + t.path,
      t.samples.map((_, i) => i / t.n),
      t.samples.flat(),
    )
    t.evaluate = track.createInterpolant()
  }
  const pose = input.motion.sample(0)
  const values = probes.map((t) => {
    for (const track of tracks) pose[track.node][track.path] = track.evaluate.evaluate(t)
    return pose.map(components)
  })
  return { values, keys: tracks.reduce((a, b) => a + b.samples.length, 0), tracks: tracks.length }
}
export function loadMatrices(flat, count) {
  assert.equal(flat.length, probes.length * count * 16)
  let k = 0
  return probes.map(() => Array.from({ length: count }, () => flat.subarray(k, (k += 16))))
}
function point(m, x = 0) {
  return [m[0] * x + 1000 * m[12], m[1] * x + 1000 * m[13]]
}
// Designed to coincide in the side view. The wheels and rods occupy separate layers.
export function gaps(pose) {
  const out = {}
  function meet(key, a, b) {
    out[key] = Math.hypot(a[0] - b[0], a[1] - b[1])
  }
  for (const side of ['n', 'f']) {
    const front = point(pose['tyre' + side + '0'], 4.15)
    const rear = point(pose['tyre' + side + '1'], 4.15)
    const twin = pose['twin' + side],
      main = pose['main' + side],
      slide = pose['slide' + side]
    meet('couplingFront' + side, front, point(twin, -20.5))
    meet('couplingRear' + side, rear, point(twin, 20.5))
    meet('connectingRear' + side, rear, point(main, 24.25))
    meet('connectingSlide' + side, point(slide), point(main, -24.25))
    meet('shaftEnd' + side, point(slide, -0.96), point(pose['shaft' + side], 1))
  }
  return out
}
// Coordinates relative to the true pivot in mm. Use the same original vertices on both sides.
export function local(input) {
  const { position: a, links: l } = input.geometry.attributes
  const buckets = input.names.map(() => [])
  for (let i = 0; i < a.count; i++) {
    const j = l?.getX(i) ?? 0,
      r = input.spec.rests[j],
      pitch = input.spec.pitch
    buckets[j].push(a.getX(i) / pitch - r[0], a.getY(i) / pitch - r[1], a.getZ(i) / pitch - r[2])
  }
  return buckets.map((bucket) => new Float64Array(bucket))
}

function farthest(v, m, n) {
  if (m.every((x, i) => x === n[i])) return 0
  const a = m[0] - n[0],
    b = m[1] - n[1],
    c = m[2] - n[2],
    d = m[4] - n[4],
    e = m[5] - n[5],
    f = m[6] - n[6],
    g = m[8] - n[8],
    h = m[9] - n[9],
    i = m[10] - n[10]
  const x = 1000 * (m[12] - n[12]),
    y = 1000 * (m[13] - n[13]),
    z = 1000 * (m[14] - n[14])
  let max = 0
  for (let k = 0; k < v.length; k += 3) {
    const X = v[k],
      Y = v[k + 1],
      Z = v[k + 2]
    const dx = a * X + d * Y + g * Z + x,
      dy = b * X + e * Y + h * Z + y,
      dz = c * X + f * Y + i * Z + z
    const r = dx * dx + dy * dy + dz * dz
    max = Math.max(max, r)
  }
  return Math.sqrt(max)
}
function peak() {
  return { mm: 0, part: '', time: 0 }
}
function note(obj, v, name, t) {
  assert(Number.isFinite(v))
  if (v > obj.mm) Object.assign(obj, { mm: v, part: name, time: t })
}
export function measure(input, values, visit) {
  const peaks = { position: peak(), meeting: peak(), wrap: peak(), seek: peak() },
    parts = {},
    vertices = local(input)
  const { names } = input
  assert.equal(probes.length, values.length)
  const ticks = probes.map((t) => input.motion.sample(t).map(components))
  for (const [frame, t] of probes.entries()) {
    const m = values[frame],
      ref = ticks[frame]
    const pose = {},
      position = peak(),
      meeting = peak()
    for (const [j, name] of names.entries()) {
      const b = m[j]
      assert.equal(b.length, 16)
      pose[name] = b
      const delta = farthest(vertices[j], b, ref[j])
      note(peaks.position, delta, name, t)
      if (visit) note(position, delta, name, t)
      parts[name] = Math.max(parts[name] ?? 0, delta)
      if (t === 1) note(peaks.wrap, farthest(vertices[j], b, values[0][j]), name, t)
      if (frame >= times.length)
        note(peaks.seek, farthest(vertices[j], b, values[times.indexOf(t)][j]), name, t)
    }
    if (input.motion.kind === 'engine') {
      const exact = Object.fromEntries(names.map((name, i) => [name, ref[i]]))
      assert(Math.max(...Object.values(gaps(exact))) < 1e-11)
      for (const [name, d] of Object.entries(gaps(pose))) {
        note(peaks.meeting, d, name, t)
        if (visit) note(meeting, d, name, t)
      }
    }
    if (visit && frame < times.length) visit({ position, meeting, pose })
  }
  return { ...peaks, parts }
}
