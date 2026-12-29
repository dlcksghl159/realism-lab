import { DoubleSide, Mesh, ShaderMaterial } from 'three'
import { willow } from './willow.mjs'
import { shaded } from './light.mjs'
import vertexShader from './bird.vert.glsl'
import noise from './noise.glsl'
import fragmentShader from './wood.frag.glsl'

export function perch(light, detail = 1) {
  const mat = new ShaderMaterial({
    vertexShader,
    fragmentShader: shaded(fragmentShader).replace('/* noise */', noise),
    side: DoubleSide,
    vertexColors: true,
    uniforms: { ...light, spread: { value: 0 } },
  })
  mat.defaultAttributeValues.contact = [0]
  const mesh = new Mesh(willow(detail), mat)
  mesh.name = 'Willow'
  mesh.layers.enable(1)
  return mesh
}
