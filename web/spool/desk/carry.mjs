// The world uses mm and radians. Points passed to pin() are always CSS pixels.
// The game accepts the foot at its *lowered* position, independently of the
// camera compensation while the spool is being held.
import { pin, worldGrip } from '../../../skills/realism-lab/scripts/pin.mjs'

export const radius = 6
export const turn = Math.PI / 180
export const side = foot => foot.x < 0 ? -42 : 42
export const opposite = foot => -side(foot)
export const offset = (foot, x) => Math.hypot(foot.x - x, foot.z)
export const limit = (x, min, max) => Math.max(min, Math.min(max, x))
const smooth = p => p * p * (3 - 2 * p)
const cap = { x: 0, y: 26, z: 0 }

export function locate(project, grip, pose) {
  const p = worldGrip(grip, pose)
  return project(p.x, p.y, p.z)
}

export function capOffset(project, origin, down) {
  const p = locate(project, cap, origin)
  return { u: p.u - down.u, v: p.v - down.v }
}

// Work backwards from a proposed foot to the *pointer*, for the guide and keys.
// In center mode the projection of the cap travels by the pointer's delta.
// The marked point remains the original material point in both modes.
export function aim(project, carry, mode, foot) {
  if (mode === 'grip') return locate(project, carry.grip, foot)
  const center = locate(project, cap, foot)
  return { u: center.u - carry.delta.u, v: center.v - carry.delta.v }
}

export function solve(project, carry, mode, h, yaw) {
  const { pointer, grip, delta } = carry
  const center = mode === 'center'
  const cursor = center ? { u: pointer.u + delta.u, v: pointer.v + delta.v } : pointer
  const pose = pin(project, center ? cap : grip, cursor, { h, yaw })
  if (!pose) return null
  const actual = locate(project, grip, pose)
  const gap = Math.hypot(actual.u - pointer.u, actual.v - pointer.v)
  return { x: pose.x, z: pose.z, yaw, h, limited: pose.limited, gap, actual }
}

export function placed(x, z, yaw) {
  return { x, z, h: 0, yaw: (Math.round(yaw / turn) % 360) * turn }
}

// The clock uses the six intervals from the landing study. A first sample
// inside starts the clock. A release always uses its own point and height 0.
export function carryPose(project, carry, options, elapsed, reduced) {
  const { mode, lift, angle, approach } = options
  const { target, source, progress } = carry
  const yaw = source.yaw + angle * turn * smooth(progress)
  const seat = solve(project, carry, mode, 0, yaw)
  if (!seat) return null
  const distance = offset(seat, target)
  const fits = distance <= radius + 1e-9 && !seat.limited

  if (reduced) carry.clock = fits ? 1 : 0
  else if (!fits) carry.clock = Math.max(0, carry.clock - elapsed / 100)
  else if (carry.inside) carry.clock = Math.min(1, carry.clock + elapsed / 100)
  carry.inside = fits
  const p = approach === 'hover' ? 0 : approach === 'distance' ?
    Math.max(0, 1 - distance / radius) : carry.clock
  const low = approach === 'seat' ? 0 : Math.min(lift, 3)
  const h = (lift + (low - lift) * smooth(p)) * smooth(progress)
  const pose = h === 0 ? seat : solve(project, carry, mode, h, yaw)
  if (!pose) return null
  const descending = !reduced && (approach === 'seat' || approach === 'reserve') &&
    low !== lift && (fits ? carry.clock < 1 : carry.clock > 0)
  return { pose, seat, distance, fits, descending }
}

// Map a table tap to the flush circular inlay. A clamped solve outside the
// board must never turn a tap beyond the wood into a hit near the brass rim.
export function onPlate(project, pointer, target) {
  const here = pin(project, { x: 0, y: 0, z: 0 }, pointer, { h: 0, yaw: 0 },
    { maxX: 65, maxZ: 30 })
  return here && !here.limited && offset(here, target) <= 21 + 1e-9 ? target : null
}
