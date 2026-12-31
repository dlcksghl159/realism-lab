import {
  LinearMipmapLinearFilter, Mesh, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderTarget
} from 'three'
import { bench } from './bench.mjs'
import { scenery } from './scenery.mjs'

// The whole workbench is independent of the movable spool. A fourth channel
// identifies the flat receivers. Finish all lens filtering before either test
// shadow enters the picture, so no highlight or blur elsewhere can change.
export function workbench(renderer, uniforms) {
  const stage = new Scene()
  const props = scenery(renderer, stage, uniforms)
  const table = bench(uniforms, props.occlusion)
  stage.add(table)
  const plate = new WebGLRenderTarget(1, 1, {
    samples: 4, generateMipmaps: true, minFilter: LinearMipmapLinearFilter
  })
  const resolved = new WebGLRenderTarget(1, 1, { depthBuffer: false })
  const lens = new Scene()
  const material = new ShaderMaterial({
    uniforms: { ...uniforms, raw: { value: plate.texture } },
    depthTest: false, depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 image;
      void main() {
        image = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D raw;
      uniform vec2 size;
      uniform float pixels;
      varying vec2 image;
      void main() {
        vec4 recorded = textureLod(raw, image, 0.);
        vec2 uv = abs(image - .5);
        float rim = smoothstep(.073,.49, dot(uv,uv));
        float field = smoothstep(20.,60.,uv.y * size.y / pixels)
          + .272 * smoothstep(.34,.51,uv.x);
        float radius = min(10., pixels * field * .384);
        vec3 color = recorded.rgb;
        if (radius > .51) {
          vec3 sum = vec3(0.);
          vec2 spoke = vec2(.89,.455);
          const mat2 spiral = mat2(-.737369, .67549, -.67549, -.737369);
          float mip = max(0., log2(radius * .475));
          for (int i = 0; i < 16; i++) {
            vec2 off = radius * sqrt((float(i) + .46) / 16.) * spoke / size;
            vec3 pigment = textureLod(raw, image + off, mip).rgb;
            sum += pigment * pigment;
            spoke = spiral * spoke;
          }
          color = mix(color, sqrt(sum / 16.), smoothstep(.51,1.64,radius));
        }
        color *= 1. - rim * vec3(.39,.34,.271);
        float dust = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715))));
        gl_FragColor = vec4(color + .017 * (dust - .5), recorded.a);
      }
    `
  })
  const restore = new Mesh(new PlaneGeometry(2,2), material)
  restore.frustumCulled = false
  lens.add(restore)

  function photograph(camera, width, height) {
    props.prepare(camera)
    plate.setSize(width, height)
    resolved.setSize(width, height)
    renderer.setRenderTarget(plate)
    renderer.render(stage, camera)
    props.release()
    renderer.setRenderTarget(resolved)
    renderer.render(lens, camera)
    renderer.setRenderTarget(null)
    plate.dispose()
  }

  function dispose() {
    props.dispose()
    table.geometry.dispose()
    table.material.dispose()
    plate.dispose()
    resolved.dispose()
    restore.geometry.dispose()
    material.dispose()
  }
  return { photograph, texture: resolved.texture, dispose }
}
