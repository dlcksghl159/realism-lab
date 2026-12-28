import * as T from 'three'

// The terrace, canopy and trees hold their light-space atlas until the sun moves.
// A second, much tighter projection tracks the two moving fighters.
export function staticSun(stage, width = 4096) {
  const { scene, lights, renderer } = stage
  width = Math.min(4096, width, renderer.capabilities.maxTextureSize)
  const height = width >> 1
  const depth = new T.DepthTexture(width, height, T.UnsignedIntType)
  depth.compareFunction = T.LessEqualCompare
  depth.minFilter = depth.magFilter = T.LinearFilter
  const target = new T.WebGLRenderTarget(width, height, {
    format: T.RedFormat,
    minFilter: T.NearestFilter,
    magFilter: T.NearestFilter,
    depthTexture: depth,
  })
  const c = new T.OrthographicCamera(-27, 27, 13.5, -13.5, 0.1, 80.1)
  c.layers.set(2)
  const centre = new T.Vector3(0, 2.5, 0)
  const saved = []
  const include = (mesh, frag = 'void main(){gl_FragColor=vec4(0.);}') => {
    const { vertexShader, uniforms, defines } = mesh.material
    const mat = new T.ShaderMaterial({
      vertexShader,
      defines,
      uniforms,
      fragmentShader: frag,
      side: T.DoubleSide,
      colorWrite: false,
    })
    mesh.layers.enable(2)
    saved.push({ mesh, mat, original: mesh.material })
    return mesh
  }
  const draw = () => {
    c.position.copy(centre).addScaledVector(lights.sun.value, 40.1)
    c.lookAt(centre)
    c.updateMatrixWorld()
    lights.courtClip.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)
    lights.courtInfo.value.set(1 / width, 1 / height, 54 / width, 54 / width / 80)
    const original = renderer.getRenderTarget()
    renderer.setRenderTarget(target)
    try {
      for (const item of saved) item.mesh.material = item.mat
      renderer.render(scene, c)
    } finally {
      for (const item of saved) item.mesh.material = item.original
      renderer.setRenderTarget(original)
    }
    lights.courtDepth.value = target.depthTexture
  }
  return { draw, target, include }
}
