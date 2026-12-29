import { lab, views, error } from './pictures.mjs'
import { reflection } from './refocus.mjs'
import { variants } from './ranges.mjs'

const split = { ranges: [1120, 1570], dividers: [1360] }
const thirds = { ranges: [1120, 1520, 1810], dividers: [1360, 1670] }
const pair = { ...split, edge: 3 }

export const options = {
  original: {},
  energy: { ranges: [1120] },
  farther: { ranges: [1530] },
  two: split,
  three: thirds,
  halo: { edge: 4 },
  covered: { edge: 2 },
  fine: { edge: 3 },
  pair,
  extra: { ...thirds, edge: 3 },
  auto: { ...pair, reflect: 1 },
  fixed: { ...pair, reflect: 2, k: 0.9 },
  depth: { ...pair, reflect: 3, k: 0.9 },
  residual: { ...pair, reflect: 4, k: 0.9 },
  wide: { ...pair, reflect: 4, k: 1.55 },
  thin: { ...pair, reflect: 4, k: 0.9, base: 0.4 },
}

export const holdout = [
  { name: 'lift', time: 7.59, focal: 187, target: [-48, 54, 6] },
  { name: 'entry', time: 7.745, focal: 226, target: [-273, -169, 87] },
  { name: 'exit', time: 7.881, focal: 115, target: [-494, -190, 56] },
  { name: 'distant', time: 8.44, focal: 399, target: [-255, 145, -715] },
  { name: 'return', time: 9.368, focal: 216, target: [353, 185, 100] },
  { name: 'wide', time: 9.719, focal: 65, target: [0, -35, 0] },
]

window.variantsTest = ({
  n = 1024,
  pictures = false,
  stops = [3.5, 6.3, 16],
  cameras = views,
  treatments = options,
  fresh = false,
  followup = false,
  width = 960,
  height = 600,
} = {}) => {
  const { w, h, view, gl, renderer, read, size, pose, shot } = lab(width, height)
  if (fresh) {
    cameras = holdout
    treatments = Object.fromEntries(
      ['original', 'two', 'fine', 'pair', 'auto', 'residual', 'extra'].map((key) => [key, options[key]]),
    )
  }
  if (followup) {
    cameras = holdout
    treatments = { fixed: options.fixed, residual: options.residual }
  }
  const variant = variants(view),
    water = reflection(view),
    change = (m) => {
      variant(m)
      water(m)
    }
  const rows = [],
    pairs = []
  for (const camera of cameras) {
    for (const stop of stops) {
      size()
      const p = pose(camera, stop)
      const save = (mode) => {
        if (pictures && stop === 6.3)
          pairs.push([camera.name + '-' + mode, renderer.domElement.toDataURL()])
      }
      change()
      shot.render(p, n)
      const reference = read()
      save('aperture')
      size(false)
      for (const [mode, value] of Object.entries(treatments)) {
        change(value)
        shot.render({ ...p, mode: 'post' })
        const image = read()
        save(mode)
        rows.push({ name: camera.name, stop, mode, ...error(reference, image, w, h) })
      }
    }
  }
  if (gl.getError() || gl.isContextLost()) throw Error('Renderer unavailable')
  return { rows, pairs }
}
