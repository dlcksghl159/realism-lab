// Only the bottom of the puppet can leave a legible reflection in the old
// varnish. Mirror the actual lower parts and let their detail fall away quickly.
import {
  BackSide, BufferGeometry, LinearMipmapLinearFilter, Mesh, Scene, ShaderMaterial,
  WebGLRenderTarget
} from 'three'
import { studio } from './light.mjs'

export function varnish(renderer, puppet, common) {
  const source = puppet.geometry
  // The supplied export ends with the tail, legs and shoes in one run.
  const first = source.index.array.findIndex(id =>
    source.attributes.surface.getX(id) === puppet.index.Tail)
  const geometry = new BufferGeometry()
  for (const name of ['position', 'normal', 'surface', 'paint']) {
    geometry.setAttribute(name, source.attributes[name])
  }
  geometry.setIndex(source.index)
  geometry.setDrawRange(first, source.index.count - first)
  const plate = new WebGLRenderTarget(1, 1, {
    generateMipmaps: true, minFilter: LinearMipmapLinearFilter
  })
  const scene = new Scene()
  const material = new ShaderMaterial({
    uniforms: { ...common, joints: { value: puppet.joints } },
    side: BackSide,
    vertexShader: studio + /* glsl */ `
      uniform vec3 floorUp;
      uniform mat4 joints[${puppet.joints.length}];
      attribute vec4 surface;
      attribute vec4 paint;
      varying vec4 ink;
      void main() {
        mat4 joint = joints[int(surface.x)];
        vec3 p = (joint * vec4(position, 1.)).xyz;
        vec3 n = mat3(joint) * normal;
        float h = dot(p, floorUp);
        p -= 2. * h * floorUp;
        float light = .31 + sat(dot(n, windowLight)) + .57 * sat(dot(n, northLight));
        float opacity = 1. - smoothstep(4., 24., h);
        ink = opacity * vec4(printLight(paint.rgb * light), 1.);
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec4 ink;
      void main() {
        gl_FragColor = ink;
      }
    `
  })
  const mirror = new Mesh(geometry, material)
  mirror.frustumCulled = false
  scene.add(mirror)
  function reflect(camera, width, height) {
    plate.setSize(Math.ceil(width / 3), Math.ceil(height / 3))
    renderer.setRenderTarget(plate)
    renderer.setClearAlpha(0)
    renderer.render(scene, camera)
    renderer.setClearAlpha(1)
  }
  function dispose() {
    geometry.dispose()
    plate.dispose()
    material.dispose()
  }
  return { texture: plate.texture, scene, reflect, dispose }
}
