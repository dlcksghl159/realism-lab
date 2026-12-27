// No game UI, timing loop, or animations. The five home views and the transfer
// poses use the same renderer as the public game. Run through replay.mjs.
import { studio } from '../../web/bar/studio.js'
import { equipment } from '../../web/bar/pour.js'
import { Shot, shotState } from '../../web/bar/shot.js'

const canvas = document.querySelector('canvas')
const app = await studio(canvas)
const gl = app.renderer.getContext()
const info = gl.getExtension('WEBGL_debug_renderer_info')
if (!info || app.software || !app.quality || canvas.width !== 1280 || canvas.height !== 720) {
  throw Error('The reference browser run requires hardware WebGL 2 at 1280 × 720')
}
const gpu = gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
if (/swiftshader|llvmpipe|basic render|software/i.test(gpu)) throw Error('Software backend')
const initial = {}
for (const [key, handle] of Object.entries(app.controls)) {
  if (typeof handle.value === 'number') initial[key] = handle.value
}
const rig = await equipment(app)
rig.show(shotState(0.709))
app.draw()
rig.show(new Shot().state)
if (
  app.nodes.needle.rotation.z !== (131 * Math.PI) / 180 ||
  app.nodes.switch.rotation.x !== 0 ||
  rig.jet.mesh.visible
)
  throw Error('Pump must be off')
const scratch = document.createElement('canvas')
function check() {
  if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error('Failed WebGL state check')
}
function frame(view, revision = 0, overrides = {}) {
  for (const [k, v] of Object.entries({ ...initial, ...overrides })) {
    if (!(k in initial)) throw Error('Unknown setting ' + k)
    app.controls[k].value = v
  }
  app.draw(revision, view)
}
function capture(view, overrides, n) {
  if (n === 0) frame(view, 0, overrides)
  else for (let i = 1; i <= n; i++) frame(view, i, overrides)
  check()
  if (!view.region) return canvas.toDataURL('image/png')
  const [x, y, w, h] = view.region
  scratch.width = w
  scratch.height = h
  scratch.getContext('2d').drawImage(canvas, x, y, w, h, 0, 0, w, h)
  return scratch.toDataURL('image/png')
}
window.testBench = { frame, capture, initial, gpu, check, gl, app }
