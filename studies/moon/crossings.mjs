/** The same waypoint can yield a different curve when speed changes. Keep both. */
import { Night } from '../../web/moon/night.js'
import { sites } from '../../web/moon/dial.js'

export const paths = {
  west: [[-22, 18], 0, [-38, 11], [-38, -19], 1, [8, -13], [31, -13], 2, [30, 16], [28, 19], 3],
  middle: [
    [-14, 16],
    0,
    [-24, 9],
    [-10, 9],
    [-10, -4],
    [-5, -12],
    1,
    [7, -11],
    [26, -11],
    2,
    [31, 17],
    3,
  ],
  east: [[30, 17], 2, [31, -13], [9, -13], 1, [-38, -20], [-38, 10], 0, [-17, 18], 3],
  north: [
    [-8, 15],
    [-9, 4],
    [-9, -6],
    1,
    [-39, -21],
    [-38, 9],
    0,
    [-19, 19],
    [27, 18],
    [30, 15],
    2,
    [31, 17],
    3,
  ],
}

export function pilot(game, path, quiet = false) {
  let i = 0
  return () => {
    while (i < path.length) {
      const node = path[i]
      const key = Number.isInteger(node)
      const { x, z } = key ? sites[node] : { x: node[0], z: node[1] }
      const dx = x - game.root.x,
        dz = z - game.root.z,
        v = Math.hypot(dx, dz)
      if (key ? game.keys.includes(node) || game.finish === 'won' : v < 0.1) {
        i++
        continue
      }
      const d = Math.max(0.02, v)
      return { x: dx / d, z: dz / d, use: key && v < 1 && game.lock === null, quiet }
    }
    return {}
  }
}

export function recording(path, quiet) {
  const game = new Night('drift')
  const steer = pilot(game, path, quiet)
  const frames = []
  while (!game.finish && game.clock < 12000) {
    const input = steer(),
      step = game.keys.length
    game.step(input)
    if (
      game.walk.failures ||
      game.walk.move.exhausted ||
      game.walk.move.blocked ||
      game.now.feet.some((f) => f.limited)
    )
      throw Error('Bad recovery or reach on route')
    const { x, z, yaw } = game.root
    frames.push({ x, z, yaw, noise: game.earshot, step, on: game.watching, input })
  }
  if (game.finish !== 'won') throw Error('Route did not finish')
  return frames
}
