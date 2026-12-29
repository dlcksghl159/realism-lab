import {
  DepthTexture,
  LinearFilter,
  Mesh,
  MeshDepthMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Vector2,
  WebGLRenderTarget,
  AnimationMixer,
  DoubleSide,
  LoopOnce,
  MathUtils,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { daylight, sunlight, shaded } from './light.mjs'
import { perch } from './wood.mjs'
import noise from './noise.glsl'
import vertexShader from './mount.vert.glsl'
import mount from './mount.frag.glsl'
import aperture from './mount-lens.glsl'

const fragmentShader = shaded(mount).replace('/* noise */', noise)
const { degToRad, smoothstep } = MathUtils
const radians = degToRad
const reach = (frame) => smoothstep(frame, 821, 914) * (1 - smoothstep(frame, 1163, 1240))
const bird = (v) => new Vector3(...v)

export const timeline = 1344
export const sampleRate = 120
export const firstView = { frame: 0, yaw: -6, pitch: 4, zoom: 1, eye: false }
export const views = [
  firstView,
  { frame: 198, yaw: -27, pitch: 5, zoom: 2.45, eye: true },
  { frame: 914, yaw: -13, pitch: 2, zoom: 1.08, eye: false },
  { frame: 1084, yaw: -3, pitch: 5, zoom: 1.25, eye: false },
  { frame: 1161, yaw: -10, pitch: 0, zoom: 1.15, eye: false },
]
export const layers = ['color', 'clay', 'normals']

// The lighter is in the same units as the original game's branch (mm).
// Convert the GLB root as a whole so all translations still use meters.
export async function loadCharacter(buffer) {
  const asset = await new GLTFLoader().parseAsync(buffer, '')
  const { scene, animations, parser } = asset
  const clip = animations.find((x) => x.name === 'Return')
  if (!clip || Math.abs(clip.duration - timeline / sampleRate) > 0.00001) throw Error('Incorrect clip')
  const nodes = await Promise.all(parser.json.nodes.map((_, i) => parser.getDependency('node', i)))
  const indexed = new Map(nodes.map((node, i) => [parser.json.nodes[i].name, node]))
  const head = indexed.get('Head'),
    body = indexed.get('Alcedo')
  const wings = new Set([indexed.get('Left wing'), indexed.get('Right wing')])
  const pivot = new Vector3(0, 0.032, 0),
    eye = bird(parser.json.extras.eye)
  scene.scale.setScalar(1000)
  const mixer = new AnimationMixer(scene),
    action = mixer.clipAction(clip)
  action.setLoop(LoopOnce, 1)
  action.clampWhenFinished = true
  action.play()
  function sample(frame) {
    // Set the clip clock explicitly. Mixer.setTime alone cannot re-enable an
    // action clamped on the final key when the next operation is a reverse seek.
    action.paused = false
    action.enabled = true
    action.time = Math.min(clip.duration, frame / sampleRate)
    mixer.update(0)
    scene.updateMatrixWorld(true)
    return {
      target: pivot.clone().applyMatrix4(body.matrixWorld),
      focus: eye.clone().applyMatrix4(head.matrixWorld),
    }
  }
  const meshes = [],
    textures = new Set(),
    surfaces = new Map()
  let triangles = 0,
    vertices = 0
  scene.traverse((obj) => {
    if (!obj.isMesh) return
    const data = obj.geometry,
      material = obj.material,
      name = material.name
    if (!data.attributes.color || !data.attributes.normal || !name) throw Error('Missing surface')
    if (material.map) textures.add(material.map)
    if (!surfaces.has(material))
      surfaces.set(material, { tex: material.map, cut: material.alphaTest, kind: name.toUpperCase() })
    meshes.push({ obj, info: surfaces.get(material), wing: wings.has(obj) })
    triangles += data.index.count / 3
    vertices += data.attributes.position.count
    obj.frustumCulled = false
    obj.layers.enable(1)
  })
  if (meshes.filter((x) => x.wing).length !== 2 || triangles !== 171403 || vertices !== 204020)
    throw Error('Incorrect character')
  return {
    scene,
    sample,
    meshes,
    indexed,
    triangles,
    vertices,
    textures,
    materials: [...surfaces.keys()],
    tracks: clip.tracks.length,
  }
}
export function gallery(canvas, character) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0, 0)
  const light = daylight(),
    shadow = sunlight(light, 1536)
  const camera = new PerspectiveCamera(7, 1, 10, 3200),
    scene = new Scene()
  const branch = perch(light, 0.86)
  branch.material.defines.WILLOW_VIEW = 1
  scene.add(character.scene, branch)
  const locked = { value: false },
    layer = { value: 0 }
  const maps = new Map()
  for (const { obj, info, wing } of character.meshes) {
    const { tex, cut, kind } = info
    if (tex) tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
    const key = kind + (wing ? ' wing' : '')
    if (!maps.has(key)) {
      const defines = { [kind]: 1 }
      if (tex) defines.MAPPED = 1
      if (wing) defines.WING = 1
      maps.set(
        key,
        new ShaderMaterial({
          name: 'Study ' + key,
          vertexShader,
          fragmentShader,
          defines,
          vertexColors: true,
          side: DoubleSide,
          uniforms: { ...light, locked, layer, pigment: { value: tex }, cut: { value: cut } },
        }),
      )
    }
    obj.material = maps.get(key)
  }
  // A dedicated depth pass samples only feather alpha. It never binds the
  // depth attachment as an input, even when the same material spans meshes.
  const casters = [...character.meshes.map((x) => x.obj), branch].map((obj) => {
    const material = obj.material
    const cut = material.uniforms.cut?.value ?? 0
    const depth = new MeshDepthMaterial({
      side: DoubleSide,
      alphaTest: cut,
      map: cut > 0 ? material.uniforms.pigment.value : null,
    })
    return { obj, material, depth }
  })
  const plate = new WebGLRenderTarget(1, 1, {
    minFilter: LinearFilter,
    magFilter: LinearFilter,
    depthTexture: new DepthTexture(1, 1),
  })
  const lens = new ShaderMaterial({
    uniforms: {
      colors: { value: plate.texture },
      depth: { value: plate.depthTexture },
      planes: { value: new Vector2(camera.near, camera.far) },
      viewport: { value: new Vector2() },
      focus: { value: 1280 },
      spread: { value: 0 },
    },
    vertexShader: 'varying vec2 coord; void main(){coord = uv; gl_Position = vec4(position.xy,0.,1.);}',
    fragmentShader: aperture,
    depthWrite: false,
    depthTest: false,
  })
  const quad = new Mesh(new PlaneGeometry(2, 2), lens)
  quad.frustumCulled = false
  const output = new Scene()
  output.add(quad)
  const screen = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  let position,
    previous = -1,
    aspect = 1,
    shadowReady = false
  let allocated = false
  function resize(w, h, dpr) {
    if (!w || !h) return
    aspect = w / h
    const scale = Math.min(2, dpr, Math.sqrt(2400000 / (w * h)), 4096 / w, 4096 / h)
    const x = Math.max(1, Math.round(scale * w)),
      y = Math.max(1, Math.round(scale * h))
    // Keep the presentation buffer alive. On some WebKit systems a resize
    // leaves valid drawing-buffer pixels and a blank composited canvas.
    // Reallocate only the offscreen plate. Projection and blur use the CSS
    // aspect so the final pass can cover a differently shaped display.
    if (!allocated) {
      const a = Math.max(window.innerWidth, w),
        b = Math.max(window.innerHeight, h)
      const factor = Math.min(dpr, 2, Math.sqrt(2400000 / (a * b)), 4096 / a, 4096 / b)
      renderer.setSize(Math.ceil(a * factor), Math.ceil(b * factor), false)
      allocated = true
    }
    lens.uniforms.viewport.value.set(x, y)
    const factor = Math.min(1.68, Math.sqrt(3100000 / (x * y)), 4096 / x, 4096 / y)
    plate.setSize(Math.ceil(x * factor), Math.ceil(y * factor))
  }

  function draw(view) {
    const { frame, zoom, eye, pitch, yaw } = view
    const wide = reach(frame)
    const changed = frame !== previous
    if (changed) position = character.sample(frame)
    const { target, focus } = position
    const y = radians(yaw),
      p = radians(pitch)
    const aim = eye ? focus.clone() : target.clone()
    if (!eye) {
      const across = -10 * (1 - wide)
      aim.x += across * Math.cos(y)
      aim.z -= across * Math.sin(y)
      aim.y += 1 + wide * 3
    }
    const span = (153 + 134 * wide) / zoom
    // Keep the vertical span on desktop. In portrait, keep enough lateral room
    // for the tip of a wide wing at either side of the frame.
    const height = span / Math.min(1, aspect)
    const distance = 1290
    camera.position
      .set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p))
      .multiplyScalar(distance)
      .add(aim)
    camera.aspect = aspect
    camera.fov = (2 * Math.atan((height * 0.5) / distance) * 180) / Math.PI
    camera.lookAt(aim)
    camera.updateProjectionMatrix()
    locked.value = Boolean(view.locked)
    layer.value = Math.max(0, layers.indexOf(view.layer))
    // Camera-only changes leave the projected shadow in place.
    if (changed || !shadowReady) {
      for (const caster of casters) caster.obj.material = caster.depth
      try {
        shadow.render(renderer, scene, target, 231 + wide * 110)
      } finally {
        for (const caster of casters) caster.obj.material = caster.material
      }
      shadowReady = true
    }
    previous = frame
    const focal = focus.clone().lerp(target, wide * 0.61)
    const nearEye = distance - focal.sub(aim).dot(camera.position.clone().sub(aim).normalize())
    const mm = (20.25 * distance) / (height + 20.25)
    lens.uniforms.focus.value = nearEye
    lens.uniforms.spread.value =
      view.layer === 'normals'
        ? 0
        : Math.min(
            235,
            (((mm * mm) / (2 * 7.4 * Math.max(10, nearEye - mm))) * lens.uniforms.viewport.value.y) /
              20.25,
          )
    renderer.setRenderTarget(plate)
    renderer.render(scene, camera)
    const draws = renderer.info.render.calls
    renderer.setRenderTarget(null)
    renderer.render(output, screen)
    return { frame, x: target.x, y: target.y, z: target.z, draws }
  }
  function refresh() {
    shadowReady = false
    previous = -1
  }
  function dispose() {
    plate.dispose()
    quad.geometry.dispose()
    lens.dispose()
    shadow.dispose()
    for (const { depth } of casters) depth.dispose()
    scene.traverse((o) => {
      if (o.isMesh) {
        o.geometry.dispose()
        o.material.dispose()
      }
    })
    for (const t of character.textures) {
      t.dispose()
      t.image?.close?.()
    }
    for (const m of character.materials) m.dispose()
    renderer.dispose()
  }
  return { draw, resize, refresh, dispose }
}
