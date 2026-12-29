import * as T from 'three'
import { paint } from './material.js'
import { river } from './river.js'
import { interior } from './interior.js'
import film from './film.glsl'

const fullscreen = `varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`
const mean = `uniform sampler2D inputFrame; uniform float ratio;
varying vec2 st;
void main(){gl_FragColor=vec4(texture2D(inputFrame,st).rgb,ratio);}`

function halton(i, base) {
  let s = 0,
    w = 1
  while (i > 0) {
    w /= base
    s += (i % base) * w
    i = Math.floor(i / base)
  }
  return s
}
const V = (...p) => new T.Vector3(...p)
export function optics(
  canvas,
  { fine = true, map = fine ? 2048 : 1024, samples = fine ? 4 : 0, keep = false, room = false } = {},
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: false,
    preserveDrawingBuffer: keep,
    powerPreference: 'high-performance',
  })
  const gl = renderer.getContext()
  const floating = renderer.extensions.has('EXT_color_buffer_float')
  const gain = floating ? 1 : 0.255
  const format = floating ? T.HalfFloatType : T.UnsignedByteType
  const msaa = Math.min(samples, gl.getParameter(gl.MAX_SAMPLES))
  const shop = paint(fine, msaa >= 4, room),
    { common } = shop
  common.inverseGain.value = gain
  const scene = new T.Scene()
  const studio = room ? interior(scene, common) : null
  const camera = new T.PerspectiveCamera(24, 1, 2, 3800)
  const light = new T.OrthographicCamera(-1, 1, 1, -1, 2, 2402)
  const projection = common.lightMatrix.value

  const shadow = new T.WebGLRenderTarget(map, map)
  const depth = new T.DepthTexture(map, map, T.UnsignedIntType)
  depth.compareFunction = T.LessEqualCompare
  depth.magFilter = depth.minFilter = T.LinearFilter
  shadow.depthTexture = depth
  common.shade.value = depth
  const lighting = {
    type: format,
    minFilter: T.LinearMipmapLinearFilter,
    magFilter: T.LinearFilter,
    generateMipmaps: true,
  }
  const view = new T.WebGLRenderTarget(1, 1, {
    ...lighting,
    samples: msaa,
  })
  const average = new T.WebGLRenderTarget(1, 1, { ...lighting, depthBuffer: false })
  const display = new T.Vector2()
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), null)
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  quad.frustumCulled = false
  const sum = new T.ShaderMaterial({
    vertexShader: fullscreen,
    fragmentShader: mean,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: { inputFrame: { value: view.texture }, ratio: { value: 1 } },
  })
  const print = new T.ShaderMaterial({
    vertexShader: fullscreen,
    fragmentShader: film,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      display: { value: display },
      light: { value: view.texture },
      inverse: { value: 1 / gain },
      exposure: { value: 1.024 },
      strength: { value: 0.43 },
      bloom: { value: 0.062 },
    },
  })
  let r = 1,
    focus = 1
  const target = V()
  function resize(w, h) {
    if (w === display.x && h === display.y) return
    display.set(w, h)
    renderer.setSize(w, h, false)
    view.setSize(w, h)
    average.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  function frame({ at, az = -0.52, el = 0.32, width, fov = 22, depth }) {
    camera.fov = fov
    target.fromArray(at)
    r = width / (camera.aspect * 2 * Math.tan((Math.PI / 360) * fov))
    focus = depth ?? r
    camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
    camera.position.multiplyScalar(r).add(target)
    camera.near = Math.max(1.68, r * 0.12 - 36)
    camera.far = r + 1950
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function illuminate(center, width) {
    target.fromArray(center)
    light.left = light.bottom = -width * 0.5
    light.right = light.top = width * 0.5
    light.position.copy(common.sun.value).multiplyScalar(1200).add(target)
    light.lookAt(target)
    light.updateProjectionMatrix()
    light.updateMatrixWorld()
    projection.multiplyMatrices(light.projectionMatrix, light.matrixWorldInverse)
    common.pixel.value.set(1 / map, width / map, width / (map * (light.far - light.near)))
    const excluded = []
    scene.traverseVisible((m) => {
      if (!m.isMesh && !m.isPoints && !m.isSprite) return
      if (!m.userData.depth) {
        excluded.push(m)
        m.visible = false
      } else m.material = m.userData.depth
    })
    renderer.setRenderTarget(shadow)
    renderer.render(scene, light)
    for (const m of excluded) m.visible = true
    scene.traverseVisible((m) => {
      if (m.userData.coat) m.material = m.userData.coat
    })
  }
  function show(texture) {
    renderer.setRenderTarget(null)
    print.uniforms.light.value = texture
    quad.material = print
    renderer.render(quad, flat)
  }
  let reflection = null
  function enableRiver() {
    reflection ??= river(renderer, scene, camera, common, format)
  }
  function renderReflection() {
    reflection?.render(view)
  }
  function draw() {
    renderReflection()
    renderer.setRenderTarget(view)
    renderer.render(scene, camera)
    show(view.texture)
  }
  // A finite aperture in model units. Shift the lens and projection together
  // so the focus plane has zero parallax. Use only on stationary frames.
  function sample(i, aperture = 0, last = true) {
    const old = camera.position.clone()
    const angle = halton(i + 1, 5) * Math.PI * 2
    const radius = Math.sqrt(halton(i + 1, 7)) * aperture
    const dx = Math.cos(angle) * radius
    const dy = Math.sin(angle) * radius
    camera.translateX(dx)
    camera.translateY(dy)
    const mat = camera.projectionMatrix
    const x = mat.elements[8],
      y = mat.elements[9]
    mat.elements[8] -= (dx * mat.elements[0]) / focus + (2 * (halton(i + 1, 2) - 0.5)) / display.x
    mat.elements[9] -= (dy * mat.elements[5]) / focus + (2 * (halton(i + 1, 3) - 0.5)) / display.y
    camera.projectionMatrixInverse.copy(mat).invert()
    camera.updateMatrixWorld()
    reflection?.render(view)
    renderer.setRenderTarget(view)
    renderer.render(scene, camera)
    mat.elements[8] = x
    mat.elements[9] = y
    camera.projectionMatrixInverse.copy(mat).invert()
    camera.position.copy(old)
    camera.updateMatrixWorld()
    renderer.setRenderTarget(average)
    renderer.autoClear = i === 0
    sum.uniforms.ratio.value = 1 / (i + 1)
    quad.material = sum
    renderer.render(quad, flat)
    renderer.autoClear = true
    if (last) show(average.texture)
  }
  function dispose() {
    studio?.dispose()
    reflection?.dispose()
    for (const f of [shadow, view, average, quad.geometry, sum, print, shop, renderer]) f.dispose()
  }
  return {
    studio,
    enableRiver,
    renderReflection,
    get reflection() {
      return reflection?.info
    },
    resize,
    frame,
    scene,
    camera,
    shop,
    renderer,
    print: print.uniforms,
    illuminate,
    draw,
    sample,
    dispose,
  }
}
