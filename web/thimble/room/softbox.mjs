// A view from the high window. Blocker depth is linear in mm. The radius
// of the filter grows with the distance between a receiver and its blocker.
import {
  LinearFilter, Matrix4, Mesh, OrthographicCamera, Scene, ShaderMaterial, Vector3,
  WebGLRenderTarget
} from 'three'

const span = 152
const depth = 160

export const castLight = /* glsl */ `
  uniform mat4 fromWindow;
  uniform sampler2D caster;
  const float widthMm = ${span}.;
  const float depthMm = ${depth}.;
  const mat2 spread = mat2(-.737369, .67549, -.67549, -.737369);

  float separation(vec3 center, vec2 slope, vec2 offset) {
    vec2 uv = center.xy + offset / widthMm;
    vec3 packedLight = texture2D(caster, uv).rgb;
    float z = center.z * depthMm + dot(slope, offset);
    return z * packedLight.b - dot(packedLight.rg, vec2(depthMm, depthMm / 255.));
  }
  float penumbra(vec3 p, vec3 n, float broad) {
    if (fast) return 1.;
    vec3 q = (fromWindow * vec4(p, 1.)).xyz * .5 + .5;
    vec3 gridNormal = (fromWindow * vec4(n, 0.)).xyz;
    vec2 slope = gridNormal.xy * widthMm / max(.76, -gridNormal.z * depthMm);
    float here = separation(q, slope, vec2(0.));
    float stepOut = 1.26 + broad * 5.1;
    float avg = max(here, 0.);
    avg += max(0., separation(q, slope, vec2(stepOut, 0.)));
    avg += max(0., separation(q, slope, vec2(-stepOut, 0.)));
    avg += max(0., separation(q, slope, vec2(0., stepOut)));
    avg += max(0., separation(q, slope, vec2(0., -stepOut)));
    float radius = .36 + min(3.05 + broad * 12., avg * .049);
    float bias = .087 + .14 * length(slope) + .061 * radius;
    float light = smoothstep(bias, bias + .42, here);
    vec2 point = vec2(radius, 0.);
    for (int i = 0; i < 15; i++) {
      vec2 off = point * sqrt((float(i) + .83) / 15.);
      float distanceToLight = separation(q, slope, off);
      light += smoothstep(bias, bias + .42 + .51 * radius, distanceToLight);
      point = spread * point;
    }
    return 1. - light / 16.;
  }
`

export function windowPass(renderer, puppet) {
  const plate = new WebGLRenderTarget(768, 768, {
    minFilter: LinearFilter, magFilter: LinearFilter
  })
  const scene = new Scene()
  const camera = new OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 12, 12 + depth)
  const transform = new Matrix4()
  const light = new Vector3(.412, .662, .626).normalize()
  const material = new ShaderMaterial({
    uniforms: { joints: { value: puppet.joints } },
    vertexShader: /* glsl */ `
      uniform mat4 joints[${puppet.joints.length}];
      attribute vec4 surface;
      void main() {
        vec4 at = joints[int(surface.x)] * vec4(position, 1.);
        gl_Position = projectionMatrix * viewMatrix * at;
      }
    `,
    fragmentShader: /* glsl */ `
      void main() {
        float depth = gl_FragCoord.z * 255.;
        gl_FragColor = vec4(floor(depth) / 255., fract(depth), 1., 1.);
      }
    `
  })
  const mesh = new Mesh(puppet.geometry, material)
  mesh.frustumCulled = false
  scene.add(mesh)

  function cast() {
    const center = puppet.point('Motion', 0, 45, 0)
    camera.position.copy(center).addScaledVector(light, 92)
    camera.lookAt(center)
    camera.updateMatrixWorld()
    transform.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    renderer.setRenderTarget(plate)
    renderer.render(scene, camera)
  }

  function dispose() {
    plate.dispose()
    material.dispose()
  }

  return {
    uniforms: { fromWindow: { value: transform }, caster: { value: plate.texture } },
    scene, cast, dispose
  }
}
