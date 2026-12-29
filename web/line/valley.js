/** Static parts of the railway. Keep track, surroundings and rolling stock independently inspectable. */
import { paddle } from './pose.mjs'
import { scatter } from './seeds.js'
export async function valley(lab, { small = false, base = './gear/' } = {}) {
  const { shop, scene } = lab
  const layers = [
    'desk',
    'case',
    'earth',
    'water',
    'bridges',
    'mill',
    'wheel',
    'tower',
    'depot',
    'market',
    'fence',
  ]
  const tier = new Set([
    'earth',
    'water',
    'bridges',
    'mill',
    'wheel',
    'tower',
    'depot',
    'market',
    'fence',
  ])
  const parts = {}
  const seeds = scatter(lab, base, small ? 'seeds-s' : 'seeds')
  const trees = scatter(lab, base, small ? 'grove-s' : 'grove')
  const [seedsDone, treesDone] = await Promise.all([
    seeds,
    trees,
    ...layers.map(async (key) => {
      const model = await shop.load(key + (small && tier.has(key) ? '-s' : ''), base)
      const mesh = shop.figure(model, 0, key === 'earth', key === 'water')
      mesh.name = key
      parts[key] = mesh
      scene.add(mesh)
    }),
  ])
  Object.assign(parts, seedsDone, treesDone)
  lab.enableRiver()
  function time(t) {
    shop.common.seconds.value = t
    paddle(parts.wheel, t)
  }
  return { parts, time }
}
