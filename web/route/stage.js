import * as T from 'three'
import { depot } from './depot.js'
import { atmosphere } from './air.js'
import { finish } from './finish.js'
import { gateAmount } from './courier.js'
import { origin, target, gates } from './floor.js'

const v3 = (...a) => new T.Vector3(...a)
const uniform = (value) => ({ value })
const h = Math.PI * 0.5
function buildLights(scene, data) {
  const { sun, key } = data.light
  const dir = v3(...sun)
  const lamp = new T.DirectionalLight(new T.Color(...key), Math.PI)
  lamp.target.position.set(0, 2.83, -2.17)
  lamp.position.copy(lamp.target.position).addScaledVector(dir, 32)
  lamp.castShadow = true
  Object.assign(lamp.shadow.camera, {
    left: -20.2,
    right: 20.2,
    bottom: -13.4,
    top: 13.4,
    near: 2,
    far: 63,
  })
  lamp.shadow.camera.updateProjectionMatrix()
  lamp.shadow.mapSize.set(4096, 3072)
  lamp.shadow.bias = -0.000134
  lamp.shadow.normalBias = 0.009
  lamp.shadow.radius = 2.1
  lamp.shadow.autoUpdate = false
  lamp.shadow.needsUpdate = true
  scene.add(lamp, lamp.target)
  return { lamp, dir }
}
function shadowPass() {
  const depthTexture = new T.DepthTexture(512, 512, T.UnsignedIntType)
  depthTexture.minFilter = depthTexture.magFilter = T.NearestFilter
  const target = new T.WebGLRenderTarget(512, 512, { depthTexture })
  const camera = new T.OrthographicCamera(-1.517, 1.517, 1.517, -1.517, 0.2, 8)
  const material = new T.MeshBasicMaterial({ colorWrite: false, side: T.DoubleSide })
  camera.layers.set(2)
  const projection = new T.Matrix4()
  function render(renderer, scene, dir, point) {
    camera.position.copy(point).addScaledVector(dir, 4)
    camera.lookAt(point)
    camera.updateMatrixWorld()
    scene.overrideMaterial = material
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    scene.overrideMaterial = null
    projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    renderer.setRenderTarget(null)
  }
  return { render, depthTexture, projection }
}
function perspectiveReflection(floating) {
  const camera = new T.PerspectiveCamera()
  const target = new T.WebGLRenderTarget(2, 2, {
    type: floating ? T.HalfFloatType : T.UnsignedByteType,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    magFilter: T.LinearFilter,
  })
  const vp = new T.Matrix4()
  function draw(renderer, scene, main, aim, u) {
    camera.position.copy(main.position)
    camera.position.y *= -1
    camera.up.set(0, -1, 0)
    camera.aspect = main.aspect
    camera.near = main.near
    camera.far = main.far
    camera.fov = main.fov
    camera.lookAt(aim.x, -aim.y, aim.z)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    u.reflection.value = null
    u.returning.value = 1
    u.mirrorLevel.value = 0
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    u.reflection.value = target.texture
    u.returning.value = 0
    u.mirrorLevel.value = 1
  }
  return {
    draw,
    vp,
    resize: (w, h) =>
      target.setSize(Math.max(2, Math.ceil(w * 0.417)), Math.max(2, Math.ceil(h * 0.417))),
  }
}

function install(scene, data, u) {
  const nodes = {}
  const materials = new Map()
  for (const spec of data.meshes) {
    const { part, tex, mutable, geometry } = spec
    if (!nodes[part]) {
      nodes[part] = new T.Group()
      nodes[part].name = part
      scene.add(nodes[part])
    }
    const key = tex + (mutable ? '-moving' : '')
    if (!materials.has(key)) materials.set(key, finish(spec, data, u))
    const mesh = new T.Mesh(geometry, materials.get(key))
    mesh.castShadow = !mutable && tex !== 'print'
    mesh.receiveShadow = true
    mesh.name = part + ' ' + tex
    if (mutable && part !== 'shutter' && tex !== 'print') mesh.layers.enable(2)
    nodes[part].add(mesh)
  }
  const cart = new T.Group()
  scene.add(cart)
  cart.add(nodes.axle, nodes.shell, nodes.wheel)
  const wheels = []
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const wheel = wheels.length ? nodes.wheel.clone() : nodes.wheel
      cart.add(wheel)
      wheel.position.set(x * 0.303, 0.155, z * 0.169)
      wheels.push({ wheel, x })
    }
  nodes.shutter.position.set(gates[0].x, 0, gates[0].z)
  const ghost = new T.Group(),
    copy = cart.clone(),
    crate = nodes.cargo.clone()
  const phantom = new T.MeshBasicMaterial({
    color: 0x57e9ff,
    transparent: true,
    opacity: 0.215,
    depthWrite: false,
  })
  ghost.add(copy, crate)
  copy.children.find((g) => g.name === 'shell').position.y = 0.39
  crate.position.y = 0.794
  ghost.traverse((item) => {
    if (!item.isMesh) return
    item.material = phantom
    item.layers.set(0)
    item.receiveShadow = false
    item.castShadow = false
  })
  ghost.visible = false
  scene.add(ghost)
  return { ...nodes, cart, wheels, ghost, crate }
}

function animate(parts, u, g, p, time, comfort, eyeDistance) {
  const { cart, wheels, shell, shutter, cargo } = parts
  for (let i = 0; i < 3; i++) {
    const box = parts['parcel' + i]
    const x = (((comfort ? 0 : time) * 1.56 + i * 3.873 + 6.254) % 11.62) - 8.39
    box.position.set(x, -0.848, -4.614 + (0.429 - i * 0.35))
    box.rotation.y = i === 2 ? -0.06 : 0.033
  }
  cart.position.set(p.x, p.y, p.z)
  cart.rotation.y = p.body
  const spring = comfort
    ? 0
    : (Math.sin(p.wheel * 1.5) * 0.0037 * p.speed) / 4.9 + Math.cos(time * 3.35) * 0.001
  const bob = spring - p.land * (comfort ? 0.013 : 0.042) + 0.012 * p.bump
  shell.position.y = 0.39 + bob
  shell.rotation.x = p.pitch * (comfort ? 0.125 : 0.45)
  shell.rotation.z = -p.roll * (comfort ? 0.18 : 0.75)
  for (const { wheel, x } of wheels) wheel.rotation.set(p.wheel, x > 0 ? 0 : Math.PI, 0, 'XYZ')
  shutter.position.y = gateAmount(p) * 2.53
  const t = g.cargo
  const start = g.phase === 'sending' || g.phase === 'done' ? target : origin
  const end = start === target
  const drift = end ? Math.min(1, Math.max(0, g.elapsed - 0.68) / 0.55) ** 2 * 0.677 : 0
  const from = v3(start.x + (end ? 0.124 + drift : -0.112), 0.762, start.z)
  const to = v3(0, 0.404, 0).applyQuaternion(shell.quaternion).add(shell.position)
  to.applyQuaternion(cart.quaternion).add(cart.position)
  cargo.position.copy(from).lerp(to, t)
  cargo.position.y += t * (1 - t) * (comfort ? 0.742 : 1.726)
  cargo.rotation.set(
    0,
    (end ? -h : h) +
      Math.atan2(Math.sin(p.body + (end ? h : -h)), Math.cos(p.body + (end ? h : -h))) * t,
    0,
  )
  if (t >= 1) cargo.quaternion.copy(cart.quaternion).multiply(shell.quaternion)
  cart.visible = eyeDistance > 0.68
  cargo.visible = (cart.visible || t < 0.69) && g.phase !== 'done'
  u.cart.value.copy(cart.position)
  u.luggage.value.copy(cargo.position)
  u.fwdDir.value.set(0, 0, -1).applyQuaternion(cart.quaternion)
  u.muzzle.value.copy(cart.position).addScaledVector(u.fwdDir.value, 0.39)
  u.muzzle.value.y += 0.386
  u.brake.value = 1 - Math.min(1, p.speed / 1.8)
  // A depth map per carrier. The far hall uses a cached sun map.
  return v3(p.x, p.y + 0.42, p.z)
}
export async function makeStage(canvas, onProgress) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.toneMapping = T.AgXToneMapping
  renderer.toneMappingExposure = 1.8
  renderer.info.autoReset = false
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(53, 1, 0.15, 74)
  const aim = v3()
  const data = await depot(onProgress)
  const { lamp, dir } = buildLights(scene, data)
  scene.environment = data.hdr
  scene.background = new T.Color(1.522, 1.77, 2.23)
  const shadow = shadowPass()
  const floating = renderer.extensions.has('EXT_color_buffer_float')
  const mirror = perspectiveReflection(floating)
  const air = floating ? atmosphere(renderer, dir) : null
  const u = {
    returning: uniform(0),
    reflection: uniform(null),
    reflector: uniform(mirror.vp),
    mirrorLevel: uniform(1),
    measured: uniform(1),
    grain: uniform(data.maps.cement),
    patina: uniform(data.maps.patina),
    keyDir: uniform(dir),
    cart: uniform(v3()),
    luggage: uniform(v3()),
    muzzle: uniform(v3()),
    fwdDir: uniform(v3()),
    brake: uniform(0),
    localShadow: uniform(shadow.depthTexture),
    sunProject: uniform(shadow.projection),
  }
  const parts = install(scene, data, u)
  let width = 0,
    height = 0
  function resize(w, h) {
    if (width === w && height === h) return
    width = w
    height = h
    renderer.setSize(w, h, false)
    mirror.resize(w, h)
    if (air) air.resize(w, h)
  }
  function draw(g, p, view, settings = {}, seconds = g.tick / 120) {
    const { eye, anchor, near, vFov, aspect } = view
    renderer.info.reset()
    camera.position.set(...eye)
    aim.set(...anchor)
    camera.fov = (vFov * 180) / Math.PI
    camera.aspect = aspect
    camera.near = near
    camera.updateProjectionMatrix()
    camera.lookAt(aim)
    camera.updateMatrixWorld()
    const point = animate(parts, u, g, p, seconds, settings.comfort, view.distance)
    const other = settings.ghost
    parts.ghost.visible = !!other && Math.hypot(other.x - p.x, other.z - p.z) > 0.528
    if (parts.ghost.visible) {
      parts.ghost.position.set(other.x, other.y, other.z)
      parts.ghost.rotation.y = other.body
      parts.crate.visible = !!other.carry
    }
    u.measured.value = settings.base ? 0 : 1
    shadow.render(renderer, scene, dir, point)
    if (!settings.base && !settings.lite) mirror.draw(renderer, scene, camera, aim, u)
    else u.mirrorLevel.value = 0
    if (air && !settings.lite) air.draw(scene, camera, lamp, !settings.base)
    else renderer.render(scene, camera)
  }
  function project(x, y, z) {
    const p = v3(x, y, z).applyMatrix4(camera.matrixWorldInverse)
    const front = p.z < 0
    p.applyMatrix4(camera.projectionMatrix)
    return [p.x * (front ? 1 : -1), p.y * (front ? 1 : -1), front]
  }
  return { resize, draw, project, renderer, camera, parts, lamp }
}
