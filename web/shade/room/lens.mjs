/** A finite woven scrim and a small focus-dependent disk filter. */
import {
  BufferGeometry, Float32BufferAttribute, Mesh, Points, LineSegments, ShaderMaterial, DoubleSide,
  AddEquation, CustomBlending, SrcAlphaFactor, OneMinusSrcAlphaFactor, OneFactor, ZeroFactor,
} from 'three'
import { areas } from '../profile.mjs'
import { stream, swatch } from './turnery.mjs'

export function curtain(uniforms) {
  const position = [], uv = [], indices = [], subdivisions = 128
  for (let i = 0; i <= subdivisions; i++) {
    const u = i / subdivisions
    for (let j = 0; j < 2; j++) {
      position.push(areas.width * (u - 0.5), -areas.distance, areas.height * (j - 0.5))
      uv.push(u, j)
    }
    const a = i * 2
    if (i < subdivisions) indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geometry.setIndex(indices)
  const material = new ShaderMaterial({
    uniforms, side: DoubleSide, transparent: true, depthWrite: false, forceSinglePass: true,
    // Leave the focus channel of the underlying scene intact.
    blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor,
    blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    vertexShader: `
      uniform vec4 scrim;
      varying vec2 panelUv;
      void main() {
        vec3 p = position;
        float across = 2.0 * uv.x - 1.0;
        p.y += scrim.x * (1.0 - across * across) - scrim.y;
        panelUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec4 scrim;
      uniform vec3 panel;
      uniform sampler2D tooth;
      varying vec2 panelUv;
      void main() {
        vec2 p = panelUv * panel.xy;
        vec2 edge = min(p, panel.xy - p);
        float border = min(edge.x, edge.y);
        float side = (panelUv.x - 0.5) * 8.0 * scrim.x / panel.x;
        float lit = inversesqrt(1.0 + side * side);
        vec4 noise = texture2D(tooth, panelUv * vec2(5.0, 3.0));
        vec2 line = 0.5 + 0.5 * cos(4.54 * p);
        vec2 threads = line * (1.0 - smoothstep(0.23, 1.0, fwidth(p)));
        float hem = 1.0 - smoothstep(1.8, 3.1, border);
        float stitches = (1.0 - smoothstep(0.16, 0.53, abs(border - 4.5))) *
          smoothstep(0.0, 0.1, cos((p.x + p.y) * 1.35));
        float thread = 0.032 * (noise.b + noise.r - 1.0) + 0.045 * (threads.x + threads.y);
        vec3 flax = mix(vec3(0.25, 0.36, 0.405), vec3(0.42, 0.53, 0.55), panelUv.y);
        flax *= lit * (0.87 + 0.13 * noise.r);
        vec3 dye = mix(flax + thread, vec3(0.91, 0.72, 0.47), 0.88 * hem + 0.55 * stitches);
        if (!gl_FrontFacing) dye *= 0.74;
        gl_FragColor = vec4(dye, clamp(scrim.w * (1.0 + 1.35 * thread + 0.41 * hem), 0.0, 1.0));
      }
    `,
  })
  return new Mesh(geometry, material)
}

// A selvage visible even when the flat scrim is exactly edge-on.
export function selvage(uniforms) {
  const geometry = new BufferGeometry()
  const points = []
  for (const side of [-1, 1]) {
    for (const edge of [-1, 1]) points.push(side * areas.width / 2, -areas.distance, edge * areas.height / 2)
  }
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  const material = new ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: `
      uniform vec4 scrim;
      void main() {
        vec3 p = position;
        p.y -= scrim.y;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec4 scrim;
      void main() { gl_FragColor = vec4(0.96, 0.8, 0.54, scrim.w); }
    `,
  })
  return new LineSegments(geometry, material)
}

// The thin disks stay legible through the lens as their projected area falls below a pixel.
export function motes(uniforms) {
  const geometry = new BufferGeometry()
  const points = [], inks = []
  const far = ['84d1dd', 'aedbea', 'ff9b44', 'ffde91']
  const near = ['ffc374', 'f19760', 'ace1fa', 'ffecb3']
  const sky = stream(151), room = stream(805)
  for (let i = 0; i < 34; i++) {
    const x = sky(23, 452), z = sky(-58, 161) + 0.16 * x, r = sky(2.5, 10)
    points.push(x, sky(1190, 1561), z)
    inks.push(...swatch(far[i % 4]).slice(0, 3), r)
  }
  for (let i = 0; i < 205; i++) {
    const x = room(-453, 453), y = room(-367, 475), z = room(-197, 234)
    if (x * x + y * y < 150 ** 2 || (Math.abs(x) < 101 && y < 0)) continue
    points.push(x, y, z)
    inks.push(...swatch(near[i % 4]).slice(0, 3), room(0.15, 0.63))
  }
  geometry.setAttribute('position', new Float32BufferAttribute(points, 3))
  geometry.setAttribute('fleck', new Float32BufferAttribute(inks, 4))
  const material = new ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    blending: CustomBlending, blendEquation: AddEquation, blendSrc: SrcAlphaFactor,
    blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
    vertexShader: `
      attribute vec4 fleck;
      uniform vec2 size;
      uniform vec3 optics;
      varying vec4 tint;
      void main() {
        vec4 camera = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * camera;
        float d = max(-camera.z, 8.0);
        float r = projectionMatrix[1][1] * size.y * 0.5 * fleck.w / d;
        float coc = size.x * min(optics.z, abs(1.0 - optics.x / d) * optics.y);
        float blur = 0.59 * coc;
        float disk = sqrt(r * r + blur * blur + 0.45);
        gl_PointSize = max(2.0, 2.5 * disk);
        float gain = fleck.w > 1.0 ? 1.2 : 0.59;
        tint = vec4(fleck.rgb, min(0.87, gain * (r * r + 0.24) / (disk * disk)));
      }
    `,
    fragmentShader: `
      varying vec4 tint;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        float alpha = 1.0 - smoothstep(0.22, 0.49, r);
        gl_FragColor = vec4(tint.rgb, alpha * tint.a);
      }
    `,
  })
  return new Points(geometry, material)
}

export function photographPlate(uniforms) {
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3))
  const material = new ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false,
    vertexShader: `
      varying vec2 filmUv;
      void main() {
        filmUv = position.xy * 0.5 + 0.5;
        gl_Position = vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D plate;
      uniform sampler2D tooth;
      uniform vec2 size;
      uniform vec3 optics;
      varying vec2 filmUv;

      vec3 bokeh(vec4 center, float seed) {
        float radius = center.a * size.x * optics.z;
        if (optics.y <= 0.0 || radius < 0.56) return center.rgb;
        float level = max(0.0, log2(radius * 0.42));
        vec2 direction = vec2(cos(seed), sin(seed));
        mat2 rotate = mat2(-0.737369, 0.67549, -0.67549, -0.737369);
        vec3 sum = center.rgb * center.rgb * 0.44;
        float weight = 0.44;
        for (int i = 0; i < 12; i++) {
          float reach = sqrt((float(i) + 0.5) / 12.0);
          vec2 sampleUv = filmUv + direction * reach * radius / size;
          vec4 part = textureLod(plate, sampleUv, level);
          float accept = smoothstep(center.a * 0.39, center.a * 0.93, part.a);
          // Keep glints legible in the distant window.
          float bright = max(max(part.r, part.g), part.b);
          float amount = accept * (1.0 + 1.7 * bright * bright);
          sum += part.rgb * part.rgb * amount;
          weight += amount;
          direction = rotate * direction;
        }
        return mix(center.rgb, sqrt(sum / weight), smoothstep(0.56, 1.34, radius));
      }
      void main() {
        vec4 plateColor = texture2D(plate, filmUv);
        float seed = textureLod(tooth, gl_FragCoord.xy / 256.0, 0.0).a;
        vec3 color = bokeh(plateColor, seed * 0.44);
        vec3 haze = textureLod(plate, filmUv, 4.6).rgb;
        color += 0.059 * max(haze - 0.38, vec3(0.0)) * (1.0 - color);
        vec2 rim = 2.0 * filmUv - 1.0;
        color *= 1.0 - 0.116 * dot(rim, rim);
        color += (seed - 0.5) * 0.011;
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  })
  const plate = new Mesh(geometry, material)
  plate.frustumCulled = false
  return plate
}
