import * as T from 'three'
import { interior } from '../../web/line/interior.js'
import glsl from '../../web/line/room.glsl'
window.probe = async (requests) => {
  const n = requests.length,
    canvas = document.querySelector('canvas')
  const renderer = new T.WebGLRenderer({ canvas })
  if (!renderer.extensions.has('EXT_color_buffer_float')) throw Error('No float target')
  const studio = { value: null }
  const room = interior(new T.Scene(), { studio })
  await room.load()
  const src = new T.DataTexture(new Float32Array(requests.flat()), n, 1, T.RGBAFormat, T.FloatType)
  src.needsUpdate = true
  const output = new T.WebGLRenderTarget(n, 1, { type: T.FloatType, depthBuffer: false })
  const material = new T.ShaderMaterial({
    uniforms: { studio, request: { value: src } },
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:
      glsl +
      `
      uniform sampler2D request;
      void main(){
        vec4 q=texelFetch(request,ivec2(gl_FragCoord.xy),0);
        gl_FragColor=vec4(filteredRoom(q.xyz,q.w*10.),1.);
      }`,
  })
  const m = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  m.frustumCulled = false
  renderer.setRenderTarget(output)
  renderer.render(m, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1))
  const dst = new Float32Array(n * 4)
  renderer.readRenderTargetPixels(output, 0, 0, n, 1, dst)
  const gl = renderer.getContext()
  if (gl.getError() !== gl.NO_ERROR) throw Error('Probe readback error')
  const pixels = Array.from({ length: n }, (_, i) => [...dst.subarray(4 * i, 4 * i + 3)])
  for (const item of [m.geometry, material, src, output, room, renderer]) item.dispose()
  return pixels
}
