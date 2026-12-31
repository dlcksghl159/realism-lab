// A few bright fibres caught in the window light. No wall clock or camera
// noise seed. Their motion comes from the changing view through the room.
import {
  BufferGeometry, CustomBlending, Float32BufferAttribute, OneFactor, Points,
  OneMinusSrcAlphaFactor, ShaderMaterial, ZeroFactor
} from 'three'
import { randomFrom } from './wool.mjs'
import { studio } from './light.mjs'

export function sunbeams(stage, uniforms) {
  const rand = randomFrom(1276)
  const positions = []
  const drift = []
  for (let i = 0; i < 1700; i++) {
    const x = (rand() - .5) * 1130
    const y = rand() * 258
    const z = (rand() - .5) * 1050
    if (Math.abs(x) < 179 && Math.abs(z) < 70) continue
    positions.push(x, y, z)
    drift.push(rand(), rand())
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('speck', new Float32BufferAttribute(drift, 2))
  const material = new ShaderMaterial({
    uniforms,
    depthWrite: false,
    transparent: true,
    blending: CustomBlending,
    blendDst: OneFactor,
    blendSrc: OneFactor,
    blendSrcAlpha: ZeroFactor,
    blendDstAlpha: OneMinusSrcAlphaFactor,
    vertexShader: studio + /* glsl */ `
      attribute vec2 speck;
      varying vec3 light;
      void main() {
        vec3 p = position;
        vec4 q = viewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * q;
        float d = -q.z;
        float behind = 1. - smoothstep(-132., 6., dot(p, plane.xyz) - plane.w);
        float bundle = .5 + .5 * cos(p.x * .077 + p.y * .109 - .84);
        float lit = .19 + .81 * bundle;
        float size = .163 + .89 * speck.x * speck.x;
        float mm = 2. * (isOrthographic ? 1. : d) / (frameSize.y * projectionMatrix[1][1]);
        float glow = (speck.y * .68 + .32) * smoothstep(180., 237., d);
        float outOfFocus = defocus(p);
        float diameter = min(9., size / max(.002, mm));
        gl_PointSize = max(1., diameter + frameSize.y * .033 * outOfFocus * size);
        light = mix(vec3(.49, .72, .81), vec3(1., .711, .319), lit)
          * glow * (.19 + lit * .72) * (.11 + .89 * behind) * size;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 light;
      void main() {
        vec2 p = 2. * gl_PointCoord - 1.;
        float r = dot(p,p);
        float glow = exp2(-3.75 * r) * (1. - smoothstep(.56, 1., r));
        gl_FragColor = vec4(light * glow, glow * .19);
      }
    `
  })
  const glints = new Points(geometry, material)
  glints.renderOrder = 12
  stage.add(glints)
  return {
    update({ fast }) { glints.visible = !fast },
    dispose() {
      geometry.dispose()
      material.dispose()
    }
  }
}
