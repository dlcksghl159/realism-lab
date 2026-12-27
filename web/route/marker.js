import { Matrix4 } from 'three'
import { slot } from '../../skills/realism-lab/scripts/marker.mjs'

// Project a few local boxes. Their union encloses all corners of the courier and
// the carried parcel. Near-plane straddles are conservatively handled as full.
function courierBounds(stage, w, h, carried) {
  const { parts, camera } = stage
  const vp = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  const m = new Matrix4()
  let left = w,
    top = h,
    right = 0,
    bottom = 0
  function visit(mesh) {
    if (!mesh.isMesh) return
    const geo = mesh.geometry
    if (!geo.boundingBox) geo.computeBoundingBox()
    const { min, max } = geo.boundingBox
    const e = m.multiplyMatrices(vp, mesh.matrixWorld).elements
    for (let k = 0; k < 8; k++) {
      const x = k & 1 ? max.x : min.x,
        y = k & 2 ? max.y : min.y,
        z = k & 4 ? max.z : min.z
      const d = e[3] * x + e[7] * y + e[11] * z + e[15]
      if (d < camera.near) {
        left = top = 0
        right = w
        bottom = h
        return
      }
      const u = w * 0.5 * (1 + (e[0] * x + e[4] * y + e[8] * z + e[12]) / d)
      const v = h * 0.5 * (1 - (e[1] * x + e[5] * y + e[9] * z + e[13]) / d)
      left = Math.min(left, u)
      top = Math.min(top, v)
      right = Math.max(right, u)
      bottom = Math.max(bottom, v)
    }
  }
  parts.cart.traverseVisible(visit)
  const boxes = []
  function save() {
    if (right > left && bottom > top) boxes.push([left, top, right, bottom])
    left = w
    top = h
    right = bottom = 0
  }
  if (!carried) save()
  parts.cargo.traverseVisible(visit)
  save()
  return boxes
}
const ids = [
  'job',
  'timer',
  'tools',
  'compare',
  'stick',
  'center',
  'use',
  'jump',
  'shortcuts',
  'toast',
  'hint',
  'prompt',
]
export class Waypoint {
  reset() {
    this.old = null
    this.id = null
    this.last = null
  }
  place(shift, stage, ideal, w, h) {
    const obstacles = []
    for (const k of ids) {
      const { left, top, right, bottom } = document.getElementById(k).getBoundingClientRect()
      if (right > left && bottom > top) obstacles.push([left, top, right, bottom])
    }
    obstacles.push(...courierBounds(stage, w, h, shift.game.carrying))
    const target = shift.game.goal
    const id = [target.key, target.kind, w, h].join('/')
    if (this.id !== id) this.reset()
    this.id = id
    const base = [ideal.x, ideal.y],
      short = Math.min(w, h)
    // Suppress small flips without dragging a previous waypoint across a turn.
    const far = this.old ? Math.hypot(base[0] - this.old[0], base[1] - this.old[1]) / short : 0
    const weight = Math.max(0.16, 1.15 - 1.87 * far)
    const compact = short < 680
    const half = compact ? [45, 20] : [63, 48]
    const time = shift.game.tick
    const elapsed = Math.max(0, time - (this.last ?? time))
    const step = short * Math.min(1, Math.max(0.009, (4.5 * elapsed) / 120))
    // A jump to a distant free island can suggest the wrong turn. Restrict both
    // the displacement from the preferred center and travel from the last frame.
    const [a0, b0] = half
    const farLimit = short * 0.36
    const bounds = [
      Math.max(0, base[0] - farLimit - a0),
      Math.max(0, base[1] - farLimit - b0),
      Math.min(w, base[0] + farLimit + a0),
      Math.min(h, base[1] + farLimit + b0),
    ]
    if (this.old) {
      bounds[0] = Math.max(bounds[0], this.old[0] - step - a0)
      bounds[1] = Math.max(bounds[1], this.old[1] - step - b0)
      bounds[2] = Math.min(bounds[2], this.old[0] + step + a0)
      bounds[3] = Math.min(bounds[3], this.old[1] + step + b0)
    }
    const pos =
      bounds[2] < bounds[0] || bounds[3] < bounds[1]
        ? null
        : slot(bounds, base, half, obstacles, this.old, weight)
    if (!pos) return null
    this.last = time
    this.old = pos
    const [x, y] = pos
    const [a, b, front] = stage.project(target.x, target.key === 'B' ? 0.82 : 1.266, target.z)
    let angle = ideal.angle
    if (front) {
      const dx = (a + 1) * w * 0.5 - x,
        dy = (1 - b) * h * 0.5 - y
      if (Math.hypot(dx, dy) > 6) angle = Math.atan2(-dx, dy)
    }
    return { ...ideal, x, y, angle, edge: true, compact }
  }
}
