import * as T from 'three'
import { interior } from './interior.js'
import { current } from './vapour.js'
import vapour from './vapour.glsl'
import { froth } from './froth.js'
import { stream } from './stream.js'
import { load, pigments } from './service.js'
import shared from './window.glsl'
import surface from './service.frag.glsl'
import shape from './service.vert.glsl'
import liquid from './liquid.glsl'
import print from './film.glsl'

const vec = (...a) => new T.Vector3(...a)
const U = (value) => ({ value })
export const views = {
  house: [[-21, 442, 493], [-42, 71, -4], 56, 9, [0, 84, 5]],
  service: [[-127, 368, 583], [-51, 119, -17], 51, 10, [0, 86, 3]],
  overhead: [[-111, 538, 321], [-45, 86, -24], 55, 9, [0, 89, 2]],
  detail: [[91, 318, 179], [0, 89, 0], 66, 13, [0, 84, 2]],
  counter: [[46, 466, 594], [-44, 52, -14], 52, 10, [0, 76, 14]],
  eye: [[-48, 301, 553], [-31, 74, -31], 50, 7.1, [0, 69, 20]],
  order: [[0, 428, 394], [18, 33, 0], 52, 8.7, [0, 84, 15]],
  close: [[91, 309, 164], [0, 77, 0], 76, 14, [0, 84, 4]],
  pot: [[-83, 192, 306], [-131, 83, -88], 49, 14, [-119, 70, -38]],
}
export async function porcelain(canvas, { small = false, keep = false, progress = () => {} } = {}) {
  const renderer = new T.WebGLRenderer({
    canvas,
    powerPreference: 'high-performance',
    alpha: false,
    preserveDrawingBuffer: keep,
  })
  const floating = renderer.extensions.has('EXT_color_buffer_float')
  renderer.toneMapping = T.AgXToneMapping
  renderer.setClearColor(0x1a1008, 1)
  let assets
  try {
    assets = await load(progress)
  } catch (e) {
    renderer.dispose()
    throw e
  }
  const { parts, layers, meta } = assets
  const stage = new T.Scene()
  const camera = new T.PerspectiveCamera(24, 1, 38, 1810)
  const viewport = new T.Vector2()
  const samples = small
    ? 0
    : Math.min(4, renderer.getContext().getParameter(renderer.getContext().MAX_SAMPLES))
  const rt = new T.WebGLRenderTarget(1, 1, {
    type: floating ? T.HalfFloatType : T.UnsignedByteType,
    samples,
    depthTexture: new T.DepthTexture(1, 1),
  })
  const glass = new T.WebGLRenderTarget(1, 1, {
    type: rt.texture.type,
    samples,
    depthTexture: new T.DepthTexture(1, 1),
  })
  const gain = floating ? 1 : 0.234375
  renderer.toneMappingExposure = 1 / gain
  const uniforms = {
    ...layers,
    potCenter: U(vec(...meta.origin).add(vec(0, 44, 0))),
    potUp: U(vec(0, 1, 0)),
    clock: U(0),
    well: U(40.99),
    hit: U(new T.Vector2()),
    wave: U(0),
    drift: U(new T.Vector2()),
    stir: U(0),
    garnish: U(1),
    surfaceHeight: U(meta.liquid),
    exposure: U(gain),
    mobile: U(+small),
    plainMode: U(0),
    compareAt: U(0),
  }
  const backdrop = interior(stage, uniforms)
  const meshes = {}
  const solid = (kettle) =>
    new T.ShaderMaterial({
      uniforms,
      vertexShader: shape,
      fragmentShader: shared + pigments(meta.materials) + surface,
      defines: kettle ? { KETTLE: 1 } : {},
      side: T.DoubleSide,
      toneMapped: false,
    })
  const stationary = solid(false),
    moving = solid(true)
  for (const [key, geo] of Object.entries(parts)) {
    const mesh = (meshes[key] = new T.Mesh(geo, key === 'pot' ? moving : stationary))
    mesh.name = key
    stage.add(mesh)
  }
  const waterPlane = new T.CircleGeometry(1, 120).rotateX(-Math.PI / 2)
  const tea = new T.Mesh(
    waterPlane,
    new T.ShaderMaterial({
      uniforms,
      toneMapped: false,
      vertexShader:
        'varying vec3 world; void main(){vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: shared + liquid,
    }),
  )
  tea.position.y = meta.liquid
  stage.add(tea)
  const fizz = froth(stage, uniforms, shared, small)
  const pouring = new T.Scene()
  const pour = stream(pouring, meshes, tea, meta, uniforms, shared, small)
  const plate = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { behind: U(rt.texture), d: U(rt.depthTexture) },
      depthFunc: T.AlwaysDepth,
      toneMapped: false,
      vertexShader: 'varying vec2 uvMap; void main(){uvMap=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:
        'uniform sampler2D behind,d;varying vec2 uvMap;void main(){gl_FragColor=texture2D(behind,uvMap);gl_FragDepth=texture2D(d,uvMap).r;}',
    }),
  )
  plate.frustumCulled = false
  plate.renderOrder = -2
  pouring.add(plate)
  uniforms.under = U(rt.texture)
  uniforms.pixels = U(viewport)
  const final = new T.Scene()
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const noise = current()
  const film = {
    clock: uniforms.clock,
    surfaceHeight: uniforms.surfaceHeight,
    mist: U(1),
    gain: U(gain),
    vapour: U(noise),
    studio: layers.studio,
    origin: U(camera.position),
    worldRay: U(new T.Matrix4()),
    frame: U(rt.texture),
    focusMap: U(rt.depthTexture),
    nearPlane: U(camera.near),
    farPlane: U(camera.far),
    focus: U(550),
    softness: U(0),
    texel: U(new T.Vector2(1, 1)),
  }
  const display = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: film,
      defines: { TAPS: small ? 8 : 18, MARCH: small ? 10 : 22 },
      depthWrite: false,
      depthTest: false,
      vertexShader:
        'varying vec2 film; varying vec3 raycast; uniform mat4 worldRay; void main(){film=uv;gl_Position=vec4(position.xy,0.,1.);raycast=(worldRay*vec4(position.xy,0.,1.)).xyz;}',
      fragmentShader: print.replace('#vapour', vapour),
    }),
  )
  final.add(display)
  function resize(w, h, density = 1) {
    const width = Math.max(2, Math.round(w * density)),
      height = Math.max(2, Math.round(h * density))
    renderer.setSize(width, height, false)
    rt.setSize(width, height)
    glass.setSize(width, height)
    viewport.set(width, height)
    film.texel.value.set(1 / width, 1 / height)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  function draw({
    view = 'counter',
    choice = 'yuja',
    clock = 0,
    flow = 5,
    plain = false,
    blur = 1,
    ev = 1,
    offset = 0,
    scale = 1,
    rise = 0,
    shot = null,
    mist = 1,
    compare = 0,
  } = {}) {
    const [eye, target, length, stop, focus] = shot || views[view] || views.counter
    camera.position.set(...eye)
    camera.lookAt(...target)
    camera.fov = (360 / Math.PI) * Math.atan(18 / (length * scale * camera.aspect))
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = offset
    camera.projectionMatrix.elements[9] = -rise
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    camera.updateMatrixWorld()
    film.worldRay.value.extractRotation(camera.matrixWorld).multiply(camera.projectionMatrixInverse)
    film.mist.value = plain ? 0 : mist
    const distance = vec(...focus)
      .sub(camera.position)
      .dot(camera.getWorldDirection(vec()))
    film.focus.value = distance
    film.softness.value = (((blur * length * length) / (stop * (distance - length))) * viewport.x) / 72
    uniforms.compareAt.value = compare * viewport.x
    uniforms.clock.value = clock
    uniforms.exposure.value = ev * gain
    uniforms.plainMode.value = +plain
    uniforms.garnish.value = choice === 'yuja' ? 1 : choice === 'bloom' ? 2 : choice === 'mint' ? 3 : 0
    for (const name of ['yuja', 'mint', 'bloom']) meshes[name].visible = choice === name
    meshes.pearl.visible = choice === 'yuja'
    const moment = pour.animate(flow)
    fizz.tick(moment)
    renderer.setRenderTarget(rt)
    renderer.render(stage, camera)
    const shown = moment.span ? glass : rt
    if (moment.span) {
      renderer.setRenderTarget(glass)
      renderer.render(pouring, camera)
    }
    film.frame.value = shown.texture
    film.focusMap.value = shown.depthTexture
    renderer.setRenderTarget(null)
    renderer.render(final, flat)
    return moment
  }
  function dispose() {
    for (const t of Object.values(layers)) t.value.dispose()
    for (const g of Object.values(parts)) g.dispose()
    backdrop()
    pour.dispose()
    fizz.dispose()
    stationary.dispose()
    moving.dispose()
    rt.dispose()
    glass.dispose()
    noise.dispose()
    plate.geometry.dispose()
    plate.material.dispose()
    tea.geometry.dispose()
    tea.material.dispose()
    display.geometry.dispose()
    display.material.dispose()
    renderer.dispose()
  }
  return { resize, draw, dispose, camera, uniforms, renderer, meshes, meta }
}
