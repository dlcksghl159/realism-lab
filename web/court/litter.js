import * as T from 'three'
import { Windfall } from './fall.js'
import common from './sun.glsl'
import { shadow } from './shade.js'
import clouds from './cloud.glsl'
import vertexShader from './litter.vert.glsl'
import fragment from './litter.frag.glsl'

// The alpha channel of the opaque surface belongs to the accessibility
// outline. Preserve it under translucent details.
export const overlay = {
  transparent: true,
  depthWrite: false,
  blending: T.CustomBlending,
  blendSrc: T.SrcAlphaFactor,
  blendDst: T.OneMinusSrcAlphaFactor,
  blendSrcAlpha: T.ZeroFactor,
  blendDstAlpha: T.OneFactor,
  blendEquation: T.AddEquation,
}

export function litter(stage, world, options) {
  const field = new Windfall(options)
  const make = () => new T.InstancedBufferAttribute(new Float32Array(field.list.length * 4), 4)
  const drift = make().setUsage(T.DynamicDrawUsage)
  const spin = make().setUsage(T.DynamicDrawUsage)
  const leafInfo = make()
  const piece = (contact = false) => {
    const bed = new T.InstancedBufferGeometry()
    const grid = new T.PlaneGeometry(1, 1, contact ? 1 : 4, contact ? 1 : 3)
    bed.index = grid.index
    for (const [name, a] of Object.entries(grid.attributes)) bed.setAttribute(name, a)
    for (const [name, a] of Object.entries({ drift, spin, leafInfo })) bed.setAttribute(name, a)
    bed.instanceCount = field.list.length
    const mat = new T.ShaderMaterial({
      uniforms: stage.lights,
      defines: contact ? { CONTACT: 1 } : {},
      side: T.DoubleSide,
      vertexShader,
      fragmentShader: common + clouds + shadow + fragment,
      ...(contact ? overlay : {}),
    })
    const mesh = new T.Mesh(bed, mat)
    mesh.frustumCulled = false
    mesh.renderOrder = contact ? 60 : 4
    stage.scene.add(mesh)
    // At grazing angles a reflection offset exposes the entire underside of
    // a paper-thin leaf resting directly on its own reflection.
    world.bath.excluded.push(mesh)
    return mesh
  }
  const shade = piece(true),
    leaves = piece()
  function reset() {
    field.reset()
    field.list.forEach((p, i) => {
      leafInfo.setXYZW(i, 1 - p.fan, p.tint, p.curve, p.phase / (2 * Math.PI))
    })
    leafInfo.needsUpdate = true
  }
  function sample() {
    for (let i = 0; i < field.list.length; i++) {
      const p = field.list[i]
      const remaining = p.rest ? Math.min(1, p.rest / 59) : 1
      drift.setXYZW(i, p.x, p.y, p.z, p.size * remaining)
      const lift = Math.min(1, p.y / (0.66 * p.size))
      spin.setXYZW(i, p.turn, p.tilt * lift, p.bank * lift, 0)
    }
    spin.needsUpdate = drift.needsUpdate = true
  }
  reset()
  sample()
  return { field, shade, leaves, reset, sample }
}
