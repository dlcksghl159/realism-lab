import { studio } from './studio.mjs'
for (const [name, kit] of [
  ['fold', 'original'],
  ['grip', 'wrap'],
])
  await studio(
    async (p, still) =>
      still(name, {
        w: 1440,
        h: 938,
        ...{ eye: [0.314, 1.78, 0.025], focus: [0.224, 1.437, 1.046], fov: 39, t: 164, aperture: 2.35 },
      }),
    undefined,
    undefined,
    kit,
  )
