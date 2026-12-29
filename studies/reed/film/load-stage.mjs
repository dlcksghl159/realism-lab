import { WebGLRenderer } from 'three'
import { fieldCamera, wetland } from '../../../web/reed/wetland.mjs'
import { RELEASE } from '../../../web/reed/track.mjs'

// One context per variant. All draws block on readback. No requestAnimationFrame throttling.
window.cost = () => {
  const names = ['legacy', 'single', 'all', 'fine']
  const w = 1280,
    h = 720
  const scenes = names.map((splash) => {
    const renderer = new WebGLRenderer({ preserveDrawingBuffer: true, antialias: false })
    const v = wetland(renderer, { ...fieldCamera, splash })
    v.size(w, h)
    const gl = renderer.getContext(),
      ext = gl.getExtension('WEBGL_debug_renderer_info'),
      px = new Uint8Array(4)
    const adapter = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'WebGL2'
    const draw = (t) => {
      v.camera.lookAt(...(t < 0.31 ? [-312, -172, 93] : [-506, -155, 36]))
      const start = performance.now()
      v.draw(RELEASE + t)
      gl.readPixels(w >> 1, h >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
      const ms = performance.now() - start
      if (!px[3] || gl.isContextLost() || gl.getError()) throw Error('Invalid read')
      return { ms: +ms.toFixed(4), drops: v.spray.drops.count }
    }
    return { draw, adapter }
  })
  for (let k = 0; k < 2; k++)
    for (const t of [0.135, 0.219, 0.356, 0.411, 0.488, 0.67, 0.817]) for (const s of scenes) s.draw(t)
  const rows = []
  const times = [
    0.107, 0.145, 0.166, 0.178, 0.199, 0.226, 0.247, 0.281, 0.309, 0.332, 0.353, 0.364, 0.387, 0.417,
    0.448, 0.476, 0.509, 0.549, 0.573, 0.612, 0.655, 0.699, 0.742, 0.817,
  ]
  const order = [
    [0, 1, 3, 2],
    [1, 2, 0, 3],
    [2, 3, 1, 0],
    [3, 0, 2, 1],
  ]
  for (let r = 0; r < 8; r++)
    for (let j = 0; j < times.length; j++) {
      const i = (7 * j + 5 * r) % times.length,
        t = times[i]
      const group = t < 0.175 || t > 0.78 ? 'dry' : t < 0.302 ? 'entry' : t < 0.506 ? 'emerge' : 'tail'
      const which = order[(i + r) % 4]
      for (const [turn, index] of which.entries())
        rows.push({ r, t, group, turn, splash: names[index], ...scenes[index].draw(t) })
    }
  return { rows, adapters: scenes.map((s) => s.adapter), engine: navigator.userAgent }
}
