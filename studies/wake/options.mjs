// Use the very same changes for timed runs and image checks.
export const options = {
  full: 1,
  coarser: { density: 15 },
  fittings: { detail: 0.47 },
  unlitShadow: { shadow: 0 },
  reflect: { mirror: 0 },
  lensOff: { lens: 0 },
  noAA: { samples: 0 },
  texture: { quick: true },
  small: 0,
}
// Same mesh as quality zero. Explicit fields keep this experiment reproducible.
const geometry = { density: 15, detail: 0.47, shadow: 0, mirror: 0, lens: 0, samples: 0, quick: true }
export const secondary = {
  full: 1,
  small: 0,
  glow: { ...geometry, glow: true },
  film5: { ...geometry, lens: 5 },
  edges: { ...geometry, lens: 5, axial: true },
}
