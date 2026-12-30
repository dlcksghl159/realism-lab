import { firstTurn, turnRange } from '../../skills/realism-lab/scripts/bearing.mjs'

export const radians = Math.PI / 180
export const line = Math.atan2(-0.6, 0.8)
export const heading = [0, line, -48 * radians]
export const initial = () => ({ offset: 3, range: 2, eye: 0, instrument: 'bow', travel: 0 })
export const origin = [0, 0]
export const point = (offset, r) => [offset - 0.6 * r, 0.8 * r]
export function solve({ offset, range, eye, instrument, travel }) {
  const yaw = heading[eye],
    camera = [offset, 0]
  const target = point(offset, range)
  const delayed = !!travel
  const aim = [target[0] + travel, target[1]]
  const lens = instrument === 'camera'
  const pivot = lens ? camera : origin,
    angle = lens ? yaw : 0
  const now = firstTurn({ pivot: camera, target, heading: yaw })
  const instant = firstTurn({ pivot, target, heading: angle })
  const answer = firstTurn({
    pivot,
    target,
    heading: angle,
    velocity: [4 * travel, 0],
    after: delayed ? 0.25 : 0,
  })
  const rangeCase = turnRange({
    eye: [offset + travel, 0],
    ray: [-0.6, 0.8],
    distances: [2, 8],
    pivot,
    heading: angle,
  })
  return { camera, target, aim, pivot, yaw, angle, now, instant, answer, delayed, rangeCase }
}

export function project(range, yaw) {
  const bearing = line - yaw
  return {
    bearing,
    position: 0.5 + Math.tan(bearing) / (2 * Math.tan(Math.PI / 6)),
    depth: range * Math.cos(bearing),
  }
}
