/** Static parts of the railway. Keep track, surroundings and rolling stock independently inspectable. */
import { scatter } from './seeds.js'
export async function valley(lab, { small = false, base = './gear/' } = {}) {
  const { shop, scene } = lab
  const layers = ['desk', 'case', 'earth', 'water', 'bridges']
  const tier = new Set(['earth', 'water', 'bridges'])
  const parts = {}
  const seeds = scatter(lab, base, small ? 'seeds-s' : 'seeds')
  const trees = scatter(lab, base, small ? 'grove-s' : 'grove')
  await Promise.all(
    layers.map(async (key) => {
      const model = await shop.load(key + (small && tier.has(key) ? '-s' : ''), base)
      const mesh = shop.figure(model, 0, key === 'earth')
      mesh.name = key
      parts[key] = mesh
      scene.add(mesh)
    }),
  )
  Object.assign(parts, await seeds, await trees)
  function time(t) {
    shop.common.seconds.value = t
  }
  return { parts, time }
}
