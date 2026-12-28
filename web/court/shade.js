import * as T from 'three'
import shadow from './umbra.glsl'
import { value } from './cloth.js'
export { shadow }

export class SunMap {
  constructor(uniforms, n = 1536) {
    this.uniforms = uniforms
    this.camera = new T.OrthographicCamera(-2.5, 2.5, 2.5, -2.5, 0.1, 16.1)
    this.camera.layers.set(1)
    this.target = new T.WebGLRenderTarget(n, n, {
      minFilter: T.NearestFilter,
      magFilter: T.NearestFilter,
      depthTexture: new T.DepthTexture(n, n, T.UnsignedIntType),
    })
    Object.assign(uniforms, {
      sunDepth: value(this.target.depthTexture),
      sunClip: value(new T.Matrix4()),
      castInfo: value(new T.Vector4(1 / n, 5 / n, 16, 0.03)),
      enabled: value(1),
      courtDepth: value(null),
      courtClip: value(new T.Matrix4()),
      courtInfo: value(new T.Vector4()),
    })
    this.sources = []
  }
  include(mesh) {
    const { uniforms, vertexShader } = mesh.material
    const mat = new T.ShaderMaterial({
      uniforms: { bones: uniforms.bones, unitSize: uniforms.unitSize },
      vertexShader,
      fragmentShader: 'void main(){gl_FragColor=vec4(0.);}',
      side: T.DoubleSide,
      colorWrite: false,
    })
    // Colour varyings in the full vertex stage do not feed this pass.
    mesh.layers.enable(1)
    this.sources.push({ mesh, mat, original: mesh.material })
  }
  draw(r, scene, center, span = 5.75) {
    const { uniforms: u, camera: c, target } = this
    if (!u.enabled.value) return
    c.left = c.bottom = -span / 2
    c.top = c.right = span / 2
    c.updateProjectionMatrix()
    c.position.copy(center).addScaledVector(u.sun.value, 8.1)
    c.lookAt(center)
    c.updateMatrixWorld()
    u.sunClip.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)
    u.castInfo.value.set(1 / target.width, span / target.width, 16, 0.029)
    const original = r.getRenderTarget()
    r.setRenderTarget(target)
    for (const a of this.sources) {
      a.mesh.material = a.mat
      if (this.proxy) {
        a.visible = a.mesh.geometry
        a.mesh.geometry = this.proxy
      }
    }
    try {
      r.render(scene, c)
    } finally {
      for (const a of this.sources) {
        a.mesh.material = a.original
        if (this.proxy) a.mesh.geometry = a.visible
      }
      r.setRenderTarget(original)
    }
  }
}
