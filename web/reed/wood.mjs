import { DoubleSide, Mesh, ShaderMaterial } from 'three'
import { Fabric, V, TAU, blend, tone, mix, rng, smooth } from './form.mjs'
import { bark } from './perch.mjs'
import { shaded } from './light.mjs'
import vertexShader from './bird.vert.glsl'
import noise from './noise.glsl'
import fragmentShader from './wood.frag.glsl'

function trunk(f, quality) {
  const sections = [
    [-555, -172, 44, 40],
    [-172, -52, 81, 56],
    [-52, 47, 155, 72],
    [47, 178, 84, 56],
    [178, 555, 44, 40],
  ]
  for (const [start, end, count, width] of sections) {
    const detail = width === 72 ? width : Math.round(width * quality)
    f.grid(
      detail,
      Math.round(quality * count),
      (u, v) => {
        const s = mix(start, end, v),
          a = TAU * u,
          p = bark(s, a)
        const along = bark(s + 0.079, a).sub(bark(s - 0.079, a))
        const across = bark(s, a + 0.033).sub(bark(s, a - 0.033))
        const n = along.cross(across).normalize()
        const sun =
          0.45 * Math.cos(a) + 0.23 * Math.cos(a * 3 + s * 0.1) + 0.11 * Math.sin(4 * a + s * 0.38)
        const hue = blend(0x5e3d26, 0x927759, sun + 0.38)
        f.put(p, n, hue, u, s, 0, 0, 0, 1)
      },
      true,
    )
  }
}

function spur(f, s, a, random) {
  const base = bark(s, a),
    out = base
      .clone()
      .sub(bark(s, a + Math.PI))
      .normalize()
  const axis = out
    .clone()
    .addScaledVector(V(-1, 0, 1), s > 0 ? 0.64 : -0.38)
    .normalize()
  const cross = axis
    .clone()
    .cross(V(0, -0.6, 1))
    .normalize()
  const up = axis.clone().cross(cross).normalize()
  const len = random(12, 24)
  const at = (ang, t) => {
    const d = 0.54 * Math.sin(5 * ang) + 0.3 * Math.cos(9 * ang + t * 4) + 0.21 * Math.sin(16 * ang)
    const r = 6.44 / (1 + 1.98 * t) + 0.265 * d
    const p = base.clone().addScaledVector(axis, t * len - 4 + 2.1 * d * smooth(0.68, 1, t))
    const n = cross.clone().multiplyScalar(Math.cos(ang)).addScaledVector(up, Math.sin(ang))
    return { n, p: p.addScaledVector(n, r) }
  }
  f.grid(36, 21, (u, v) => {
    const { p, n } = at(TAU * u, v)
    f.put(
      p,
      n.addScaledVector(axis, 0.24).normalize(),
      blend(0x452815, 0x7b6041, v),
      u,
      v * len,
      0,
      0.27,
    )
  })
  f.grid(36, 4, (u, v) => {
    const { p } = at(TAU * u, 1)
    p.lerp(base.clone().addScaledVector(axis, len - 4.25), v)
    f.put(p, axis, blend(0xb08b5a, 0x916f42, v), u, v, 1, 0.3)
  })
}

function flecks(f, random, count) {
  for (let j = 0; j < count; j++) {
    const s = random(-124, 142),
      a = random(-1.8, 2.0)
    const cluster =
      0.47 * Math.sin(0.163 * s + 2 * a) + 0.41 * Math.sin(0.21 * s - 4 * a) + Math.cos(a) * 0.34
    if (Math.abs(s) < 13 || cluster < 0.44) continue
    const extent = random(0.6, 1.61),
      tone0 = blend(0x747839, 0xe0d8a6, random())
    const shape = random()
    for (let i = 0; i < 6; i++) {
      const x = s + random(-1.45, 1.45),
        y = a + random(-0.16, 0.16)
      const size = extent * random(0.33, 0.84)
      const hue = tone(tone0, random(0.76, 1.18))
      f.grid(7, 2, (u, v) => {
        const q = u * TAU
        const r = (1 - v * 0.985) * size * (0.91 + 0.23 * Math.sin(q * 4 + shape * 13))
        const h = x + r * Math.cos(q),
          k = y + r * Math.sin(q) * 0.093
        const p = bark(h, k),
          n = p
            .clone()
            .sub(bark(h, k + Math.PI))
            .normalize()
        p.addScaledVector(n, 0.05 + v * 0.42 * size + 0.055 * Math.sin(4 * q) * (1 - v))
        f.put(p, n, hue, u, v, 2, shape, 0, 0.67 + 0.33 * v)
      })
    }
  }
}
export function perch(light, detail = 1) {
  const f = new Fabric(),
    random = rng(1234821)
  trunk(f, detail)
  spur(f, 68, 1.44, random)
  spur(f, -84, -0.52, random)
  flecks(f, random, Math.round(360 * detail))
  const mat = new ShaderMaterial({
    vertexShader,
    fragmentShader: shaded(fragmentShader).replace('/* noise */', noise),
    side: DoubleSide,
    vertexColors: true,
    uniforms: { ...light, spread: { value: 0 } },
  })
  mat.defaultAttributeValues.contact = [0]
  const mesh = new Mesh(f.finish(), mat)
  mesh.name = 'Willow'
  mesh.layers.enable(1)
  return mesh
}
