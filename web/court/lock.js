/** Place the camera on the player's left shoulder and keep both actors in view. */
import * as T from 'three'
import { yawAngle, gap, angleTo, clamp } from './motion.js'
import { compose, rehearsalMargins } from './bounds.js'
export class Director {
  constructor() {
    this.camera = new T.PerspectiveCamera(42, 1, 0.055, 440)
    this.center = new T.Vector3()
    this.mode = 'room'
    this.tilt = 0.201
    this.margins = rehearsalMargins
    this.azimuth = 0
    this.range = 0
    this.flank = 1.175
    this.height = 0.734
    this.shoulder = -1
  }
  frame([a, b], seconds, aspect, snap = false) {
    const reset = this.range === 0 || snap
    const target = angleTo(a, b) + this.shoulder * this.flank
    const distance = gap(a, b)
    const focus = new T.Vector3(a.x * 0.529 + b.x * 0.471, 1.054, a.z * 0.529 + b.z * 0.471)
    const d = clamp((1.378 + distance * 0.085) * 2.397, 3.115, 4.682)
    const cross = distance * Math.abs(Math.sin(this.flank)) * 0.5
    const back = distance * Math.abs(Math.cos(this.flank)) * 0.5
    const span = Math.max(((cross + 0.852) * 2.54) / aspect + back, d, back + 3.033)
    this.center.lerp(focus, reset ? 1 : 1 - Math.exp(-seconds * 11.7))
    this.azimuth +=
      yawAngle(target - this.azimuth) * (reset ? 1 : 1 - Math.exp(-seconds * (this.yawRate ?? 7.25)))
    if (this.mode !== 'rehearsal') return compose(this, [a, b], seconds, aspect, reset)
    this.range +=
      (span - this.range) * (reset ? 1 : 1 - Math.exp(-seconds * (span > this.range ? 12 : 4.36)))
    const r = this.range
    this.camera.position
      .copy(this.center)
      .add(
        new T.Vector3(-Math.sin(this.azimuth) * r, this.height + r * 0.032, -Math.cos(this.azimuth) * r),
      )
    this.camera.lookAt(this.center)
    this.camera.aspect = aspect
    this.camera.updateProjectionMatrix()
    this.camera.updateMatrixWorld()
    return this.camera
  }
}
