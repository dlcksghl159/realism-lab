/** Fixtures for Thimble's workbench. Lengths in mm and tilt in degrees.
 * A tick is one of the 24 drawings in a cycle. Fractional ticks are welcome.
 * The camera can move independently. Table and travel are current displacements.
 */
import { anchorGap } from './local.mjs'

export const seconds = Object.freeze({ Rest: 1.6, Run: 0.4 })

function offset(fault, tick, step) {
  switch (fault) {
    case 'clean': return 0
    case 'leak': return tick / 8
    case 'reset': return step / 8
    case 'pulse': return step < 12 ? 6 * Math.sin(Math.PI * step / 12) ** 2 : 0
    case 'needle': return step > 6 && step < 7 ? 6 * Math.sin(Math.PI * (step - 6)) ** 2 : 0
    default: throw RangeError('Choose clean, leak, reset, pulse or needle')
  }
}

export function at(tick, {
  action = 'Rest', fault = 'clean', start = 0, table = 0, travel = 0, tilt = 0
} = {}) {
  if (action !== 'Rest' && action !== 'Run') throw RangeError('Choose Rest or Run')
  if (![tick, start, table, travel, tilt, tick + start].every(Number.isFinite)) {
    throw RangeError('Supply finite elapsed ticks, start, table, travel and tilt')
  }
  const remainder = (tick + start) % 24
  const step = remainder < 0 ? 24 + remainder : remainder
  const shift = offset(fault, tick, step)
  const distance = table + travel
  const x = distance + shift
  const y = -shift / 5
  const draw = { action, phase: step / 24, x, y, z: 0, tilt, table }
  const a = tilt * (Math.PI / 180)
  const c = Math.cos(a)
  const s = Math.sin(a)
  const body = { x: distance * c, y: distance * s, z: 0 }
  const origin = { x: x * c - y * s, y: x * s + y * c, z: 0 }
  return { draw, body, origin, gap: anchorGap(origin, body, tilt) }
}
