import * as T from 'three'
import additions from './ranges.glsl'

export function variants(v) {
  const art = v.art.children[0].material
  const { frontPasses, fields, front, land } = v
  const mat = land.front.material
  const pass = [frontPasses[0]]
  const limits = [new T.Vector2()]
  mat.uniforms.bounds = { value: limits[0] }
  mat.fragmentShader =
    'uniform vec2 bounds;\n' +
    mat.fragmentShader.replace(
      'void main(){',
      'void main(){float rDist=length(place-cameraPosition); if(rDist<bounds.x||rDist>=bounds.y)discard;',
    )
  mat.needsUpdate = true
  for (const name of ['farPhoto', 'midPhoto']) {
    const level = front.clone()
    const limit = new T.Vector2()
    const shader = mat.clone()
    shader.uniforms = { ...mat.uniforms, bounds: { value: limit } }
    const scene = new T.Scene()
    scene.add(new T.Mesh(land.front.geometry, shader))
    pass.push([level, scene, fields.frontFit.value])
    fields[name] = { value: level.texture }
    limits.push(limit)
  }
  fields.bands = { value: 0 }
  fields.ranges = { value: new T.Vector3() }
  fields.edgeMode = { value: 0 }
  fields.softLimit = { value: 0.021 }
  art.fragmentShader = art.fragmentShader
    .replace('void main()', additions + '\nvoid main()')
    .replace(
      'vec4 near=blurred(frontPhoto,q,blur(1120.),scales.y,false,frontFit);',
      'vec4 near=hedge(q);',
    )
    .replace('float depth=axial', 'if(edgeMode>=1.)bird=subject(q,bird);else { float depth=axial')
    .replace('bank.rgb+=texture2D', '} bank.rgb+=texture2D')
    .replace(
      'c=near.rgb+c*(1.-near.a);',
      'if(edgeMode>1.5)c=sqrt(max(vec3(0.),bird.rgb+(1.-bird.a)*bank.rgb*bank.rgb));if(bands==0.)c=near.rgb+c*(1.-near.a);else c=sqrt(max(vec3(0.),near.rgb+c*c*(1.-near.a)));',
    )
  art.needsUpdate = true

  return ({ ranges = [], dividers = [], edge = 0, cap = 0.021 } = {}) => {
    fields.bands.value = ranges.length
    fields.ranges.value.set(...[...ranges, 0, 0, 0].slice(0, 3))
    fields.edgeMode.value = edge
    fields.softLimit.value = cap
    const n = Math.max(1, ranges.length)
    if (dividers.length !== n - 1) throw Error('Missing interval')
    frontPasses.length = 0
    for (let i = 0; i < n; i++) {
      pass[i][0].setSize(front.width, front.height)
      frontPasses.push(pass[i])
      limits[i].set(dividers[i - 1] ?? 0, dividers[i] ?? 99999)
    }
  }
}
