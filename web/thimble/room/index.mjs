// Thimble, a tailor's apprentice. Public entry point for the gait lab.
// Pass the bytes of the supplied Thimble.glb. All distances are millimetres,
// all angles degrees. The caller owns time and the canvas's CSS dimensions.
import {
  OrthographicCamera, PerspectiveCamera, Scene, Vector3, WebGLRenderer
} from 'three'
import { readPuppet, radians } from './skeleton.mjs'
import { createLens } from './light.mjs'
import { tailor } from './tailor.mjs'
import { workbench } from './workbench.mjs'
import { windowPass } from './softbox.mjs'
import { varnish } from './varnish.mjs'

/**
 * Load the supplied GLB once. draw() seeks to a phase in Run or Rest, renders
 * into the requested pixel width and height, and returns the named landmarks.
 * A landmark keeps its GLB name even if a turn takes the near boot away.
 * After drawing, project(x, y, z) uses that camera. Each result contains world
 * x, y, z and pixel u, v measured from the upper left of the drawing buffer.
 * Call dispose() when the view closes.
 */
export async function createRoom(canvas, glbArrayBuffer) {
  const puppet = await readPuppet(glbArrayBuffer)
  const renderer = new WebGLRenderer({ canvas, alpha: false, antialias: false })
  const stage = new Scene()
  const lens = createLens(renderer)
  const light = windowPass(renderer, puppet)
  const floorUp = new Vector3()
  const common = { ...lens.uniforms, ...light.uniforms, floorUp: { value: floorUp } }
  const polish = varnish(renderer, puppet, common)
  common.mirror = { value: polish.texture }
  const mouse = tailor(puppet, stage, common)
  const tableTop = workbench(puppet, stage, common, mouse.occluder)
  const orbit = new PerspectiveCamera(24, 1, 4, 2300)
  const side = new OrthographicCamera(-64, 64, 64, -64, 4, 2300)
  const center = new Vector3()
  const direction = new Vector3()
  const target = new Vector3()
  const distance = 340
  let camera

  // Solve for an eye at least 18 mm above the inclined work surface. This
  // matters when looking uphill along the length of the board at a low angle.
  function minPitch({ yaw = 22, tilt = 0, pan = 0, panY = 0, focus = 47 } = {}) {
    const a = tilt * radians
    const height = Math.cos(a) * (panY + focus) - Math.sin(a) * (pan - 5)
    const rise = Math.sin(yaw * radians) * Math.tan(a)
    const arm = distance * Math.cos(a) * Math.hypot(1, rise)
    const low = Math.asin(Math.min(1, Math.max(-1, (18 - height) / arm)))
    return Math.max(0, (Math.atan(rise) + low) / radians)
  }

  function project(x, y = 0, z = 0) {
    const { x: width, y: height } = lens.uniforms.frameSize.value
    const p = target.set(x, y, z).project(camera)
    return { x, y, z, u: (1 + p.x) * .5 * width, v: (1 - p.y) * .5 * height }
  }

  function draw({
    width = canvas.width, height = canvas.height, action = 'Run', phase = 0,
    x = 0, y = 0, z = 0, facing = 1, actorYaw = facing < 0 ? 180 : 0,
    pan = 0, panY = 0, table = 0, tilt = 0, camera: mode = 'orbit',
    yaw = 22, pitch = 6, zoom = 1, focus = 47, quality = 'full'
  } = {}) {
    const slope = tilt * radians
    const fast = quality === 'fast'
    const aspect = width / height
    const span = 128 / zoom
    if (mode === 'side') {
      // At unity zoom a 768 px high plate spans 128 mm, at six pixels per mm.
      // Pan names the world point at 42 px right and 282 px below image centre.
      camera = side
      side.left = -span * aspect * .5
      side.right = -side.left
      side.top = span * .5
      side.bottom = -side.top
      center.set(pan - 7, panY + focus, 0)
      direction.set(0, 0, 1)
    } else {
      camera = orbit
      orbit.aspect = aspect
      orbit.fov = 2 / radians * Math.atan(span * Math.max(1, .89 / aspect) / (2 * distance))
      center.set(pan - 5, panY + focus, 0)
      const a = yaw * radians
      const b = Math.max(minPitch({ yaw, tilt, pan, panY, focus }), pitch) * radians
      direction.set(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b))
    }
    camera.position.copy(center).addScaledVector(direction, distance)
    camera.lookAt(center)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    floorUp.set(-Math.sin(slope), Math.cos(slope), 0)
    // Actor and table shift separately along their local X axis before the
    // incline turns both about world +Z. The camera's pan stays in world axes.
    puppet.pose({ action, phase, x, y, z, actorYaw, slope })
    if (!fast) light.cast()
    if (!fast && camera === orbit) polish.reflect(camera, width, height)
    mouse.update(fast)
    tableTop.update({ slope, table, fast })
    lens.expose(stage, camera, center, direction, width, height, zoom, fast)
    return puppet.marks(project)
  }

  function dispose() {
    tableTop.dispose()
    mouse.dispose()
    light.dispose()
    polish.dispose()
    puppet.dispose()
    lens.dispose()
    renderer.dispose()
  }

  try {
    await lens.prepare(orbit, [stage, light.scene, polish.scene])
  } catch (error) {
    dispose()
    throw error
  }
  return { draw, project, minPitch, dispose }
}
