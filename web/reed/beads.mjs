import { Object3D } from 'three'
import { release, fly } from '../../skills/realism-lab/scripts/release.mjs'
import { poseCore } from './actor.mjs'
import { behavior, RELEASE } from './track.mjs'
import { V, rng, smooth } from './form.mjs'

export function attachments(bird, step = 0.000001) {
  const model = new Object3D(),
    head = new Object3D()
  head.position.copy(bird.pose.head.position)
  model.add(head)
  function matrix(part, t) {
    poseCore(model, head, behavior(RELEASE + t))
    model.updateWorldMatrix(true, true)
    return (part === 'head' ? head : model).matrixWorld
  }
  const rand = rng(42609),
    pins = []
  for (const part of ['head', 'body']) {
    const mesh = bird.pose[part]
    const { ink, uv, position, normal } = mesh.geometry.attributes
    for (let i = 0; i < ink.count; i++) {
      if (
        (ink.getX(i) !== 1 && ink.getX(i) !== 5) ||
        uv.getX(i) !== 0.5 ||
        Math.abs(uv.getY(i) - 2 / 3) > 1e-5
      )
        continue
      if (rand() > (part === 'head' ? 0.047 : 0.031)) continue
      const local = V().fromBufferAttribute(position, i)
      const n = V().fromBufferAttribute(normal, i).normalize()
      const size = 0.13 + 0.58 * rand() ** 2.8
      const offset = 0.36 + 0.72 * size
      const point = local.clone().addScaledVector(n, offset)
      const at = part === 'head' ? rand(0.366, 0.458) : rand(0.405, 0.506)
      const sample = (t) => point.clone().applyMatrix4(matrix(part, t)).toArray()
      const kick = n.clone().transformDirection(matrix(part, at)).multiplyScalar(rand(38, 159)).toArray()
      const options = { kick, step }
      const start = release(sample, at, options)
      const forces = { gravity: [0, -9810, 0], wind: [-72, 0, 12], drag: rand(3, 8) }
      pins.push({ part, mesh, i, size, point, offset, start, forces, options, sample })
    }
  }
  return pins
}

export function bead(pin, time, center, velocity) {
  const f = fly(pin.start, time, pin.forces)
  if (f) {
    center.fromArray(f.position)
    velocity.fromArray(f.velocity)
  } else {
    center.copy(pin.point).applyMatrix4(pin.mesh.matrixWorld)
    velocity.set(0, 0, 0)
  }
  // The remaining fine mist is below our intended feature size by the cut.
  return pin.size * (1 - 0.67 * smooth(0, 0.163, time - pin.start.time)) * (1 - smooth(0.6, 0.75, time))
}
