import { convoy } from '../../skills/realism-lab/scripts/carriage.mjs'
import { ride } from './survey.mjs'
import { parked } from './drive.mjs'
import { S, engine, wagon, pinLength } from './rail.mjs'

export const stops = [
  [
    'ride',
    'Along the line',
    'Contact',
    'Look under the engine and wagons. The small shadow on the track travels with them.',
  ],
  ['bridge', 'At the crossing', 'Reflection', 'Find the red wheels in the stream below the bridge.'],
  [
    'mill',
    'The mill',
    'Shared shade',
    'Look for shade between the building and the bank. It was measured with the valley assembled.',
  ],
  [
    'apples',
    'The orchard',
    'Leaf light',
    'Look into the crown. The leaves share a little of the shape of the whole tree.',
  ],
  [
    'station',
    'The platform',
    'Surface detail',
    'Look at the edge of the platform and the marks in the timber.',
  ],
  ['market', 'Market day', 'Sun shadows', 'Look for the thin shadows of the crates and the canopy.'],
  [
    'brass',
    'No. 27',
    'Room light',
    'Compare the background and reflections in the brass. The room was built and lit in Blender.',
  ],
  [
    'orchard',
    'Over the bridge',
    'Steam',
    'The little clouds remember where the chimney was when they left it.',
  ],
]
export function consist(lane, s, load) {
  const poses = convoy(S(lane).point, s, [engine, ...[...load].map(() => wagon)], pinLength)
  const shot = parked(['', '', ''])
  shot.lane = lane
  shot.motor = poses[0]
  shot.points = [+(lane === 0), +(lane === 2)]
  for (let j = 1; j < poses.length; j++) {
    shot.cars[load[j - 1]] = poses[j]
    shot.links.push([poses[j - 1].rearPin, poses[j].frontPin])
  }
  shot.load = load
  return shot
}
export function exhibit(index, time, aspect, layer = true) {
  const key = stops[index][0]
  const a = (time * Math.PI) / 12,
    u = Math.sin(a),
    c = Math.cos(a)
  const params = { time, cycle: true, steam: 1, aperture: 1.24 }
  const size = (min, h) => Math.max(min, h * aspect)
  let moving,
    frame,
    lane = 0,
    load = 'al'
  const on = +layer
  switch (key) {
    case 'ride':
      frame = ride(time, 0, aspect)
      moving = (r) => -72 - 387 * Math.cos(r + 0.533)
      params.contact = on
      params.aperture = 1.563
      break
    case 'bridge':
      frame = {
        at: [-360, -18, 8],
        az: 0.093 + 0.058 * u,
        el: 0.275 + 0.018 * c,
        width: size(162, 127),
        fov: 20,
      }
      moving = (r) => -369 + 64 * Math.sin(r)
      params.mirror = on
      params.aperture = 0.273
      break
    case 'mill':
      frame = {
        at: [-329, 22, -151],
        az: -0.772 + 0.557 * u,
        el: 0.391 + 0.146 * Math.sin(a + 0.6),
        width: size(211, 156),
      }
      params.assembly = on
      moving = () => 276
      break
    case 'apples':
      frame = {
        at: [-153 + 14 * u, 29, -172],
        el: 0.215 + 0.119 * Math.sin(a + 0.662),
        az: -0.371 + 0.331 * u,
        width: size(156, 113) + 41 * (1 - c),
      }
      params.leaf = layer ? 3 : 0
      moving = () => 191
      break
    case 'station':
      frame = {
        at: [286, 33, -168],
        az: -0.404 + 0.412 * u,
        el: 0.327 + 0.122 * Math.sin(a + 0.26),
        width: size(212, 136),
      }
      params.wear = on
      load = 'pf'
      moving = (r) => 134 + 45 * Math.sin(r)
      break
    case 'market':
      frame = {
        at: [205, 18, 215],
        width: size(89, 65),
        az: 0.207 + 0.401 * u,
        el: 0.209 + 0.122 * Math.sin(a + 0.131),
        fov: 24,
      }
      params.shadow = on
      params.aperture = 0.686
      moving = () => 209
      break
    case 'brass': {
      lane = 2
      load = 'a'
      moving = (r) => 69 - 35 * Math.cos(r)
      const [x, z] = S(lane).point(moving(a))
      const [back, y] = S(lane).point(moving(a) + 83)
      frame = {
        at: [x + 0.389 * (back - x), 23, z + 0.421 * (y - z)],
        az: -0.371 + 0.171 * Math.cos(a - 0.145),
        el: 0.119 + 0.026 * Math.sin(a + 0.017),
        width: size(169, 103),
        fov: 24,
      }
      params.environment = on
      params.aperture = 0.832
      break
    }
    case 'orchard':
      frame = {
        at: [-347, 29, 0],
        az: -0.71 + 0.123 * u,
        el: 0.4 + 0.086 * c,
        width: size(194, 130),
        fov: 23,
      }
      moving = (r) => -358 + 51 * Math.sin(r)
      params.steam = on
      load = 'af'
      break
  }
  const sample = (age) => {
    const r = a - (age * Math.PI) / 12
    return {
      motor: convoy(S(lane).point, moving(r), [engine], pinLength)[0],
      v: ((moving(r + 0.0001) - moving(r - 0.0001)) * Math.PI) / 0.0024,
    }
  }
  const shot = consist(lane, moving(a), load)
  return { ...params, shot, frame, history: sample }
}
