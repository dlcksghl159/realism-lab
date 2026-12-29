import {
  DepthTexture,
  DoubleSide,
  Matrix4,
  NearestFilter,
  OrthographicCamera,
  ShaderMaterial,
  UnsignedIntType,
  Vector3,
  WebGLRenderTarget,
} from 'three'
import vertexShader from './bird.vert.glsl'
import noise from './noise.glsl'
import cornea from './cornea.glsl'
import plumage from './bird.frag.glsl'
import occlusion from './shadow.glsl'

export const shaded = (source) => source.replace('/* shadow */', occlusion)

export function daylight(direction = new Vector3(-0.65, 0.78, 0.54).normalize()) {
  return {
    sun: { value: direction },
    lightClip: { value: new Matrix4() },
    shadeDepth: { value: null },
    pixelMM: { value: 0 },
  }
}
export function feathers(light, portrait = false) {
  const m = new ShaderMaterial({
    vertexShader,
    fragmentShader: portrait
      ? '#define PORTRAIT\n' + shaded(plumage).replace('/* cornea */', noise + cornea)
      : shaded(plumage),
    vertexColors: true,
    side: DoubleSide,
    uniforms: {
      ...light,
      shade: { value: 1 },
      eyeGrid: { value: 1 },
      colorShift: { value: 1 },
      rolloff: { value: 1 },
      spread: { value: 0 },
    },
  })
  m.defaultAttributeValues.contact = [0]
  return m
}

// One small orthographic volume follows the subject. Only layer 1 casts.
// No shadow samples are read from the target while its depth buffer is active.
export function sunlight(light, size = 1024) {
  const { sun, lightClip, shadeDepth, pixelMM } = light
  const camera = new OrthographicCamera()
  camera.layers.set(1)
  const depthTexture = new DepthTexture(size, size, UnsignedIntType)
  const target = new WebGLRenderTarget(size, size, {
    minFilter: NearestFilter,
    magFilter: NearestFilter,
    depthTexture,
  })
  function render(renderer, scene, center, width = 220) {
    const r = width * 0.5
    Object.assign(camera, {
      left: -r,
      right: r,
      top: r,
      bottom: -r,
      near: 0.05 * width,
      far: 2.05 * width,
    })
    camera.position.copy(center).addScaledVector(sun.value, width)
    camera.lookAt(center)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    lightClip.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    const previous = renderer.getRenderTarget()
    pixelMM.value = 0
    shadeDepth.value = null
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    renderer.setRenderTarget(previous)
    shadeDepth.value = target.depthTexture
    pixelMM.value = width / size
  }
  return { render, dispose: () => target.dispose() }
}
