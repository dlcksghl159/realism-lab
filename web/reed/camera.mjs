import { Look, gain, span, radial } from '../../skills/realism-lab/scripts/look.mjs'
import { rad, clamp, V } from './form.mjs'

const base = 5.84
const origin = V(0, 158, 1850)
const start = V(-15, 36, 0)
const bounds = [53, 399]
const angle = (mm) => (2 * Math.atan(12 / mm)) / rad
export const initialLens = 12 / Math.tan(0.5 * base * rad)
export function bearing(p) {
  const dx = p.x - origin.x,
    dz = origin.z - p.z
  return { yaw: Math.atan2(dx, dz) / rad, pitch: Math.atan2(origin.y - p.y, Math.hypot(dx, dz)) / rad }
}
export function controls() {
  let dial = initialLens,
    aspect = 1,
    view = base,
    multiple = 1,
    clock = 0
  const aim = bearing(start)
  let look = new Look(0, aim.yaw, aim.pitch, -13, 25)
  const now = (t) => (clock = Math.max(clock, t))
  const stick = (x, y) => radial(x, y, 0.15, 0.975, 1.35)
  function set(t, mm = dial, ratio = aspect) {
    aspect = ratio
    dial = clamp(mm, bounds[0], bounds[1])
    view = span(angle(dial), Math.max(1, 1 / aspect))
    multiple = gain(base, view, 0)
    look.scale(now(t), multiple)
  }
  function rate(t, kx, ky, sx = 0, sy = 0, precision = 1) {
    const [a, b] = stick(sx, sy),
      speed = 7.5 * precision
    const norm = Math.max(1, Math.hypot(kx, ky))
    look.rate(now(t), speed * (kx / norm + 1.46 * a), speed * (ky / norm + 1.46 * b))
  }
  function move(t, dx, dy) {
    const k = (2 * Math.tan(0.5 * base * rad)) / rad
    look.drag(now(t), -dx * k, -dy * k)
  }
  function point(t, p = start) {
    const target = bearing(p)
    const pose = look.at(now(t))
    look.drag(clock, (target.yaw - pose.yaw) / multiple, (target.pitch - pose.pitch) / multiple)
  }
  function neutral(t) {
    look.pause(now(t), true)
    look.pause(clock, false)
  }
  function reset(t) {
    neutral(t)
    set(t, initialLens)
    point(t)
  }
  function apply(camera, t) {
    const at = look.at(now(t))
    const yaw = clamp(at.yaw, -36, 36)
    if (yaw !== at.yaw) look.drag(clock, (yaw - at.yaw) / multiple, 0)
    camera.fov = view
    camera.position.copy(origin)
    camera.rotation.set(-at.pitch * rad, -yaw * rad, 0, 'YXZ')
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    return { yaw, pitch: at.pitch, fov: view, lens: dial, aspect }
  }
  return {
    set,
    rate,
    move,
    point,
    neutral,
    reset,
    apply,
    bounds,
    get lens() {
      return dial
    },
    get aspect() {
      return aspect
    },
  }
}
