/** Render the exported files as-is with Three.js. All URLs are supplied by the local test. */
import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

const renderer = new T.WebGLRenderer({
  canvas: document.querySelector('canvas'),
  alpha: true,
  antialias: false,
  preserveDrawingBuffer: true,
})
renderer.setSize(innerWidth, innerHeight)
renderer.setClearColor(0x000000, 0)
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.012
const scene = new T.Scene()
const camera = new T.PerspectiveCamera(23, innerWidth / innerHeight, 0.002, 5)
function room() {
  // Original studio lights and a cool wall, for a shared reflection.
  const w = 640,
    h = 320
  const raw = new Float32Array(w * h * 4)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const angle = (x / w - 0.5) * Math.PI * 2,
        pitch = (0.5 - y / h) * Math.PI
      const u = Math.sin(pitch),
        dx = Math.cos(pitch) * Math.cos(angle),
        dz = Math.cos(pitch) * Math.sin(angle)
      const lum = (u > 0 ? 0.32 : 0.1) + 0.24 * Math.abs(u) + 0.12 * Math.abs(dz)
      const window =
        dx < -0.3 && Math.abs(dz - 0.24) < 0.5 && Math.abs(dz - 0.24) > 0.02 && Math.abs(u - 0.45) < 0.43
      const transom = dz < -0.63 && Math.abs(u - 0.25) < 0.14
      const panel = dx > 0.5 && Math.abs(dz - 0.03) < 0.29 && Math.abs(u - 0.18) < 0.49
      const strip = dz > 0 && Math.abs(u - 0.333) < 0.031
      const gold = window ? 3.56 : panel ? 1.22 : strip ? 0.83 : 0
      const cool = transom ? 0.83 : 0
      const at = (x + (h - y - 1) * w) * 4
      raw.set(
        [
          lum + gold + cool,
          lum * 0.89 + gold * 0.939 + cool * 1.37,
          lum * 0.79 + gold * 0.756 + cool * 2.59,
          1,
        ],
        at,
      )
    }
  const sky = new T.DataTexture(raw, w, h, T.RGBAFormat, T.FloatType)
  sky.mapping = T.EquirectangularReflectionMapping
  sky.needsUpdate = true
  const pmrem = new T.PMREMGenerator(renderer)
  scene.environment = pmrem.fromEquirectangular(sky).texture
  pmrem.dispose()
  sky.dispose()
}
room()
const key = new T.DirectionalLight(0xfff2d9, 2.48)
key.position.set(-1, 1.56, 0.42)
scene.add(key)
const modes = new Map()
const loader = new GLTFLoader()
async function add(name) {
  const result = await loader.loadAsync(name + '.glb')
  const root = result.scene
  const mixer = new T.AnimationMixer(root)
  const clip = result.animations[0],
    action = mixer.clipAction(clip)
  action.setLoop(T.LoopOnce, 1)
  action.clampWhenFinished = true
  action.play()
  const objects = []
  scene.add(root)
  root.visible = false
  root.traverse((node) => {
    if (node.isMesh) {
      // Submit the full geometry of each variant, even in the close shot.
      node.frustumCulled = false
      const std = node.material
      const tex = std.roughnessMap ?? std.aoMap
      const diagnostic = new T.ShaderMaterial({
        uniforms: {
          dataMap: { value: tex },
          ambient: { value: std.aoMap },
          levels: { value: new T.Vector2(std.roughness, std.metalness) },
        },
        vertexShader: `
     ${std.aoMap.channel === 1 ? 'attribute vec2 uv1;' : ''}
     varying vec2 u,v;
     void main(){
      u=uv;v=${std.aoMap.channel === 1 ? 'uv1' : 'uv'};
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
        fragmentShader: `
    uniform sampler2D dataMap,ambient;
    uniform vec2 levels;
    varying vec2 u,v;
    void main(){
     vec2 rm=levels;
     ${std.roughnessMap ? 'rm*=texture2D(dataMap,u).gb;' : ''}
     gl_FragColor=vec4(texture2D(ambient,v).r,rm,1.);
    }`,
      })
      objects.push({ mesh: node, std, diagnostic })
    }
  })
  const maps = [
    ...new Set(
      objects.flatMap(({ std }) => [std.aoMap, std.roughnessMap, std.metalnessMap]).filter(Boolean),
    ),
  ]
  function seek(t) {
    action.paused = false
    mixer.setTime(t)
    root.updateMatrixWorld(true)
  }
  function prepare(view, mip) {
    for (const t of maps) {
      const min = mip ? T.LinearMipmapLinearFilter : T.LinearFilter
      if (t.minFilter !== min) {
        t.generateMipmaps = !!mip
        t.minFilter = min
        t.needsUpdate = true
      }
    }
    for (const { mesh, std, diagnostic } of objects) mesh.material = view === 'metal' ? diagnostic : std
  }
  const model = {
    root,
    seek,
    prepare,
    originalFilter: maps.map((t) => t.minFilter),
    channels: maps.map((t) => t.channel),
  }
  modes.set(name, model)
  return { tags: objects.length, channels: model.channels, filters: model.originalFilter }
}
function draw(
  name,
  {
    fit = false,
    view = 'lit',
    mip = false,
    az = -0.55,
    el = 0.21,
    t = 0.421,
    width = 0.145,
    focus = [0, 0.021, 0],
  } = {},
) {
  const choice = modes.get(name)
  for (const entry of modes.values()) entry.root.visible = entry === choice
  choice.seek(t)
  choice.prepare(view, mip)
  const distance = width / (2 * camera.aspect * Math.tan((camera.fov * Math.PI) / 360))
  camera.near = fit ? Math.max(0.002, distance - 0.076) : 0.002
  camera.far = fit ? distance + 0.076 : 5
  camera.updateProjectionMatrix()
  const target = new T.Vector3(...focus)
  camera.position
    .set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az))
    .multiplyScalar(distance)
    .add(target)
  camera.lookAt(target)
  renderer.render(scene, camera)
  const data = new Uint8Array(innerWidth * innerHeight * 4)
  const gl = renderer.getContext()
  gl.readPixels(0, 0, innerWidth, innerHeight, gl.RGBA, gl.UNSIGNED_BYTE, data)
  return { data, calls: renderer.info.render.calls, triangles: renderer.info.render.triangles }
}
function difference(a, b) {
  let hits = 0,
    edge = 0,
    changed = 0,
    large = 0
  const total = [0, 0, 0],
    peak = [0, 0, 0],
    n = [0, 0, 0]
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 3] !== b[i + 3]) edge++
    if (a[i + 3] < 255 || b[i + 3] < 255) continue
    hits++
    let d = 0
    for (let j = 0; j < 3; j++) {
      const delta = Math.abs(a[i + j] - b[i + j])
      peak[j] = Math.max(peak[j], delta)
      total[j] += delta
      if (delta > 1) n[j]++
      d = Math.max(d, delta)
    }
    if (d > 0) changed++
    if (d > 1) large++
  }
  return { hits, edge, changed, large, total, peak, n }
}
window.capture = (names, shots, fit = false, sort = true) => {
  const rows = []
  renderer.sortObjects = sort
  for (const [label, settings] of Object.entries(shots))
    for (const view of ['metal', 'lit']) {
      const { data: base, calls: control, triangles } = draw(names[0], { ...settings, view, fit })
      for (const name of names.slice(1))
        for (const mip of [false, true]) {
          const { data, calls, triangles: count } = draw(name, { ...settings, view, mip, fit })
          if (triangles !== count) throw Error('different geometry')
          rows.push({
            label,
            view,
            name,
            fit,
            sort,
            mip,
            control,
            calls,
            triangles,
            ...difference(base, data),
          })
        }
    }
  return rows
}
window.read = async ({ source, names, times }) => {
  const info = modes.has(source) ? null : await add(source)
  const { root, seek } = modes.get(source)
  const nodes = names.map((k) => root.getObjectByName(k))
  const poses = new Float32Array(nodes.length * times.length * 16)
  let at = 0
  for (const t of times) {
    seek(t)
    for (const n of nodes) {
      poses.set(n.matrixWorld.elements, at)
      at += 16
    }
  }
  let raw = ''
  const u = new Uint8Array(poses.buffer)
  for (let i = 0; i < u.length; i += 8192) raw += String.fromCharCode(...u.subarray(i, i + 8192))
  return { encoded: btoa(raw), info }
}
window.preview = (name, shot) => {
  draw(name, shot)
  return renderer.domElement.toDataURL()
}
window.openModel = add
window.free = () => {
  for (const { root } of modes.values()) {
    scene.remove(root)
    root.traverse((o) => {
      if (!o.isMesh) return
      o.geometry.dispose()
      for (const value of Object.values(o.material)) if (value?.isTexture) value.dispose()
      o.material.dispose()
    })
  }
  modes.clear()
}
