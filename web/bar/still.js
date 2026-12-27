import * as T from 'three'

// Four low-discrepancy coordinates for the aperture and the sensor.
// Deterministic. The caller resets the index for every scene or camera edit.
function radical(i, base) {
  let x = 0,
    weight = 1 / base
  while (i > 0) {
    x += (i % base) * weight
    i = Math.floor(i / base)
    weight /= base
  }
  return x
}

export function integrate(camera, step, view, gate, focus, aperture) {
  const a = 2 * Math.PI * radical(step, 3)
  const octagon = Math.cos(Math.PI / 8) / Math.cos((a % (Math.PI / 4)) - Math.PI / 8)
  const r = (Math.sqrt(radical(step, 2)) * octagon * view.mm * 0.001 * aperture) / (2 * view.stop)
  const dx = Math.cos(a) * r,
    dy = Math.sin(a) * r
  camera.translateX(dx)
  camera.translateY(dy)
  camera.updateMatrixWorld()
  // Shift the film back onto the same focus plane without toe-in.
  const m = camera.projectionMatrix.elements
  m[8] = (-m[0] * dx) / focus + (2 * radical(step, 5) - 1) * gate.x
  m[9] = (-m[5] * dy) / focus + (2 * radical(step, 7) - 1) * gate.y
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

// Average scene-linear samples *before* AgX. Redraw each view from the mesh.
// A retained color target is never sampled while it is attached for drawing.
export function stack(renderer, original) {
  const target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false })
  const uniforms = { ...original.uniforms, weight: { value: 1 } }
  const m = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    defines: { LIGHT_DOF: 1 },
    vertexShader: original.vertexShader,
    fragmentShader:
      'uniform float weight;\n' +
      original.fragmentShader.replace('vec4(present(rgb),1.)', 'vec4(rgb,weight)'),
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), m)
  mesh.frustumCulled = false
  const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const layer = new T.Scene()
  layer.add(mesh)
  return {
    push(texture, frame) {
      target.setSize(texture.image.width, texture.image.height)
      uniforms.color.value = texture
      uniforms.weight.value = 1 / frame
      const auto = renderer.autoClear
      renderer.autoClear = frame === 1
      renderer.setRenderTarget(target)
      renderer.render(layer, ortho)
      renderer.autoClear = auto
      return target.texture
    },
    dispose() {
      m.dispose()
      mesh.geometry.dispose()
      target.dispose()
    },
  }
}
