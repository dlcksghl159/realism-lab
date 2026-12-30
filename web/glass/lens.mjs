/** Game coordinates face into +z. Three.js uses -z for that axis.
 * This module also runs without WebGL.
 */
import { GATE, END, START } from './motion.mjs'
export const WIDE = 16 / 9,
  FOUR = 4 / 3
export const SIGN_Y = 1.7,
  SIGN_Z = 3.2,
  SIGN_R = 0.09
export const offsets = [0, 0.35, 0.55, -0.35, -0.55]
export const nearPlanes = [0.1, 0.25, 0.45]
export const lenses = [48, 72]
export const signX = (side) => 1.52 * side
export function rig({ view, offset = 0, near = 0.25, lens = 48, narrow = false }, t) {
  const level = view === 'lens'
  const aspect = level && narrow ? FOUR : WIDE
  const a = ((level ? lens : 66) * Math.PI) / 360
  const sy = Math.tan(a) / WIDE
  const pitch = level ? 0 : 0.23
  return {
    x: level ? offset : 0,
    y: level ? 1.4 : 1.43,
    z: t - (level ? 2.6 : 2.84),
    near: level ? near : 0.03,
    pitch,
    aspect,
    sy,
    sx: sy * aspect,
    fov: (Math.atan(sy) * 360) / Math.PI,
  }
}
export function project(r, [x, y, z]) {
  const c = Math.cos(r.pitch),
    s = Math.sin(r.pitch)
  const d = (z - r.z) * c - (y - r.y) * s
  const u = (x - r.x) / (d * r.sx),
    v = ((y - r.y) * c + (z - r.z) * s) / (d * r.sy)
  return {
    x: 0.5 + 0.5 * u,
    y: 0.5 - 0.5 * v,
    depth: d,
    inFrame: d >= r.near && Math.abs(u) <= 1 && Math.abs(v) <= 1,
  }
}
export function region(r, side, size = SIGN_R) {
  let blocked = false,
    cropped = false
  const pts = []
  for (const u of [-size, size])
    for (const v of [-size, size]) {
      const x = signX(side) + u,
        y = SIGN_Y + v
      const p = project(r, [x, y, SIGN_Z])
      if (r.z < 0) {
        const k = -r.z / (SIGN_Z - r.z)
        const xx = r.x + (x - r.x) * k,
          yy = r.y + (y - r.y) * k
        if (Math.abs(xx) >= GATE - 1e-13 || yy >= 2.2 || yy <= 0) blocked = true
      }
      if (!p.inFrame) cropped = true
      pts.push(p)
    }
  return { blocked, cropped, full: !blocked && !cropped, pts }
}
export function sight(fixture, side, size = SIGN_R) {
  const r = rig({ ...fixture, view: 'lens' }, 0)
  const x = signX(side),
    limit = Math.abs(x) + size - GATE
  const first =
    limit > 0 ? Math.max(START, 2.6 - (SIGN_Z * (GATE - Math.sign(x) * r.x)) / limit) : START
  const last = Math.min(
    END,
    2.6 +
      SIGN_Z -
      Math.max(r.near, (Math.abs(x - r.x) + size) / r.sx, (Math.abs(SIGN_Y - r.y) + size) / r.sy),
  )
  const free = Math.min(GATE - Math.abs(r.x) - r.near * r.sx, 0.8 - r.near * r.sy)
  return { first, last, free }
}
