import { WebGLRenderer } from 'three'
import { fieldCamera, wetland } from '../../../web/reed/wetland.mjs'
import { movie } from './camera.mjs'
import { point, take } from './timeline.mjs'
import { RELEASE } from '../../../web/reed/track.mjs'

function active(w, h, splash) {
  const renderer = new WebGLRenderer({ preserveDrawingBuffer: true, antialias: false })
  const v = wetland(renderer, { ...fieldCamera, splash })
  v.size(w, h)
  function render(frame) {
    const { time } = point(take(frame), frame)
    v.camera.lookAt(...(frame < 686 ? [-312, -172, 93] : [-506, -155, 36]))
    v.draw(time)
  }
  return { v, renderer, gl: renderer.getContext(), render }
}
window.orders = ({
  w = 768,
  h = 432,
  n = 1,
  ticks = 1,
  frames = [600, 616, 632, 645, 651, 664, 682, 710, 725, 747, 765, 779, 794, 809, 821, 839, 852, 873],
  splash = 'legacy',
  types = ['field', 'film'],
  modes = ['hidden', 'cached', 'fresh', 'priority'],
}) => {
  const rows = []
  for (const type of types) {
    const state = type === 'film' ? movie(w, h, splash) : active(w, h, splash)
    const { v, gl } = state
    const { parts } = v.spray
    const sphere = (p) => (p.isInstancedMesh ? p : p.geometry)
    const reset = () => {
      for (const p of parts) sphere(p).boundingSphere = null
    }
    const before = v.spray.update
    let draw = ''
    const prev = parts.map((p) => p.renderOrder)
    for (const [j, p] of parts.entries())
      p.onBeforeRender = (renderer, scene, camera) => {
        if (camera === v.camera) draw += String(j)
      }
    const pixels = () => {
      const rgba = new Uint8Array(w * h * 4)
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba)
      if (gl.getError() || gl.isContextLost()) throw Error('Bad frame')
      return rgba
    }
    for (const mode of modes) {
      for (const [j, p] of parts.entries())
        p.renderOrder = mode === 'priority' ? j + 1 : mode === 'game' ? prev[j] : 0
      if (mode === 'hidden') v.camera.layers.disable(2)
      else v.camera.layers.enable(2)
      v.spray.update = (time) => {
        before(time)
        if (mode === 'fresh') reset()
        if (mode === 'hidden') for (const part of parts) part.visible = false
      }
      for (const frame of frames) {
        let first = null
        for (const seed of [0, 0.193, 0.239, 0.32, 0.352, 0.391, 0.434, 0.516]) {
          reset()
          if (seed) {
            v.bird.step(RELEASE + seed)
            before(RELEASE + seed)
            for (const p of parts) if (p.visible) sphere(p).computeBoundingSphere()
          }
          draw = ''
          state.render(frame, { n, ticks, diameter: 0.3, gem: 3.15, grade: 2 })
          const b = pixels()
          first ??= b
          let changed = 0,
            peak = 0,
            total = 0
          for (let i = 0; i < b.length; i += 4) {
            let high = 0
            for (let j = i; j < i + 3; j++) {
              const d = Math.abs(first[j] - b[j])
              high = Math.max(d, high)
              total += d
            }
            if (high) changed++
            if (high > peak) peak = high
          }
          rows.push({ type, mode, frame, seed, order: draw || '-', changed, peak, total })
        }
      }
    }
    state.renderer.dispose()
    state.renderer.forceContextLoss()
  }
  return rows
}
