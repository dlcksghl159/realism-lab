// Thin cylindrical whiskers can be much narrower than a pixel. Recover the
// centre and radius of the five-sided rings in this GLB for a faint, filtered
// continuation of each strand. The original tubes still draw and cast shadows.
import {
  BufferGeometry, CustomBlending, DoubleSide, Float32BufferAttribute,
  Mesh, OneMinusSrcAlphaFactor, ShaderMaterial, SrcAlphaFactor, Vector3,
  ZeroFactor
} from 'three'
import { studio } from './light.mjs'

export function comb(parts, head) {
  const vertices = []
  const strands = []
  const color = []
  const indices = []
  const v = new Vector3()
  const rings = 14
  const sides = 5
  for (const { geometry, pivot, material } of parts) {
    if (pivot !== head || !['Flax', 'Fine'].includes(material.name)) continue
    const { position, color: tint } = geometry.attributes
    for (let base = 0; base < position.count; base += rings * sides) {
      const line = []
      for (let i = 0; i < rings; i++) {
        const p = new Vector3()
        for (let j = 0; j < sides; j++) {
          p.add(v.fromBufferAttribute(position, base + i * sides + j))
        }
        p.multiplyScalar(1000 / sides)
        line.push({ p, radius: p.distanceTo(v.multiplyScalar(1000)) })
      }
      for (let i = 0; i < rings; i++) {
        const { p, radius } = line[i]
        const next = line[Math.min(rings - 1, i + 1)].p
        const previous = line[Math.max(0, i - 1)].p
        const axis = v.subVectors(next, previous).normalize()
        const at = vertices.length / 3
        for (const sign of [-1, 1]) {
          vertices.push(p.x, p.y, p.z)
          strands.push(axis.x, axis.y, axis.z, sign * radius)
          const k = base + i * sides
          color.push(tint.getX(k), tint.getY(k), tint.getZ(k))
        }
        if (i > 0) indices.push(at - 2, at, at - 1, at - 1, at, at + 1)
      }
    }
  }
  const combed = new BufferGeometry()
  combed.setIndex(indices)
  combed.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  combed.setAttribute('strand', new Float32BufferAttribute(strands, 4))
  combed.setAttribute('tint', new Float32BufferAttribute(color, 3))
  return combed
}

export const fineBlend = {
  transparent: true,
  depthWrite: false,
  forceSinglePass: true,
  side: DoubleSide,
  blending: CustomBlending,
  blendSrc: SrcAlphaFactor,
  blendDst: OneMinusSrcAlphaFactor,
  blendSrcAlpha: ZeroFactor,
  blendDstAlpha: ZeroFactor
}

export function whiskers(puppet, stage, common) {
  const material = new ShaderMaterial({
    ...fineBlend,
    uniforms: { ...common, skull: { value: puppet.joints[puppet.index.Head] } },
    vertexShader: studio + /* glsl */ `
      uniform mat4 skull;
      attribute vec4 strand;
      attribute vec3 tint;
      varying vec3 dye;
      varying vec2 cover;
      void main() {
        vec3 p = (skull * vec4(position, 1.)).xyz;
        vec3 eye = viewer(p);
        vec3 across = normalize(cross(eye, mat3(skull) * strand.xyz));
        float w = isOrthographic ? 1. : dot(cameraPosition - p, plane.xyz);
        float mm = 2. * w / (projectionMatrix[1][1] * frameSize.y);
        float radius = abs(strand.w);
        float halfWidth = radius + mm * (fast ? .94 : .65);
        p += eye * radius + across * sign(strand.w) * halfWidth;
        cover = vec2(sign(strand.w) * halfWidth, radius) / mm;
        dye = tint;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }
    `,
    fragmentShader: studio + /* glsl */ `
      varying vec3 dye;
      varying vec2 cover;
      void main() {
        float alpha = smoothstep(fast ? -.86 : -.52, .61, cover.y - abs(cover.x))
          * sat(cover.y * (fast ? 5.6 : 3.8));
        if (alpha < .061) discard;
        gl_FragColor = vec4(printLight(dye * 1.74), (fast ? .93 : .73) * alpha);
      }
    `
  })
  const mesh = new Mesh(puppet.combed, material)
  mesh.renderOrder = 11
  mesh.frustumCulled = false
  stage.add(mesh)
  return material
}
