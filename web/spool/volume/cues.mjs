// Both independent height cues live only in this receiver pass. A matching
// xy texel from the cached still receives two bounded, additive attenuations.
import { Mesh, PlaneGeometry, ShaderMaterial, Vector2 } from 'three'

export function cues(stage, common, table, camera, angle) {
  const contact = { value: 0 }
  const cast = { value: 0 }
  const material = new ShaderMaterial({
    uniforms: {
      ...common, table: { value: table },
      lamp: { value: new Vector2(Math.sin(angle), Math.cos(angle)) },
      lens: { value: camera.position }, contact, castHeight: cast
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      void main() { gl_Position = vec4(position.xy, 0., 1.); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D table;
      uniform vec2 lamp, size;
      uniform vec3 center, lens;
      uniform float pixels, contact, castHeight;
      void main() {
        vec4 base = texelFetch(table, ivec2(gl_FragCoord.xy), 0);
        vec2 uv = (gl_FragCoord.xy - size * .5) / (300. * pixels);
        float depth = lens.y / max(.001, lamp.x - lamp.y * uv.y);
        vec2 p = vec2(depth * uv.x, lens.z - depth * (lamp.y + lamp.x * uv.y));
        vec2 delta = p - center.xz;

        float sliver = 0.;
        if (contact >= 0.) {
          float d = length(delta) - 12.;
          float dark = 1. - smoothstep(-.31, .93, d);
          float fringe = 1. - smoothstep(.0, 2.22, d);
          sliver = (.73 * dark + .27 * fringe) * (1. - smoothstep(0., 3., contact));
        }

        float shade = 0.;
        if (castHeight >= 0.) {
          const vec2 drift = vec2(.72,.36);
          float height = clamp(dot(delta, drift) / dot(drift, drift), castHeight, castHeight + 26.);
          float offset = length(delta - height * drift) - 12.;
          float width = 1.41 + .158 * height;
          shade = (1. - smoothstep(-width, width, offset)) * (1. - .0037 * height);
        }

        // Round each darkening separately so a fractional value in one cue
        // cannot move the outermost visible pixel of the other.
        vec3 levels = 255. * base.rgb * base.a;
        vec3 foot = floor(.5 + levels * vec3(.54,.563,.61) * sliver);
        vec3 soft = floor(.5 + levels * vec3(.376,.327,.272) * shade);
        gl_FragColor = vec4(base.rgb - (foot + soft) / 255., 1.);
      }
    `
  })
  const plane = new Mesh(new PlaneGeometry(2,2), material)
  plane.frustumCulled = false
  plane.renderOrder = -1
  stage.add(plane)
  return {
    set(contactH, castH) {
      contact.value = contactH
      cast.value = castH
    },
    dispose() {
      material.dispose()
      plane.geometry.dispose()
    }
  }
}
