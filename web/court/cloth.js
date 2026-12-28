import * as T from 'three'
import vertexShader from './weave.vert.glsl'
import fragment from './weave.frag.glsl'
import common from './sun.glsl'
import { map } from './mesh.js'

export const value = (value) => ({ value })
const pigment = (x) => new T.Color(x).convertLinearToSRGB()
export const pigments = [
  [0x14536a, 0xa7b9bc, 0xf0ac47, 0xe2e6dc],
  [0xb52b22, 0x3a383d, 0xebe1c0, 0xc52619],
]
export function daylight() {
  return {
    sun: value(new T.Vector3(0.558, 0.329, -0.762).normalize()),
    sunlight: value(new T.Vector3(6.7, 4.72, 2.4)),
    ambient: value(new T.Vector3(0.38, 0.425, 0.46)),
    exposure: value(1.18),
    grade: value(1),
    sceneScale: value(0),
    heat: value(new T.Vector3()),
    ember: value(new T.Vector3()),
    time: value(0),
  }
}
export async function textiles(base) {
  const names = ['light', 'iron', 'silk', 'leather']
  const maps = await Promise.all(names.map((key) => map(base, key, key !== 'light')))
  return Object.fromEntries(names.map((key, i) => [key, value(maps[i])]))
}

export function dress(model, tone, light, shadow = 'float shadow(vec3 p,vec3 n){return 1.;}') {
  const [dye, facing, braid, thread] = pigments[tone].map(pigment)
  const bones = model.skin.map((m) => m.clone())
  if (bones.length > 48) throw Error('Joint budget')
  while (bones.length < 48) bones.push(new T.Matrix4())
  const uniforms = {
    ...light,
    unitSize: value(model.scale),
    bones: value(bones),
    dye: value(dye),
    facing: value(facing),
    braid: value(braid),
    thread: value(thread),
    power: value(1),
    pulse: value(new T.Vector3()),
    wet: value(0),
    detail: value(1),
    steelAxis: value(
      new T.Vector4(
        ...(model.spec.rests[model.bones.sword] ?? [0, 0, 0]).map((v) => v * 0.001),
        model.bones.sword ?? -1,
      ),
    ),
    finish: value(0),
    markBlade: value(0),
    filtering: value(1),
    quality: value(1),
  }
  const mat = new T.ShaderMaterial({
    vertexShader,
    fragmentShader: fragment
      .replace('#include <court_light>', common)
      .replace('#include <court_shadows>', shadow),
    uniforms,
    side: T.DoubleSide,
  })
  const mesh = new T.Mesh(model.geometry, mat)
  mesh.frustumCulled = false
  return { mesh, uniforms, bones, spec: model.spec, indices: model.bones }
}
