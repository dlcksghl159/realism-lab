import { Vector3 } from 'three'
import { assemble } from '../../web/court/stage.js'
import { landscape } from '../../web/court/world.js'
import { response } from '../../web/court/response.js'
import { Bout, HZ } from '../../web/court/bout.js'
import { demonstrate } from '../../web/court/demo.js'

const canvas = document.querySelector('canvas')
const data = new URL('gear/', location.href)
const costume = new URLSearchParams(location.search).get('costume')
if (window.beforeAssembly) window.beforeAssembly(data)
const stage = await assemble(canvas, data, 'guards', costume === 'original' ? false : costume)
const world = await landscape(stage, data, { bed: true, atlas: window.testAtlas })
const fx = response(stage, world)
function show({
  fitted = costume !== 'original',
  bend = false,
  w = 1440,
  h = 944,
  t = 0,
  target = 'rim',
  resist = 'firm',
  demo = true,
  eye,
  focus,
  fov = 31.4,
  aperture = 2.64,
  effects = true,
  flashes = false,
  lens = {},
} = {}) {
  for (const u of stage.figures) u.rig.fitted = fitted
  const g = new Bout({ target, resist, grasp: fitted, bend })
  const d = stage.director
  Object.assign(d, { range: 0, flank: 1.175, tilt: 0.201, shoulder: -1, mode: 'room' }, lens)
  stage.renderer.setSize(w, h)
  fx.reset(g)
  while (g.clock.wall < t) {
    g.step(demo ? demonstrate(g) : {})
    fx.advance(g)
  }
  const frames = g.frames()
  const cam = d.frame(frames, 1, w / h, true)
  if (eye) {
    cam.position.set(...eye)
    cam.lookAt(...focus)
    cam.fov = fov
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
  stage.set(frames, t / HZ)
  world.bath.dof.value.set(
    focus ? cam.position.distanceTo(new Vector3(...focus)) : 4,
    focus ? aperture : 0,
    1,
  )
  fx.leaves.leaves.visible = fx.leaves.shade.visible = effects
  fx.sample({ flashes: flashes && effects })
  world.draw(cam)
  return canvas
}
window.studio = { show, world, stage, fx }
