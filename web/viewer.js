import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'

export { mountProp } from './prop.js'

const url = (path) => new URL(path, import.meta.url).href

/** On-demand drawing. No loop when still, no external asset URLs, no tracking. */
export async function mount(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.toneMapping = T.AgXToneMapping
  renderer.toneMappingExposure = 1.24
  renderer.outputColorSpace = T.SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.setPixelRatio(Math.min(1.8, Math.max(1.35, window.devicePixelRatio || 1)))

  const scene = new T.Scene()
  scene.background = new T.Color(0x171814)
  const view = new T.PerspectiveCamera(28, 1, 0.002, 5)
  const orbit = new OrbitControls(view, canvas)
  orbit.enablePan = false
  orbit.enableZoom = false
  orbit.minPolarAngle = 0.2
  orbit.maxPolarAngle = Math.PI * 0.49
  orbit.rotateSpeed = 0.66
  orbit.target.set(-0.003, 0.038, 0.03)
  const textures = new T.TextureLoader()
  const [gltf, studio, occlusion, wood, grain, roughness] = await Promise.all([
    new GLTFLoader().loadAsync(url('Camera_01_live/model.gltf')),
    new HDRLoader().loadAsync(url('artist_workshop_live/studio.hdr')),
    textures.loadAsync(url('occlusion.png')),
    ...['color', 'normal', 'rough'].map((p) =>
      textures.loadAsync(url('wood_table_worn_live/' + p + '.jpg')),
    ),
  ]).catch((error) => {
    orbit.dispose()
    renderer.dispose()
    throw error
  })
  studio.mapping = T.EquirectangularReflectionMapping
  scene.environment = studio
  scene.environmentRotation.y = 2.75
  scene.environmentIntensity = 0.87
  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const original = new Map()
  const swapped = new Map()
  function misread(map) {
    if (!map) return null
    if (!swapped.has(map)) {
      const wrong = map.clone()
      wrong.colorSpace = T.SRGBColorSpace
      wrong.needsUpdate = true
      swapped.set(map, wrong)
    }
    return swapped.get(map)
  }
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return
    o.castShadow = true
    o.receiveShadow = true
    for (const m of [].concat(o.material)) {
      if (!m.map || original.has(m)) continue
      for (const map of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap]) {
        if (map) map.anisotropy = maxAnisotropy
      }
      original.set(m, {
        normal: m.normalMap,
        rough: m.roughnessMap,
        metal: m.metalnessMap,
        roughness: m.roughness,
        metalness: m.metalness,
      })
    }
  })
  scene.add(gltf.scene)
  wood.colorSpace = T.SRGBColorSpace
  for (const tex of [wood, grain, roughness]) {
    tex.anisotropy = maxAnisotropy
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.repeat.set(6.8, 6.8)
    tex.offset.set(0.13, 0.1)
  }
  const floor = new T.Mesh(
    new T.PlaneGeometry(4, 4),
    new T.MeshStandardMaterial({
      map: wood,
      roughness: 1,
      roughnessMap: roughness,
      normalMap: grain,
      normalScale: new T.Vector2(0.62, 0.62),
    }),
  )
  // A local, support-only visibility bake. Leave direct light for the shadow map.
  const useContact = { value: 1 }
  floor.material.onBeforeCompile = (shader) => {
    shader.uniforms.rlContact = { value: occlusion }
    shader.uniforms.rlStrength = useContact
    shader.vertexShader =
      'varying vec3 rlPosition;\n' +
      shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\nrlPosition=(modelMatrix*vec4(transformed,1.0)).xyz;',
      )
    shader.fragmentShader =
      'uniform sampler2D rlContact; uniform float rlStrength; varying vec3 rlPosition;\n' +
      shader.fragmentShader.replace(
        '#include <aomap_fragment>',
        [
          '#include <aomap_fragment>',
          'vec2 rlUv = vec2(rlPosition.x,-rlPosition.z+0.06)/0.42+0.5;',
          'float rlAo = mix(1., texture2D(rlContact,rlUv).r,rlStrength);',
          'reflectedLight.indirectDiffuse *= rlAo; reflectedLight.indirectSpecular *= rlAo;',
        ].join('\n'),
      )
  }
  floor.receiveShadow = true
  floor.rotation.set(-Math.PI / 2, 0, -0.2)
  floor.position.y = 0.00028
  scene.add(floor)
  scene.fog = new T.FogExp2(0x1b1712, 0.66)
  const key = new T.DirectionalLight(0xffddb0, 3.3)
  key.castShadow = true
  key.shadow.mapSize.set(1536, 1536)
  Object.assign(key.shadow.camera, {
    left: -0.21,
    right: 0.21,
    bottom: -0.21,
    top: 0.21,
    near: 0.03,
    far: 1.8,
  })
  key.shadow.camera.updateProjectionMatrix()
  key.shadow.normalBias = 0.00018
  key.shadow.bias = -0.00004
  const fill = new T.DirectionalLight(0x8cbfff, 1.12)
  fill.position.set(0.65, 0.5, -0.18)
  scene.add(key, key.target, fill)
  let raf,
    closed = false,
    zoom = 1
  const draw = () => {
    if (raf || closed) return
    raf = requestAnimationFrame(() => {
      raf = 0
      if (!closed) renderer.render(scene, view)
    })
  }
  const size = () => {
    const width = Math.max(1, canvas.clientWidth)
    const height = Math.max(1, canvas.clientHeight)
    renderer.setSize(width, height, false)
    view.aspect = width / height
    view.zoom = zoom * Math.min(1, view.aspect / 1.27)
    view.updateProjectionMatrix()
    draw()
  }
  const resize = new ResizeObserver(size)
  resize.observe(canvas)
  orbit.addEventListener('change', draw)
  const light = (degrees) => {
    const angle = T.MathUtils.degToRad(degrees)
    key.position.set(0.43 * Math.sin(angle), 0.35, 0.43 * Math.cos(angle))
    scene.environmentRotation.y = 2.75 + T.MathUtils.degToRad(degrees + 48)
    draw()
  }
  const update = ({ normal = true, metal = true, rough = true, linear = true, contact = true } = {}) => {
    useContact.value = contact ? 1 : 0
    for (const [mat, src] of original) {
      mat.normalMap = normal ? src.normal : null
      mat.metalnessMap = metal ? (linear ? src.metal : misread(src.metal)) : null
      mat.roughnessMap = rough ? (linear ? src.rough : misread(src.rough)) : null
      mat.metalness = metal ? src.metalness : 0
      mat.roughness = rough ? src.roughness : 0.5
      mat.needsUpdate = true
    }
    draw()
  }
  function turn(angle) {
    const offset = view.position.clone().sub(orbit.target)
    view.position.copy(offset.applyAxisAngle(new T.Vector3(0, 1, 0), angle).add(orbit.target))
    orbit.update()
  }
  function home() {
    zoom = 1
    view.position.set(0.116, 0.147, 0.297)
    orbit.update()
    light(-48)
    update()
    size()
  }
  home()
  function dispose() {
    closed = true
    cancelAnimationFrame(raf)
    resize.disconnect()
    orbit.dispose()
    const assets = new Set([studio, occlusion, ...swapped.values()])
    for (const m of original.values())
      for (const obj of [m.normal, m.metal, m.rough]) if (obj) assets.add(obj)
    scene.traverse((o) => {
      if (o.isLight) o.dispose()
      if (!o.isMesh) return
      assets.add(o.geometry)
      for (const mat of [].concat(o.material)) {
        assets.add(mat)
        for (const v of Object.values(mat)) if (v?.isTexture) assets.add(v)
      }
    })
    assets.forEach((a) => a.dispose())
    renderer.dispose()
  }
  return {
    light,
    turn,
    update,
    home,
    dispose,
    zoom(value) {
      zoom = value
      size()
    },
  }
}
