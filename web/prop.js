/** Inspect the original animated asset with a separate, intentionally simple studio light rig. */
import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
const url = (path) => new URL(path, import.meta.url).href

function contact() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  for (const [p, a] of [
    [0, 0.96],
    [0.48, 0.8],
    [0.61, 0.55],
    [0.8, 0.15],
    [1, 0],
  ])
    gradient.addColorStop(p, 'rgba(0,0,0,' + a + ')')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 256)
  const material = new T.MeshBasicMaterial({
    map: new T.CanvasTexture(canvas),
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  })
  const patch = new T.Mesh(new T.PlaneGeometry(0.306, 0.306), material)
  patch.rotation.x = -Math.PI / 2
  patch.position.set(0, 0.00007, -0.068)
  return patch
}

export async function mountProp(canvas) {
  const files = ['color', 'normal', 'rough'].map((x) => url('wood_table_worn_live/' + x + '.jpg'))
  const textures = new T.TextureLoader()
  const [asset, env, map, normalMap, roughnessMap] = await Promise.all([
    new GLTFLoader().loadAsync(url('../media/motion/air-04.glb')),
    new HDRLoader().loadAsync(url('artist_workshop_live/studio.hdr')),
    ...files.map((f) => textures.loadAsync(f)),
  ])
  const guard = asset.scene.children.find((n) => n.name.startsWith('Wire'))
  const rotor = asset.scene.children.find((n) => n.name === 'Rotor')
  if (!guard || !rotor || asset.animations.length !== 1) throw Error('Missing fan parts')
  const mixer = new T.AnimationMixer(asset.scene)
  mixer.clipAction(asset.animations[0]).play()
  const renderer = new T.WebGLRenderer({ canvas, alpha: false, antialias: true })
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.toneMapping = T.AgXToneMapping
  renderer.toneMappingExposure = 1.42
  renderer.setPixelRatio(Math.min(1.65, Math.max(1.25, window.devicePixelRatio || 1)))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene()
  scene.background = new T.Color(0x242b28)
  scene.fog = new T.Fog(0x242b28, 1.16, 2.08)
  env.mapping = T.EquirectangularReflectionMapping
  scene.environment = env
  scene.environmentIntensity = 1.05
  scene.environmentRotation.y = 1.46
  asset.scene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = o.receiveShadow = true
      for (const mat of [].concat(o.material)) mat.fog = false
    }
  })
  scene.add(asset.scene)
  map.colorSpace = T.SRGBColorSpace
  for (const t of [map, normalMap, roughnessMap]) {
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.repeat.set(11.8, 11.8)
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  }
  const floor = new T.Mesh(
    new T.PlaneGeometry(9, 9),
    new T.MeshStandardMaterial({ map, normalMap, roughnessMap, roughness: 0.96, color: 0x9d7763 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor, contact())
  const key = new T.DirectionalLight(0xffdfb7, 5.26)
  key.castShadow = true
  key.shadow.mapSize.set(1536, 1536)
  Object.assign(key.shadow.camera, {
    left: -0.46,
    right: 0.46,
    top: 0.46,
    bottom: -0.46,
    near: 0.1,
    far: 2.5,
  })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.0004
  key.shadow.bias = -0.000025
  key.target.position.set(0, 0.213, 0)
  const rim = new T.DirectionalLight(0xadcbff, 4.35)
  rim.position.set(0.11, 0.25, -0.51)
  scene.add(key, key.target, rim)
  const camera = new T.PerspectiveCamera(28, 1, 0.007, 12)
  const ctl = new OrbitControls(camera, canvas)
  ctl.enablePan = false
  ctl.minDistance = 0.36
  ctl.maxDistance = 2.3
  ctl.minPolarAngle = 0.15
  ctl.maxPolarAngle = Math.PI * 0.49
  ctl.rotateSpeed = 0.7
  ctl.target.set(0, 0.212, -0.017)
  let playing = false,
    active = false,
    update = 0,
    last = null,
    disabled = false
  function render(time) {
    update = 0
    if (!active || disabled || document.hidden) return
    if (playing && last !== null) mixer.update((time - last) / 1000)
    last = playing ? time : null
    renderer.render(scene, camera)
    if (playing) queue()
  }
  function queue() {
    if (active && !update && !disabled && !document.hidden) update = requestAnimationFrame(render)
  }
  function size() {
    if (!active || disabled || !canvas.clientWidth || !canvas.clientHeight) return
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.max(0.243, 0.181 / camera.aspect)))
    camera.updateProjectionMatrix()
    queue()
  }
  function light(degrees) {
    let t = (degrees * Math.PI) / 180
    key.position.set(0.85 * Math.sin(t), 0.83, 0.85 * Math.cos(t))
    queue()
  }
  function reset() {
    camera.position.set(0.386, 0.374, 0.963)
    ctl.update()
    mixer.setTime(0)
    last = null
    guard.visible = true
    light(-53)
    size()
  }
  const observer = new ResizeObserver(size)
  observer.observe(canvas)
  ctl.addEventListener('change', queue)
  function visible() {
    last = null
    if (document.hidden) {
      cancelAnimationFrame(update)
      update = 0
    } else queue()
  }
  document.addEventListener('visibilitychange', visible)
  reset()
  return {
    reset,
    light,
    setGuard(value) {
      guard.visible = value
      queue()
    },
    play(value) {
      playing = value
      last = null
      queue()
    },
    setActive(value) {
      active = value
      last = null
      if (active) size()
      else {
        cancelAnimationFrame(update)
        update = 0
      }
    },
    turn(degrees) {
      const v = camera.position.clone().sub(ctl.target)
      camera.position.copy(
        v.applyAxisAngle(new T.Vector3(0, 1, 0), (degrees * Math.PI) / 180).add(ctl.target),
      )
      ctl.update()
    },
    dispose() {
      disabled = true
      observer.disconnect()
      ctl.dispose()
      document.removeEventListener('visibilitychange', visible)
      cancelAnimationFrame(update)
      const resources = new Set([env])
      scene.traverse((o) => {
        if (o.isLight) o.dispose()
        if (!o.isMesh) return
        resources.add(o.geometry)
        for (const m of [].concat(o.material)) {
          resources.add(m)
          for (const t of Object.values(m)) if (t?.isTexture) resources.add(t)
        }
      })
      resources.forEach((x) => x.dispose())
      renderer.dispose()
    },
  }
}
