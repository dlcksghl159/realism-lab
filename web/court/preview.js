/** A development turntable. Final game uses its own camera and scene. */
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { Tailor } from './rig.js'
import { poses } from './poses.js'
import { readAsset } from './mesh.js'
import { dress, textiles, daylight } from './cloth.js'

const params = new URLSearchParams(location.search)
const base = new URL('./gear/', location.href)
const key = params.get('key') || 'head'
const scene = new T.Scene()
const render = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
render.setPixelRatio(1)
render.setSize(innerWidth, innerHeight)
document.body.style.cssText =
  'background:radial-gradient(ellipse at 43% 48%,#504839 0%,#252826 47%,#101719 86%);margin:0;overflow:hidden'
document.body.append(render.domElement)
const camera = new T.PerspectiveCamera(25, innerWidth / innerHeight, 0.012, 60)
const [model, maps] = await Promise.all([readAsset(base, key), textiles(base)])
const sky = daylight()
const a = dress(model, Number(params.get('tone')), { ...sky, ...maps })
scene.add(a.mesh)
const tailor = key === 'head' ? null : new Tailor(a)
const orbit = new OrbitControls(camera, render.domElement)
orbit.minDistance = 0.136
orbit.maxDistance = 18
orbit.addEventListener('change', () => render.render(scene, camera))
render.domElement.style.cursor = 'grab'
function draw(opts = {}) {
  const pose = opts.pose || params.get('pose') || 'ready'
  if (tailor) {
    if (pose === 'bind') a.bones.forEach((m) => m.identity())
    else tailor.fit(pose, opts.feet, opts.flex)
  }
  const {
    yaw = 0.52,
    pitch = 0,
    y = key === 'head' ? 0.128 : 1.03,
    x = 0,
    z = 0,
    span = key === 'head'
      ? Math.max(0.655, (0.59 * innerHeight) / innerWidth)
      : Math.max(2.28, (1.35 * innerHeight) / innerWidth),
    detail = 1,
    filter = 1,
  } = opts
  const d = (span * 0.5) / Math.tan((camera.fov * Math.PI) / 360)
  camera.position.set(
    x + Math.sin(yaw) * Math.cos(pitch) * d,
    y + Math.sin(pitch) * d,
    z + Math.cos(yaw) * Math.cos(pitch) * d,
  )
  camera.lookAt(x, y, z)
  orbit.target.set(x, y, z)
  orbit.update()
  a.uniforms.detail.value = detail
  a.uniforms.filtering.value = filter
  render.render(scene, camera)
}
draw()
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  render.setSize(innerWidth, innerHeight)
  render.render(scene, camera)
})
window.addEventListener('keydown', (e) => {
  if (e.key === 'Home') draw()
})
window.turn = { draw, a, camera, sky, render, scene, T, orbit, tailor, poses }
