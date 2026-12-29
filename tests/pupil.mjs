import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3, Matrix4 } from 'three'
import { pupil, disk, offAxis, gate, angle } from '../skills/realism-lab/scripts/optics.mjs'
import { mirrorPose, inView, oblique } from '../skills/realism-lab/scripts/mirror.mjs'

let count = 0,
  max = 0,
  drift = 0,
  mirror = 0
function compare(a, b) {
  const err = Math.abs(a - b)
  assert(err < 1e-6, JSON.stringify({ a, b }))
  max = Math.max(max, err)
}
for (const n of [1, 2, 7, 16, 97, 1024]) {
  const samples = Array.from({ length: n }, (_, i) => disk(i, n, -0.072))
  for (const [i, [x, y]] of samples.entries()) compare(x * x + y * y, (i + 0.5) / n)
}
const horizontal = [0, 1, 0, 195]
for (const [w, h] of [
  [1280, 720],
  [720, 1280],
  [901, 601],
  [601, 901],
  [777, 777],
])
  for (const f of [53, 135, 235, 399])
    for (const stop of [2.8, 6.3, 16])
      for (const s of [1480, 1828.49, 4620]) {
        const g = gate(w, h)
        const vf = 1 / (1 / f - 1 / s)
        for (const framing of ['thin', 'fixed']) {
          const model = pupil(f, stop, s, framing)
          const eye = new PerspectiveCamera(angle(g.y, model.projection), w / h, 10, 22000)
          eye.position.set(30, 158, 1850)
          eye.lookAt(-5, 21, 0)
          eye.rotateZ(0.43)
          eye.filmOffset = 0.96
          eye.updateProjectionMatrix()
          eye.updateMatrixWorld()
          compare(model.image, vf)
          for (let i = 0; i < 17; i++) {
            const [u, v] = disk(i, 17, 0.471)
            const cam = eye.clone()
            const du = u * model.sampleRadius,
              dv = v * model.sampleRadius
            cam.translateX(du)
            cam.translateY(dv)
            cam.updateMatrixWorld()
            const wrong = cam.clone()
            wrong.updateMatrixWorld()
            const jx = Math.sin(i) * 0.5,
              jy = Math.cos(i) * 0.5
            const projection = offAxis(
              eye.projectionMatrix.elements,
              s,
              du,
              dv,
              (2 * jx) / w,
              (-2 * jy) / h,
            )
            cam.projectionMatrix.fromArray(projection)
            cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
            for (const z of [706, s - 30, s, s + 95, 5200, 12700]) {
              const point = new Vector3(0.009 * z, -0.013 * z, -z).applyMatrix4(eye.matrixWorld)
              const a = point.clone().project(eye),
                b = point.clone().project(cam)
              const r = (vf / (1 / (1 / f - 1 / z)) - 1) * (f / (2 * stop)) * g.pixelsPerUnit
              compare((b.x - a.x) * w * 0.5 - jx, r * u)
              compare((b.y - a.y) * h * 0.5 + jy, r * v)
              compare(b.z, a.z)
              if (z === s) {
                const c = point.clone().project(wrong)
                drift = Math.max(drift, Math.hypot((c.x - a.x) * w * 0.5, (c.y - a.y) * h * 0.5))
              }
              count++
            }
            const pose = mirrorPose(cam.matrixWorld.elements, horizontal)
            const view = new Matrix4().fromArray(pose).invert()
            const m = projection.slice()
            m[8] *= -1
            const cut = oblique(
              m,
              new Matrix4().fromArray(m).invert().elements,
              inView(pose, horizontal),
            )
            if (cut) {
              const p = new Vector3(-94, 44, 125)
              const reflected = p.clone().applyMatrix4(view).applyMatrix4(new Matrix4().fromArray(cut))
              const virtual = p
                .clone()
                .setY(-390 - p.y)
                .project(cam)
              const inv = new Matrix4().fromArray(cut).multiply(view).invert().elements
              const observed =
                reflected.x * inv[3] + reflected.y * inv[7] + reflected.z * inv[11] + inv[15]
              const d = -p.clone().applyMatrix4(view).z
              compare(observed * d, 1)
              compare(reflected.x, -virtual.x)
              compare(reflected.y, virtual.y)
              mirror++
            }
          }
        }
      }
assert(mirror > 5000 && drift > 30)
for (const op of [
  () => disk(-1, 2),
  () => disk(8, 8),
  () => disk(0, 0),
  () => pupil(170, 2, 169),
  () => pupil(5, 0.22, 15, 'wrong'),
  () => offAxis([], 1, 0, 0),
  () => offAxis(new Matrix4().elements, 1, NaN, 1),
  () => offAxis(new Matrix4().elements, Number.MIN_VALUE, 4, 0),
])
  assert.throws(op)
console.log(JSON.stringify({ projections: count, mirrors: mirror, max, drift }))
