import { WebGLRenderer } from 'three'
import { exposure } from './exposure.mjs'
import { wetland } from '../../web/reed/wetland.mjs'
export const views = [
  { name: 'perch', time: 0.1, focal: 235 },
  { name: 'reeds', time: 0.452, focal: 169, origin: [640, 21, 1810] },
  { name: 'landing', time: 9.741, focal: 285, target: [12, 45, 0] },
  { name: 'spray', time: 7.947, focal: 172, target: [-531, -149, 32] },
]
export function lab(w = 960, h = 600, options = {}) {
  const renderer = new WebGLRenderer({ preserveDrawingBuffer: true, antialias: false })
  const gl = renderer.getContext()
  const view = wetland(renderer, options)
  const { camera, bird } = view
  const shot = exposure(view)
  const size = (full = true) => view.size(w, h, full ? [1, 1, 1, 1] : undefined)
  size()
  function pose({ origin = [0, 158, 1850], target = [-12, 36, 0], focal, time }, stop) {
    camera.position.set(...origin)
    camera.lookAt(...target)
    camera.updateMatrixWorld()
    bird.step(time)
    const focus = -bird.markers().a.clone().applyMatrix4(camera.matrixWorldInverse).z
    return { focus, time, stop, focal }
  }
  function read() {
    const rgba = new Uint8Array(w * h * 4)
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba)
    return rgba
  }
  return { renderer, gl, view, pose, size, shot, read, w, h }
}
export function error(a, b, w, h) {
  const tile = 24
  if (w % tile || h % tile || a.length !== w * h * 4 || a.length !== b.length)
    throw Error('Unaligned tiles')
  const blocks = new Float64Array((w * h) / (tile * tile))
  const hist = new Uint32Array(256)
  let sum = 0,
    square = 0,
    eight = 0
  const pixels = w * h
  for (let i = 0; i < pixels; i++) {
    let high = 0,
      total = 0
    for (let c = 4 * i; c < 4 * i + 3; c++) {
      const d = Math.abs(a[c] - b[c])
      total += d
      square += d * d
      high = Math.max(high, d)
    }
    sum += total
    if (high >= 8) eight++
    hist[high]++
    const x = i % w,
      y = h - 1 - Math.floor(i / w)
    blocks[Math.floor(y / tile) * (w / tile) + Math.floor(x / tile)] += total
  }
  let at = 0
  for (let i = 1; i < blocks.length; i++) if (blocks[i] > blocks[at]) at = i
  let p95 = 0,
    cumulative = hist[0]
  while (cumulative < 0.95 * pixels) cumulative += hist[++p95]
  return {
    mae: +(sum / (pixels * 3)).toFixed(6),
    rmse: +Math.sqrt(square / (pixels * 3)).toFixed(6),
    p95,
    eight,
    tile: +(blocks[at] / (tile * tile * 3)).toFixed(4),
    x: (at % (w / tile)) * tile,
    y: Math.floor(at / (w / tile)) * tile,
  }
}
