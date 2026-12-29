import {
  AdditiveBlending,
  Color,
  HalfFloatType,
  Mesh,
  NoBlending,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  WebGLRenderTarget,
  WebGLRenderer,
} from 'three'
import { daylight, feathers } from '../../web/reed/light.mjs'
import { shutter } from '../../skills/realism-lab/scripts/cadence.mjs'
import { camera, setup } from './raster.mjs'

// The subject outputs an encoded RGB art model. Decode that same curve for
// addition. Both paths include the accumulator and a final display transform.
export function box(width = 480, height = 360, yaw = -128, pitch = 13, zoom = 1) {
  const renderer = new WebGLRenderer({ antialias: false, preserveDrawingBuffer: true })
  renderer.setSize(width, height, false)
  const gl = renderer.getContext()
  if (!gl.getExtension('EXT_color_buffer_float')) throw Error('Requires renderable float buffers')
  const { stage, fly } = setup(feathers(daylight()))
  stage.background = new Color(0x637155)
  const cam = camera(yaw, pitch, width / height)
  cam.zoom = zoom
  cam.updateProjectionMatrix()
  const source = new WebGLRenderTarget(width, height)
  const sum = new WebGLRenderTarget(width, height, { type: HalfFloatType, depthBuffer: false })
  const plane = new PlaneGeometry(2, 2)
  const screen = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const pass = (input, add) => {
    const m = new ShaderMaterial({
      uniforms: { photo: { value: input.texture }, weight: { value: 1 } },
      transparent: add,
      blending: add ? AdditiveBlending : NoBlending,
      depthTest: false,
      depthWrite: false,
      vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader:
        'varying vec2 q;uniform sampler2D photo;uniform float weight;void main(){vec3 v=texture2D(photo,q).rgb;gl_FragColor=vec4(pow(v,vec3(' +
        (add ? '2.2' : '1./2.2') +
        '))*weight,1.);}',
    })
    const scene = new Scene()
    scene.add(new Mesh(plane, m))
    return { scene, m }
  }
  const add = pass(source, true),
    out = pass(sum, false)
  const pixel = new Uint8Array(4)
  const draw = (end, span = 0, count = 1) => {
    const samples = shutter(end, span, count)
    renderer.setRenderTarget(sum)
    renderer.setClearColor(0x000000, 0)
    renderer.clear()
    add.m.uniforms.weight.value = 1 / samples.length
    for (const t of samples) {
      fly(t * 16, 1, 0.1)
      renderer.setRenderTarget(source)
      renderer.render(stage, cam)
      renderer.setRenderTarget(sum)
      renderer.autoClear = false
      renderer.render(add.scene, screen)
      renderer.autoClear = true
    }
    renderer.setRenderTarget(null)
    renderer.render(out.scene, screen)
    gl.readPixels(Math.floor(width / 2), Math.floor(height / 2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
  }
  const info = gl.getExtension('WEBGL_debug_renderer_info')
  return { draw, renderer, adapter: info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL) }
}
window.box = box
window.benchmark = () => {
  const { draw, adapter } = box()
  const samples = []
  for (let j = -6; j < 32; j++) {
    const t = j / 30 + 0.003
    const pair = {}
    for (const k of j % 2 ? [1, 8] : [8, 1]) {
      const begin = performance.now()
      draw(t, k === 1 ? 0 : 1 / 120, k)
      pair[k] = Number((performance.now() - begin).toFixed(3))
    }
    if (j >= 0) samples.push([pair[1], pair[8]])
  }
  return { adapter, engine: navigator.userAgent, samples }
}
