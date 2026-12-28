/** A neutral softbox rig. Materials, skinning and animation come from the glTF. */
import * as T from 'three'
import { foothold } from './foothold.js'

function lighting(renderer, resolution) {
  const room = new T.Scene()
  room.background = new T.Color(0x31363e)
  function card(p, w, h, tint, gain) {
    const color = new T.Color(tint).multiplyScalar(gain)
    const patch = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color }))
    patch.position.fromArray(p)
    patch.lookAt(0, 0, 0)
    room.add(patch)
  }
  card([2, 3, -1.9], 1.1, 3.5, 0xffecd4, 6)
  card([1, 3, -1], 1.8, 2.9, 0xffffff, 3.4)
  card([-0.65, 3.2, 0.64], 1.65, 4.5, 0xfff5de, 4.4)
  card([1.25, 0.6, 4], 0.25, 6.5, 0xedf8ff, 7)
  card([0, 0.6, 4], 0.65, 6.5, 0xedf8ff, 4)
  card([-2.5, 0.86, 3], 2, 4.3, 0x94c7f8, 4.9)
  card([-3.3, 0.5, -0.6], 0.68, 5.3, 0xfde9cc, 6.7)
  card([-2.6, 1.5, -3], 2.3, 2.5, 0xc5dbff, 3.3)
  card([3.3, 0.82, 0], 2.7, 0.51, 0xffefd3, 3)
  card([3.3, 1.7, 0.14], 1.7, 0.14, 0xffefd3, 4.5)
  card([0, -3, 0], 8, 8, 0xd5b694, 0.23)
  const pmrem = new T.PMREMGenerator(renderer)
  const map = pmrem.fromScene(room, 0.015, 0.1, 8, { size: resolution })
  for (const patch of room.children) {
    patch.geometry.dispose()
    patch.material.dispose()
  }
  pmrem.dispose()
  return map
}
export function booth(canvas, model, detail = true) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.09
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const camera = new T.PerspectiveCamera(28, 1, 0.018, 80)
  const stage = new T.Scene()
  const map = lighting(renderer, detail ? 256 : 128)
  stage.environment = map.texture
  stage.environmentIntensity = 0.91
  const wall = 0x12171e
  stage.background = new T.Color(wall)

  const mat = new T.MeshLambertMaterial({ color: 0x313842, emissive: 0x232934 })
  const floor = new T.Mesh(new T.CircleGeometry(25, 96), mat)
  floor.rotation.x = -Math.PI * 0.5
  floor.position.y = 0
  floor.receiveShadow = true
  stage.add(floor)
  const contact = foothold(stage, floor, renderer, detail ? 1024 : 512)
  const key = new T.DirectionalLight(0xffead3, 2.4)
  key.position.set(-3.3, 5, 1.99)
  key.castShadow = true
  const size = detail ? 3072 : 1024
  key.shadow.mapSize.set(size, size)
  Object.assign(key.shadow.camera, { left: -2.7, right: 2.7, top: 2.7, bottom: -2.7, near: 1, far: 11 })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.bias = -0.00018
  key.shadow.normalBias = 0.0021
  key.shadow.radius = 4.4
  const fill = new T.DirectionalLight(0xa7d0ff, 1.4)
  fill.position.set(0, 1.7, -3.15)
  const rim = new T.DirectionalLight(0xffdfaa, 1.7)
  rim.position.set(2.1, 1.54, -0.42)
  stage.add(key, fill, rim, model)
  const palettes = new Set()
  model.traverse((o) => {
    if (o.isSkinnedMesh) palettes.add(o.skeleton)
    if (!o.isMesh) return
    o.castShadow = true
    o.receiveShadow = true
    o.frustumCulled = false
  })
  function show({
    w = 1280,
    h = 720,
    eye = [-4.42, 1.34, 0],
    focus = [0, 0.94, 0],
    fov = 32,
    shade = 1,
    sync = true,
    cast = true,
    exposure = 1.09,
    env = 0.91,
  } = {}) {
    if (w !== canvas.width || h !== canvas.height) renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = fov
    camera.position.fromArray(eye)
    camera.lookAt(...focus)
    camera.updateProjectionMatrix()
    renderer.toneMappingExposure = exposure
    stage.environmentIntensity = env
    if (sync) {
      // The previous shadow pass can mark this skeleton as already updated.
      model.updateMatrixWorld(true)
      for (const palette of palettes) palette.update()
    }
    renderer.shadowMap.enabled = cast
    contact.draw(shade)
    renderer.render(stage, camera)
    return canvas
  }
  function dispose() {
    contact.dispose()
    map.dispose()
    floor.geometry.dispose()
    floor.material.dispose()
    key.shadow.dispose()
    renderer.dispose()
  }
  return { show, dispose, renderer, camera, stage }
}
