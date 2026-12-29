/** The train moves toward -X. One turn here is 2πr of track under a stationary model. */
import { Matrix4, Vector3, Quaternion } from 'three'
import { locomotive, wheelset } from '../../../web/line/pose.mjs'
import { engine, wagon, home } from '../../../web/line/rail.mjs'
import { bind } from '../rig.mjs'
import assert from 'node:assert/strict'
const tau = Math.PI * 2
const translation = new Matrix4()
export const rotationName = 'Roll-loop'
export const size = { engine, wagon }

export function motor(spec, kind) {
  const obj = bind(spec)
  const moving = Object.hasOwn(size, kind)
  function sample(t) {
    const pose = { x: 0, z: 0, c: 1, s: 0, angle: 0 }
    if (kind === 'engine') locomotive(obj, { ...pose, station: home - tau * t * engine.r })
    if (kind === 'wagon') wheelset(obj, { ...pose, station: -tau * t * wagon.r, half: wagon.span / 2 })
    return obj.userData.skin.map((s, i) => {
      const rest = spec.rests[i]
      const m = s.clone().multiply(translation.makeTranslation(...rest))
      const p = new Vector3(),
        r = new Quaternion(),
        k = new Vector3()
      m.decompose(p, r, k)
      return {
        translation: p.multiplyScalar(0.001).toArray(),
        rotation: r.normalize().toArray(),
        scale: k.toArray(),
      }
    })
  }
  return { kind, sample, moving }
}
const dot = (a, b) => a.reduce((sum, x, i) => sum + x * b[i], 0)
export function keys(motion, parts, intervals, { spin = intervals } = {}) {
  assert(Number.isInteger(intervals) && intervals > 0 && Number.isInteger(spin) && spin >= 3)
  const byCount = new Map()
  const poses = (n) => {
    if (!byCount.has(n))
      byCount.set(
        n,
        Array.from({ length: n + 1 }, (_, i) => motion.sample(i / n)),
      )
    return byCount.get(n)
  }
  const tracks = []
  if (motion.moving)
    for (const { name, index, node } of parts) {
      const wheel = /^(tyre|axle)/.test(name)
      for (const path of ['translation', 'rotation', 'scale']) {
        const n = wheel && path === 'rotation' ? spin : intervals
        const samples = poses(n).map((p) => p[index][path].slice())
        if (path === 'rotation') {
          for (let i = 1; i <= n; i++) {
            const d = dot(samples[i - 1], samples[i])
            assert(Math.abs(d) > 1e-6, 'ambiguous half-turn')
            if (d < 0) samples[i] = samples[i].map((v) => -v)
          }
        }
        // Make the seam exact. A complete revolution ends at the opposite quaternion.
        const sign = path === 'rotation' && dot(samples[0], samples[n]) < 0 ? -1 : 1
        assert(samples[n].every((x, i) => Math.abs(x * sign - samples[0][i]) < 1e-9))
        samples[n] = samples[0].map((v) => v * sign)
        if (samples.every((row) => row.every((x, i) => Math.abs(x - samples[0][i]) < 1e-11))) continue
        tracks.push({ name, node, index, path, n, samples })
      }
    }
  return tracks
}
export function clip(asset, tracks) {
  if (!tracks.length) return
  const samplers = [],
    channels = [],
    timelines = new Map()
  for (const { node, path, n, samples } of tracks) {
    if (!timelines.has(n)) {
      const ts = Float32Array.from({ length: n + 1 }, (_, i) => i / n)
      timelines.set(n, asset.accessor(ts, 'SCALAR', { range: true }))
    }
    const output = asset.accessor(
      new Float32Array(samples.flat()),
      path === 'rotation' ? 'VEC4' : 'VEC3',
    )
    const sampler = samplers.push({ input: timelines.get(n), output, interpolation: 'LINEAR' }) - 1
    channels.push({ sampler, target: { node, path } })
  }
  asset.push('animations', { name: rotationName, samplers, channels })
}
