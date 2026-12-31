// The transfer table uses millimetres, radians and physical framebuffer pixels.
// +Y is up. The observer sits at +Z. The caller owns time and all input.
import {
  Group, Mesh, PerspectiveCamera, Raycaster, Scene, Vector2, Vector3, WebGLRenderer
} from 'three'
import { grain } from './grain.mjs'
import { surface } from './light.mjs'
import { spool, tie } from './spindle.mjs'
import { workbench } from './cache.mjs'
import { cues } from './cues.mjs'
import { probe } from './pick.mjs'

const pitch = 38 * Math.PI / 180

export function createRoom(canvas) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false })
  const camera = new PerspectiveCamera(24, 1, 2, 1800)
  camera.position.set(0, 8 + 300 * Math.sin(pitch), 300 * Math.cos(pitch))
  camera.lookAt(0, 8, 0)
  camera.updateMatrixWorld(true)
  const size = new Vector2()
  const pixels = { value: 1 }
  const scene = new Scene()
  const bobbin = new Group()
  const texture = grain()
  const common = {
    size: { value: size }, pixels, grain: { value: texture }, center: { value: bobbin.position }
  }
  const table = workbench(renderer, common)
  const shadows = cues(scene, common, table.texture, camera, pitch)
  const cloth = surface(common)
  const body = new Mesh(spool(), cloth)
  const ribbon = new Mesh(tie(), cloth)
  bobbin.add(body, ribbon)
  scene.add(bobbin)
  const intersect = probe(bobbin, body, ribbon)
  const point = new Vector3()
  const cursor = new Raycaster()
  const screen = new Vector2()
  let stale = true

  function redraw() { stale = true }
  canvas.addEventListener('webglcontextrestored', redraw)

  function draw({
    width = canvas.width, height = canvas.height,
    x = -42, z = 0, h = 0, yaw = 0, marked = true, contact = true, cast = true,
    contactH = h, castH = h
  } = {}) {
    if (width < 1 || height < 1) return
    if (size.x !== width || size.y !== height || stale ||
        canvas.width !== width || canvas.height !== height) {
      if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false)
      else renderer.setViewport(0, 0, width, height)
      size.set(width, height)
      pixels.value = Math.min(width / 166, height / 112)
      camera.aspect = width / height
      camera.fov = 360 / Math.PI * Math.atan(height / (600 * pixels.value))
      camera.updateProjectionMatrix()
      table.photograph(camera, width, height)
      stale = false
    }
    bobbin.position.set(x, h, z)
    bobbin.rotation.y = marked ? yaw : 0
    ribbon.visible = marked
    shadows.set(contact ? contactH : -1, cast ? castH : -1)
    renderer.render(scene, camera)
  }

  function project(x, y, z) {
    point.set(x, y, z).project(camera)
    return { u: (point.x + 1) * size.x / 2, v: (1 - point.y) * size.y / 2 }
  }

  function pick(u, v) {
    if (!size.x || !size.y || u < 0 || v < 0 || u >= size.x || v >= size.y) return null
    screen.set(2 * u / size.x - 1, 1 - 2 * v / size.y)
    cursor.setFromCamera(screen, camera)
    return intersect(cursor.ray)
  }

  function dispose() {
    canvas.removeEventListener('webglcontextrestored', redraw)
    table.dispose()
    shadows.dispose()
    texture.dispose()
    body.geometry.dispose()
    ribbon.geometry.dispose()
    cloth.dispose()
    renderer.dispose()
  }

  return { draw, project, pick, dispose }
}
