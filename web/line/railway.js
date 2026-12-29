/** One set of visuals receives snapshots. Picking and turn history live outside the renderer. */
import * as T from 'three'
import { wagons } from './yard.mjs'
import { pitch } from './rail.mjs'
import { locomotive, wheelset, place, drawbar, lineUp } from './pose.mjs'

export function connections(snapshot) {
  const { cars, links, load } = snapshot
  const out = links.slice()
  // A parked row stays coupled between neighbours. Detach only the selected cut.
  const rest = Object.keys(cars).filter((k) => !load.includes(k))
  for (const u of rest)
    for (const v of rest) {
      const a = cars[u],
        b = cars[v]
      if (Math.abs(b.x - a.x - pitch) < 0.001 && Math.abs(b.z - a.z) < 0.001)
        out.push([a.rearPin, b.frontPin])
    }
  return out
}
export async function railway(lab, { small = false, include = wagons, base = './gear/' } = {}) {
  const { scene, shop } = lab
  const suffix = small ? '-s' : ''
  const names = [
    'engine',
    'wagon',
    'link',
    'points',
    'rail',
    'sleepers',
    ...[...include].map((k) => 'goods-' + k),
  ]
  const models = {}
  await Promise.all([
    shop.footprint(base),
    ...names.map(async (k) => {
      models[k] = await shop.load(k + (k === 'link' ? '' : suffix), base)
    }),
  ])
  function figure(key, receives = false) {
    const mesh = shop.figure(models[key], 0, receives)
    mesh.name = key
    scene.add(mesh)
    return mesh
  }
  const points = figure('points', true)
  const rails = figure('rail', true)
  const ties = figure('sleepers', true)
  const motor = figure('engine')
  const links = Array.from({ length: include.length }, () => figure('link'))
  const cars = {}
  for (const key of include) cars[key] = { bottom: figure('wagon'), top: figure('goods-' + key) }
  const tint = new T.Vector3(0.213, 0.149, 0.047)
  function pose(snapshot, lit = '') {
    const pins = connections(snapshot)
    for (const [i, m] of links.entries()) {
      m.visible = i < pins.length
      if (m.visible) drawbar(m, ...pins[i])
    }
    locomotive(motor, snapshot.motor)
    for (const [k, { bottom, top }] of Object.entries(cars)) {
      const a = snapshot.cars[k]
      bottom.visible = top.visible = !!a
      if (!a) continue
      wheelset(bottom, a)
      place(top, a)
      top.userData.accent.copy(tint).multiplyScalar(lit.includes(k) ? 1 : 0)
    }
    lineUp(points, snapshot.points)
    shop.ground(snapshot)
  }
  return { motor, points, rails, ties, cars, links, pose }
}
