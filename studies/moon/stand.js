/** The cover and focus plates. Share the camera, pose and lighting across each pair. */
import { View } from '../../web/moon/view.js'
import { frame } from '../../web/moon/camera.js'
import { Night, legs } from '../../web/moon/night.js'
import { boxes } from '../../web/moon/dial.js'
import { controller } from '../../web/moon/walker.js'
import { snapshot } from '../../web/moon/clockwork.js'

async function setup() {
  const canvas = document.getElementById('surface')
  const view = await View.load(canvas)
  view.renderer.debug.onShaderError = () => {
    throw Error('Shader compilation failed')
  }
  const stage = new Night()
  const x = 4.1,
    z = 23.83
  Object.assign(stage.root, { x, z, yaw: 2.16 })
  stage.actor = controller(legs, stage.root, boxes)
  stage.now = snapshot(stage.root, stage.actor.rig.feet)
  stage.prev = stage.now
  document.getElementById('front').hidden = document.getElementById('poster').hidden = true
  canvas.hidden = false
  window.plate = (name) => {
    const wide = name.startsWith('cover')
    const d = 13.2
    const angle = -0.41
    const height = 3.45
    const centre = wide ? [0.723, 0.506] : [0.5, 0.51]
    const aperture = name.endsWith('deep') ? 0 : 0.27
    const time = 3.45
    view.size(innerWidth, innerHeight, 4)
    view.state(stage)
    view.pose({ ...stage.pose(), open: name === 'open' ? 0.79 : 0, time })
    view.sky({ count: 3, sky: 0.45, finish: 0 }, 4)
    frame(view, {
      eye: [x + Math.sin(angle) * d, height, z + Math.cos(angle) * d],
      aim: [x, 1.34, z],
      centre,
      aperture,
      fov: wide ? 33 : name === 'square' ? 33 : 24,
      exposure: 1.42,
      focus: Math.hypot(d, height - 1.34) - 0.63,
      depth: 1.44,
    })
    const u = view.uniforms
    u.guidance.value = 0.47
    u.watch.value = 0.31
    u.playerLight.value = 0
    // Last plate. Crop at the top of the desk to see past the ceiling.
    if (name === 'desk') {
      view.actor.root.visible = view.cloud.visible = false
      view.room.root.visible = view.globe.root.visible = false
      view.state(new Night())
      view.pose(new Night().pose())
      u.insect.value.set(200, 200, 1, 0)
      u.raysOn.value = u.mist.value = u.watch.value = u.shadow.value = u.drifting.value = 0
      u.guidance.value = 0.44
      view.cam.near = 218
      view.cam.up.set(0, 0, -1)
      frame(view, { eye: [0, 240, 0], aim: [0, 0, 0], span: 68, exposure: 1.46 })
    }
    view.draw()
  }
}
setup().catch((e) => {
  document.body.textContent = e.message
  throw e
})
