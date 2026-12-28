import * as T from 'three'
import filter from './cast.glsl'
export { filter }

function map(uniforms, key) {
  const span = 14,
    far = 28
  const camera = new T.OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 0.1, 0.1 + far)
  camera.layers.set(1)
  const target = new T.WebGLRenderTarget(1, 1, {
    type: T.UnsignedByteType,
    format: T.RGBAFormat,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  })
  target.depthTexture.minFilter = target.depthTexture.magFilter = T.NearestFilter
  uniforms['cast' + key] = { value: target.depthTexture }
  uniforms['clip' + key] = { value: new T.Matrix4() }
  uniforms['axis' + key] = { value: new T.Matrix3() }
  uniforms['unit' + key] = { value: new T.Vector4(span, far, 0, 1) }
  function draw(r, scene, center, axis, spread, n) {
    if (target.width !== n) target.setSize(n, n)
    camera.position.copy(center).addScaledVector(axis, 14)
    camera.lookAt(center)
    camera.updateMatrixWorld()
    uniforms['clip' + key].value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    uniforms['axis' + key].value.setFromMatrix4(camera.matrixWorldInverse)
    uniforms['unit' + key].value.set(span, far, spread, n)
    r.setRenderTarget(target)
    r.render(scene, camera)
  }
  return { target, draw }
}

const sun = new T.Vector3(0.49, 0.87, -0.82).normalize()
export class Penumbra {
  constructor(uniforms) {
    this.key = map(uniforms, 'A')
    this.sky = map(uniforms, 'B')
    this.depth = new T.MeshDepthMaterial({ side: T.DoubleSide, colorWrite: false })
    this.center = new T.Vector3()
    this.axis = new T.Vector3()
    this.n = 512
    this.mode = uniforms.shadow = { value: 1 }
  }
  draw(r, scene, body) {
    if (this.mode.value <= 0) return
    const orig = scene.overrideMaterial
    scene.overrideMaterial = this.depth
    this.center.set(body.x, 1, body.z)
    const distance = this.axis.set(-17, 28, 10).sub(this.center).length()
    this.key.draw(r, scene, this.center, this.axis.normalize(), 4.8 / distance, this.n)
    this.sky.draw(r, scene, this.center, sun, 0.115, this.n)
    scene.overrideMaterial = orig
  }
}
