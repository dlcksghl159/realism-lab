import {
  DoubleSide, Mesh, NearestFilter, Scene, ShaderMaterial, Vector2, WebGLRenderTarget
} from 'three'
import { form } from './form.mjs'
import { surface } from './light.mjs'
import { dress } from './tailor.mjs'

// Measure the fixed furnishings twice. The overhead view contributes crevice
// shade. The sloping view is a window projection along the same slope used
// for the travelling spool. Each texel records elevation in two bytes.
const projection = /* glsl */ `
  const vec2 windowSlope = vec2(.72, .36);
  const vec2 field = vec2(372., 260.);
  vec2 tile(vec2 p) { return (p + vec2(186., 171.)) / field; }
`

const occlusion = projection + /* glsl */ `
  uniform sampler2D overhead, raking;
  const mat2 spiral = mat2(-.737369, .67549, -.67549, -.737369);
  float elevation(sampler2D sheet, vec2 uv) {
    return dot(textureLod(sheet, uv, 0.).rg, vec2(64., 64. / 255.));
  }
  vec2 ambientAt(vec3 p, vec3 n) {
    vec2 high = tile(p.xz + n.xz * .18);
    vec2 low = tile(p.xz + n.xz * .18 + windowSlope * p.y);
    vec2 margin = abs(high - .5);
    if (max(margin.x, margin.y) > .499) return vec2(1.);
    if (abs(p.x) < 64. && p.z > -30. && p.z < 36.) return vec2(1.);
    float phi = hash(floor(gl_FragCoord.xy)) * tau;
    vec2 direction = vec2(cos(phi), sin(phi));
    float dirt = 0.;
    float top = 0.;
    float hits = 0.;
    for (int i = 0; i < 16; ++i) {
      float t = (float(i) + .44) / 16.;
      float radius = .17 + t*t * 6.2;
      vec2 delta = direction * radius;
      float peak = elevation(overhead, high + delta / field);
      float grad = -dot(n.xz, delta) / max(.27, n.y);
      float rise = peak - p.y - .116 - max(0., grad);
      dirt += sat(rise * 1.68 / radius);
      if (i < 12) {
        float roof = elevation(raking, low + 1.32 * delta / field) - p.y;
        float stroke = smoothstep(.12,.6,roof);
        top += stroke * roof;
        hits += stroke;
      }
      direction = spiral * direction;
    }
    float reach = .24 + .194 * top / max(.67, hits);
    float veil = 0.;
    float tilt = max(.18, n.y - dot(n.xz, windowSlope));
    for (int i = 0; i < 23; ++i) {
      float fraction = (float(i) + .34) / 23.;
      vec2 delta = direction * (reach * sqrt(fraction));
      float peak = elevation(raking, low + delta / field);
      float grad = -dot(n.xz, delta) / tilt;
      float rise = peak - p.y - max(0., grad);
      veil += smoothstep(.088,.35,rise);
      direction = spiral * direction;
    }
    float ao = sq(1. - .53 * dirt / 16.);
    return vec2(max(.31,ao), 1. - veil / 23.);
  }
`

export function scenery(renderer, stage, uniforms) {
  const m = form()
  dress(m)
  const geometry = m.build()
  const plan = new Scene()
  const slope = new Vector2()
  const material = new ShaderMaterial({
    side: DoubleSide,
    uniforms: { slope: { value: slope } },
    vertexShader: projection + /* glsl */ `
      uniform vec2 slope;
      varying float level;
      void main() {
        level = clamp(position.y / 64., 0., 1.);
        vec2 uv = tile(position.xz + slope * position.y);
        gl_Position = vec4(2. * uv - 1., 1. - 2. * level, 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float level;
      void main() {
        float h = level * 255.;
        gl_FragColor = vec4(floor(h) / 255., fract(h), 0., 1.);
      }
    `
  })
  const silhouette = new Mesh(geometry, material)
  silhouette.frustumCulled = false
  plan.add(silhouette)
  const map = () => new WebGLRenderTarget(1, 1, { minFilter: NearestFilter, magFilter: NearestFilter })
  const high = map()
  const low = map()
  uniforms.overhead = { value: high.texture }
  uniforms.raking = { value: low.texture }
  const art = new Mesh(geometry, surface(uniforms, occlusion))
  stage.add(art)

  function prepare(camera) {
    const scale = Math.max(3, Math.min(5, Math.ceil(uniforms.pixels.value)))
    high.setSize(372 * scale, 260 * scale)
    low.setSize(372 * scale, 260 * scale)
    slope.set(0, 0)
    renderer.setRenderTarget(high)
    renderer.render(plan, camera)
    slope.set(.72, .36)
    renderer.setRenderTarget(low)
    renderer.render(plan, camera)
  }

  function release() {
    high.dispose()
    low.dispose()
  }
  function dispose() {
    release()
    geometry.dispose()
    material.dispose()
    art.material.dispose()
  }
  return { occlusion, prepare, release, dispose }
}
