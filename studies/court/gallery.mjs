/** First view in the gallery. Change the grip, keep time and camera fixed. */
import { studio } from './studio.mjs'
const root = new URL('../../docs/media/court/', import.meta.url)
const common = {
  eye: [-0.883, 1.391, 0.292],
  focus: [0.543, 1.47, 0.943],
  fov: 37.85,
  t: 164,
  aperture: 2.31,
  bend: true,
  target: 'inset',
}
for (const kit of ['wrap', 'original']) {
  await studio(
    async (p, still) => {
      await still(kit === 'wrap' ? 'cover' : 'rigid', { w: 2240, h: 1260, ...common }, 0.925, root)
      if (kit === 'wrap') {
        await still(
          'film',
          {
            w: 1600,
            h: 900,
            t: 190,
            aperture: 1.84,
            eye: [-1.86, 1.105, 1.071],
            focus: [-0.37, 1.192, 0.821],
            fov: 40,
            flashes: true,
            bend: true,
            target: 'inset',
          },
          0.926,
          root,
        )
        await still(
          'courtyard',
          {
            w: 1600,
            h: 900,
            t: 64,
            aperture: 0.5,
            eye: [3.55, 0.763, 0.68],
            focus: [0.084, 0.877, 0.316],
            fov: 40,
            bend: true,
            target: 'inset',
          },
          0.926,
          root,
        )
      }
      if (kit === 'original') {
        for (const [target, t] of [
          ['end', 209],
          ['rim', 211],
        ])
          await still(
            target === 'end' ? 'short' : 'point',
            {
              w: 1120,
              h: 820,
              t,
              target,
              eye: [0.88, 1.489, -0.427],
              focus: [0.116, 1.467, -0.195],
              fov: 35,
              aperture: 1.98,
              effects: false,
            },
            0.947,
            root,
          )
      }
    },
    undefined,
    undefined,
    kit,
  )
}
