import * as T from 'three'
import { mirrorPose, inView, oblique } from '../../skills/realism-lab/scripts/mirror.mjs'
import { WATER, RELEASE, wrap, LOOP } from './track.mjs'
import noise from './noise.glsl'
import waterVS from './water.vert.glsl'
import waterFS from './water.frag.glsl'
import hazeFS from './haze.frag.glsl'
const plane = [0, 1, 0, -WATER]
export function pond(uniforms) {
  const mirror = new T.WebGLRenderTarget(1, 1)
  const cam = new T.PerspectiveCamera()
  cam.matrixAutoUpdate = false
  const fields = {
    ...uniforms,
    mirrorOn: { value: 0 },
    shift: { value: new T.Vector2(1.19, -2.21) },
    mirrorVP: { value: new T.Matrix4() },
    riverMap: { value: mirror.texture },
    drops: { value: new T.Vector4() },
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(13900, 24, 18),
    new T.ShaderMaterial({
      vertexShader: waterVS,
      fragmentShader: hazeFS.replace('/* noise */', noise),
      depthWrite: false,
      side: T.BackSide,
      uniforms: fields,
    }),
  )
  sky.renderOrder = -50
  const geometry = new T.PlaneGeometry(14450, 11000)
  geometry.rotateX(-Math.PI * 0.5)
  geometry.translate(0, WATER, -3100)
  const water = new T.Mesh(
    geometry,
    new T.ShaderMaterial({
      vertexShader: waterVS,
      fragmentShader: waterFS.replace('/* noise */', noise),
      uniforms: fields,
    }),
  )
  const cover = new T.Mesh(geometry, new T.MeshBasicMaterial({ colorWrite: false }))
  cover.renderOrder = -100
  const ripple = (seconds) => {
    fields.drops.value.set(
      wrap(seconds - RELEASE - 0.175),
      wrap(seconds - RELEASE - 0.322),
      wrap(seconds - 1.53, LOOP * 0.5),
      wrap(seconds - 0.19, LOOP * 0.5),
    )
  }
  const reflect = (renderer, eye, bank, hero, width, height, clip = true, x = 1, y = 1) => {
    fields.mirrorOn.value = 0
    if (eye.position.y <= WATER) return
    const view = mirrorPose(eye.matrixWorld.elements, plane)
    cam.matrix.fromArray(view)
    cam.updateMatrixWorld(true)
    const projection = cam.projectionMatrix.copy(eye.projectionMatrix)
    projection.elements[0] *= 0.9 * x
    projection.elements[5] *= 0.9 * y
    projection.elements[8] *= -0.9 * x
    projection.elements[9] *= 0.9 * y
    const p = oblique(
      projection.elements,
      cam.projectionMatrixInverse.copy(projection).invert().elements,
      inView(view, plane),
    )
    if (!p) return
    if (clip) projection.fromArray(p)
    cam.projectionMatrixInverse.copy(projection).invert()
    fields.mirrorVP.value.multiplyMatrices(projection, cam.matrixWorldInverse)
    mirror.setSize(width, height)
    const last = renderer.getRenderTarget(),
      auto = renderer.autoClear
    try {
      cover.visible = water.visible = false
      renderer.setRenderTarget(mirror)
      renderer.render(bank, cam)
      renderer.autoClear = false
      renderer.render(hero, cam)
    } finally {
      cover.visible = water.visible = true
      renderer.autoClear = auto
      renderer.setRenderTarget(last)
      fields.mirrorOn.value = 1
    }
  }
  return { sky, water, cover, ripple, reflect, mirror, fields }
}
