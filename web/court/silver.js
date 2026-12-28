/** Reflect a world eye through the plane y=0 without flipping the scene. */
import * as T from 'three'
import { value } from './cloth.js'
import common from './sun.glsl'
import resolve from './resolve.glsl'
import edgeFilter from '../../skills/realism-lab/scripts/edge_filter.glsl'

export function surface(w, h, type, samples = 0, depth = false) {
  const target = new T.WebGLRenderTarget(w, h, {
    type,
    samples,
    minFilter: T.LinearMipmapLinearFilter,
    magFilter: T.LinearFilter,
    generateMipmaps: true,
    depthTexture: depth ? new T.DepthTexture(w, h, T.UnsignedIntType) : null,
  })
  return target
}
export function reflected(main, camera, y = 0) {
  const p = main.position.clone()
  const d = main.getWorldDirection(new T.Vector3())
  p.y = 2 * y - p.y
  d.y = -d.y
  camera.position.copy(p)
  camera.up.set(0, 1, 0).applyQuaternion(main.quaternion)
  camera.up.y *= -1
  camera.lookAt(p.add(d))
  camera.projectionMatrix.copy(main.projectionMatrix)
  camera.projectionMatrixInverse.copy(main.projectionMatrixInverse)
  camera.near = main.near
  camera.far = main.far
  camera.updateMatrixWorld()
  return camera
}

export class Bath {
  constructor(stage, { samples = 4, mirror = 0.63, ldr = false } = {}) {
    this.stage = stage
    const { renderer: r, lights: l } = stage
    const gl = r.getContext()
    const hdr = !ldr && r.extensions.has('EXT_color_buffer_float')
    const type = hdr ? T.HalfFloatType : T.UnsignedByteType
    const count = Math.min(r.capabilities.maxSamples, samples)
    l.sceneScale.value = hdr ? 1 : 0.204
    this.eye = surface(2, 2, type, count, true)
    this.water = surface(2, 2, type)
    this.reflect = new T.PerspectiveCamera()
    this.ratio = mirror
    this.size = new T.Vector2()
    this.excluded = []
    this.dof = value(new T.Vector3(5, 0, 1))
    this.glare = value(0.17)
    this.vignette = value(0.18)
    this.limit = value(0)
    this.keyline = value(0)
    this.settle = value(0)
    Object.assign(l, {
      silver: value(this.water.texture),
      silverMatrix: value(new T.Matrix4()),
      silverSize: value(new T.Vector2()),
      mirrorPass: value(0),
      audience: value(new T.Vector3()),
      polish: value(1),
    })
    const post = new T.ShaderMaterial({
      uniforms: {
        ...l,
        sceneScale: value(0),
        storage: l.sceneScale,
        frame: value(this.eye.texture),
        range: value(this.eye.depthTexture),
        size: value(this.size),
        nearFar: value(new T.Vector2()),
        dof: this.dof,
        glare: this.glare,
        vignette: this.vignette,
        limit: this.limit,
        keyline: this.keyline,
        settle: this.settle,
      },
      vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: common + edgeFilter + resolve,
      depthTest: false,
      depthWrite: false,
    })
    this.post = post
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), post)
    this.plane = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    this.quad.frustumCulled = false
  }
  draw(camera, { clear = true } = {}) {
    const { renderer: r, scene: s, lights: l } = this.stage
    const previous = r.getRenderTarget()
    r.getDrawingBufferSize(this.size)
    const { x: w, y: h } = this.size
    this.eye.setSize(w, h)
    l.audience.value.copy(camera.position)
    if (l.polish.value > 0 && this.ratio > 0) {
      const dw = Math.max(2, Math.round(w * this.ratio))
      const dh = Math.max(2, Math.round(h * this.ratio))
      this.water.setSize(dw, dh)
      l.silverSize.value.set(dw, dh)
      const mirror = reflected(camera, this.reflect)
      l.silverMatrix.value.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse)
      const hidden = this.excluded.filter((q) => q.visible)
      l.mirrorPass.value = 1
      for (const q of hidden) q.visible = false
      r.setRenderTarget(this.water)
      r.render(s, mirror)
      for (const q of hidden) q.visible = true
      l.mirrorPass.value = 0
    }
    r.setRenderTarget(this.eye)
    r.render(s, camera)
    this.post.uniforms.nearFar.value.set(camera.near, camera.far)
    r.setRenderTarget(previous)
    if (clear) r.clear()
    r.render(this.quad, this.plane)
  }
}
