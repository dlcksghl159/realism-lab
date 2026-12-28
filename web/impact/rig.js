import * as T from 'three'
import { ground, spindle, striker, post, pin, base } from './instrument.js'
import { engraving } from './chart.js'
import vertexShader from './steel.vert.glsl'
import frag from './steel.frag.glsl'
import studio from '../moon/metal.glsl'
import { aim } from './replay.js'

const prop = (value) => ({ value })
export { frame } from './frame.js'
export async function rig(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: false,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const gl = renderer.getContext()
  const debug = gl.getExtension('WEBGL_debug_renderer_info')
  const software =
    debug &&
    /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
  const size = software ? 768 : 2048
  const scene = new T.Scene()
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.04, 12)
  const sun = new T.OrthographicCamera(-1.95, 1.95, 1.95, -1.95, 0.03, 9)
  const dir = new T.Vector3(-0.45, 1, -0.55).normalize()
  const focus = new T.Vector3(0, 0, -0.46)
  sun.position.copy(focus).addScaledVector(dir, 4)
  sun.lookAt(focus)
  sun.updateMatrixWorld()
  const shadowClip = new T.Matrix4().multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse)
  const target = new T.WebGLRenderTarget(size, size, {
    depthTexture: new T.DepthTexture(size, size, T.UnsignedIntType),
  })
  const depth = new T.MeshDepthMaterial()
  const loader = new T.TextureLoader()
  const maps = {}
  try {
    await Promise.all(
      ['patina', 'hide', 'light'].map(async (n) => {
        const tex = await loader.loadAsync(
          new URL('../moon/workshop/' + n + '.webp', location.href).href,
        )
        tex.flipY = false
        if (n === 'light') {
          tex.generateMipmaps = false
          tex.minFilter = T.LinearFilter
        } else {
          tex.wrapS = tex.wrapT = T.RepeatWrapping
          tex.anisotropy = 4
        }
        maps[n] = prop(tex)
      }),
    )
  } catch (error) {
    renderer.dispose()
    throw error
  }
  const u = {
    ...maps,
    chart: prop(engraving(software ? 1536 : 3072)),
    keyLight: prop(dir),
    shadeMap: prop(target.depthTexture),
    shadowClip: prop(shadowClip),
    texel: prop(1 / size),
    bloom: prop(0),
    target: prop(new T.Vector3()),
    radius: prop(0.035),
    towards: prop(new T.Vector3(0, 1, 0)),
    detail: prop(1),
  }
  let shaderError = false
  renderer.debug.onShaderError = (ctx, program, v, f) => {
    shaderError = true
    console.error(ctx.getProgramInfoLog(program), ctx.getShaderInfoLog(v), ctx.getShaderInfoLog(f))
  }
  const shader = new T.ShaderMaterial({
    uniforms: u,
    defines: { ACTOR: 1 },
    vertexShader,
    fragmentShader: frag.replace('#include <studio_metal>', studio),
  })
  const add = (g) => {
    const item = new T.Mesh(g, shader)
    scene.add(item)
    return item
  }
  add(ground())
  add(spindle())
  const arm = add(striker())
  const small = add(post(0.035)),
    large = add(post(0.105))
  const pillar = add(pin()),
    mount = add(base())
  let old = ''
  function render(e, phase, fr, view) {
    const dp = Math.min(software ? 1 : 2, devicePixelRatio || 1)
    const width = Math.max(1, Math.round(fr.width * dp)),
      height = Math.max(1, Math.round(fr.height * dp))
    if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false)
    const right = (fr.width * 0.5) / fr.s,
      top = (fr.height * 0.5) / fr.s
    Object.assign(cam, { left: -right, right, bottom: -top, top })
    cam.updateProjectionMatrix()
    cam.position.set(fr.x, fr.y + fr.cos * 4, fr.z + fr.sin * 4)
    cam.up.set(0, fr.sin, -fr.cos)
    cam.lookAt(fr.x, fr.y, fr.z)
    u.towards.value.set(0, fr.cos, fr.sin)
    arm.rotation.y = -aim(phase)
    const [x, z] = e.goal
    const { y, radius } = e.row
    u.target.value.set(x, y, z)
    u.radius.value = radius
    const h = Math.max(0.009, y + 0.136 - radius)
    pillar.position.set(x, -0.308, z)
    pillar.scale.y = h
    mount.position.set(x, -0.308, z)
    mount.scale.setScalar(radius > 0.07 ? 1.28 : 1)
    u.bloom.value = e.window && e.window[0] <= phase && phase <= e.window[1] ? 1 : 0
    small.visible = radius < 0.07
    large.visible = !small.visible
    ;(small.visible ? small : large).position.set(x, y, z)
    const label = e.id + '/' + phase
    if (old !== label) {
      scene.overrideMaterial = depth
      renderer.setRenderTarget(target)
      renderer.render(scene, sun)
      scene.overrideMaterial = null
      renderer.setRenderTarget(null)
      old = label
    }
    renderer.render(scene, cam)
    if (shaderError) throw Error('WebGL shader unavailable')
  }
  return {
    render,
    software,
    dispose: () => {
      target.dispose()
      shader.dispose()
      depth.dispose()
      scene.children.forEach((m) => m.geometry.dispose())
      for (const { value } of Object.values(maps)) value.dispose()
      u.chart.value.dispose()
      renderer.dispose()
    },
  }
}
