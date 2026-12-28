import { studio } from './studio.mjs'
await studio(async (p, still) => {
  const camera = { eye: [0.973, 1.591, -0.968], focus: [0.038, 1.52, -0.18], fov: 33.7, aperture: 3.1 }
  await still('early', { ...camera, t: 209, target: 'end' })
  await still('touch', { ...camera, t: 211, target: 'rim' })
})
