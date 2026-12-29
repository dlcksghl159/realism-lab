/** Exact rigid transforms used in play, exposed for offline geometry checks. */
import { Matrix4, Object3D } from 'three'
import { locomotive, wheelset, drawbar, place, lineUp, paddle } from '../../web/line/pose.mjs'

export function bind(spec) {
  const obj = new Object3D()
  obj.userData = {
    bones: Object.fromEntries(spec.joints.map((key, i) => [key, i])),
    rests: spec.rests,
    skin: spec.rests.map(() => new Matrix4()),
  }
  return obj
}
export function matrices(obj, kind, pose) {
  if (kind === 'engine') locomotive(obj, pose)
  else if (kind === 'wagon') wheelset(obj, pose)
  else if (kind === 'coupler') drawbar(obj, ...pose)
  else if (kind === 'wheel') paddle(obj, pose)
  else if (kind === 'points') lineUp(obj, pose)
  else place(obj, pose)
  obj.updateMatrixWorld()
  return [obj.matrixWorld.toArray(), ...obj.userData.skin.map((p) => p.toArray())]
}
if (process.argv.includes('--pipe')) {
  let raw = ''
  for await (const piece of process.stdin) raw += piece
  const { spec, poses, kind } = JSON.parse(raw)
  const obj = bind(spec)
  console.log(JSON.stringify(poses.map((p) => matrices(obj, kind, p))))
}
