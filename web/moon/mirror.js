import * as T from 'three'

const prop = (value) => ({ value })

/** Color and first-hit height from the other side of the polished plane. */
export class Mirror {
  constructor(u, float) {
    this.u = u
    this.view = new T.PerspectiveCamera()
    this.point = new T.Vector3()
    this.resolution = 0.56
    this.max = 1120
    this.target = new T.WebGLRenderTarget(1, 1, {
      type: float ? T.HalfFloatType : T.UnsignedByteType,
      format: T.RGBAFormat,
      minFilter: T.LinearMipmapLinearFilter,
      magFilter: T.LinearFilter,
      generateMipmaps: true,
      depthBuffer: true,
    })
    this.target.texture.generateMipmaps = true
    Object.assign(u, {
      lacquer: prop(null),
      reversal: prop(0),
      polish: prop(0.92),
      blurModel: prop(3),
      glassSlope: prop(1),
      projected: prop(new T.Matrix4()),
      raster: prop(new T.Vector3()),
    })
  }
  draw(r, scene, cam, table, lens) {
    const { u, target, view: v } = this
    if (u.polish.value <= 0 || cam.position.y <= 0.11 || u.vision.value !== 0) return
    const factor = Math.min(this.resolution, this.max / Math.max(lens.width, lens.height))
    const w = Math.max(1, Math.round(lens.width * factor))
    const h = Math.max(1, Math.round(lens.height * factor))
    target.setSize(w, h)
    cam.updateMatrixWorld()
    v.position.copy(cam.position)
    v.position.y *= -1
    v.up.setFromMatrixColumn(cam.matrixWorld, 1)
    v.up.y *= -1
    cam.getWorldDirection(this.point)
    this.point.y *= -1
    v.lookAt(this.point.add(v.position))
    v.projectionMatrix.copy(cam.projectionMatrix)
    v.projectionMatrixInverse.copy(cam.projectionMatrixInverse)
    v.updateMatrixWorld()
    u.projected.value.multiplyMatrices(v.projectionMatrix, v.matrixWorldInverse)
    u.raster.value.set(1 / w, 1 / h, 0.5 * h * v.projectionMatrix.elements[5])
    const keep = table.visible
    try {
      u.lacquer.value = null
      u.reversal.value = 1
      table.visible = false
      r.setRenderTarget(target)
      r.render(scene, v)
    } finally {
      table.visible = keep
      u.reversal.value = 0
      u.lacquer.value = target.texture
    }
  }
}
