import { Quaternion, Vector3 } from 'three'
import { windTime } from './night.js'
const X = new Vector3(1, 0, 0),
  Y = new Vector3(0, 1, 0)
const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const tau = Math.PI * 2

export function clockState(game, finish = 0) {
  const weight = smooth(game.wind / windTime)
  const count = game.keys.length + (game.lock !== null && game.lock !== 3 ? weight : 0)
  const sky = game.lock === 3 ? weight : 0
  return { count, sky, finish }
}

/** Rigid axes all pass through the same centre. Each spindle follows its parent. */
export function universe(parts, { count = 0, sky = 0, finish = 0 }, time, still = false) {
  const movement = count + sky
  const t = still ? 0 : time
  const turn = smooth(finish / 5.4)
  const wave = still ? 0 : Math.sin(t * 0.233) * 0.094
  const a = 0.326 + movement * 0.61 + wave + turn * 1.41
  const b = -0.81 - movement * 0.51 + Math.sin(t * 0.174) * 0.084 - turn * 1.29
  const c = 0.866 + movement * 0.934 + wave + turn * 1.41
  parts.Axis0.quaternion.setFromAxisAngle(Y, a)
  parts.Axis1.quaternion.copy(parts.Axis0.quaternion).multiply(new Quaternion().setFromAxisAngle(X, b))
  parts.Axis2.quaternion.copy(parts.Axis1.quaternion).multiply(new Quaternion().setFromAxisAngle(Y, c))
  parts.Orb.rotation.y = 0.053 + t * 0.021 + turn * 0.745
  const phase = (movement * 0.434 + 0.19 * turn) * tau + t * 0.078
  parts.Drive0.rotation.z = phase
  parts.Drive1.rotation.z = (-phase * 48) / 33
  parts.Drive2.rotation.z = (phase * 48) / 20
}
