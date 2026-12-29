import { V, smooth, mix } from '../../web/reed/form.mjs'
import { feathers } from '../../web/reed/light.mjs'

export function priority(light) {
  const mat = feathers(light)
  mat.vertexShader =
    'uniform float supportMM,taper;\n' +
    mat.vertexShader.trimEnd().slice(0, -1) +
    `  // The inner sheet fills gaps behind the flight feathers. Preserve its
  // footprint but reduce its depth priority as the wing spreads.
  if(ink.x==10. && ink.y==.5 && spread>0. && supportMM>0.){
    vec4 p=viewMatrix*world;
    float amount=taper>0.?smoothstep(0.,taper,(1.-uv.x)*90.):1.;
    p.z-=supportMM*smoothstep(.0,.82,spread)*amount;
    vec4 lower=projectionMatrix*p;
    if(lower.w>.001) gl_Position.z=lower.z*gl_Position.w/lower.w;
  }
}`
  mat.uniforms.supportMM = { value: 6 }
  mat.uniforms.taper = { value: 40 }
  return mat
}

// Let the inner surface follow the shafts instead of cutting across the elbow.
// Each long vane has five vertices per row and eleven rows along the shaft.
export function fitLining(mesh) {
  const { position, normal, uv, ink } = mesh.geometry.attributes
  const across = []
  for (let i = 0; i < ink.count; i++) {
    if (ink.getX(i) !== 13) continue
    across.push(i + 2)
    i += 55 - 1
  }
  if (across.length !== 22) throw Error('Expected the primary and secondary spines')
  const setting = { length: 0 }
  const p = V(),
    a = V(),
    b = V(),
    c = V(),
    d = V()
  const write = (att, i, u, v, blend) => {
    const j = Math.min(across.length - 2, Math.floor(u))
    const base = 5 * Math.min(9, Math.floor(v))
    const s = across[j] + base,
      t = across[j + 1] + base
    a.fromBufferAttribute(att, s).lerp(b.fromBufferAttribute(att, s + 5), v - base / 5)
    c.fromBufferAttribute(att, t).lerp(d.fromBufferAttribute(att, t + 5), v - base / 5)
    a.lerp(c, u - j)
    p.fromBufferAttribute(att, i).lerp(a, blend)
    if (att === normal) p.normalize()
    att.setXYZ(i, p.x, p.y, p.z)
  }
  const apply = (open) => {
    if (!setting.length) return
    const amount = smooth(0.02, 0.31, open)
    for (let i = 0; i < 41 * 15; i++) {
      const u = uv.getX(i) * (across.length - 1),
        v = 10 * mix(0.04, setting.length, uv.getY(i))
      write(position, i, u, v, amount)
      write(normal, i, u, v, amount)
    }
  }
  return { setting, apply }
}
