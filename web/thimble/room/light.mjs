// Linear light until the camera curve. Work in world millimetres so the same
// lights, contact cues and focus plane hold throughout a camera move.
import {
  LinearMipmapLinearFilter, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector2,
  Vector4, WebGLRenderTarget
} from 'three'

export const studio = /* glsl */ `
  const vec3 windowLight = vec3(.412, .662, .626);
  const vec3 backLight = vec3(-.593, .655, -.468);
  const vec3 northLight = vec3(-.837, .301, .457);
  const vec3 honey = vec3(1., .69, .38);
  const vec3 sky = vec3(.46, .68, 1.);
  uniform vec4 plane;
  uniform vec2 frameSize;
  uniform float lens;
  uniform bool fast;
  uniform vec3 lampA, lampB;

  float sat(float x) { return clamp(x, 0., 1.); }
  float sq(float x) { return x * x; }
  float noiseAt(vec2 p) {
    vec3 q = fract(p.xyx * vec3(.1137, .1033, .0973));
    q += dot(q, q.yzx + 19.19);
    return fract((q.x + q.y) * q.z);
  }
  vec3 viewer(vec3 p) {
    return isOrthographic ? plane.xyz : normalize(cameraPosition - p);
  }
  float defocus(vec3 p) {
    float d = dot(p, plane.xyz) - plane.w;
    if (isOrthographic) return smoothstep(70., 185., abs(d));
    return smoothstep(21., 160., abs(d) * lens * (d > 0. ? 1.08 : 1.));
  }
  float haze(vec3 p, vec3 v, vec3 source, float radius) {
    vec3 d = source - p;
    float t = clamp(dot(d, v), 0., max(0., dot(cameraPosition - p, v)));
    d -= t * v;
    return exp2(-dot(d,d) / (radius * radius));
  }
  vec3 air(vec3 color, vec3 p) {
    vec3 v = viewer(p);
    float a = haze(p, v, lampA, 76.);
    float b = haze(p, v, lampB, 76.);
    float light = max(a, b);
    vec3 honeyFog = vec3(.23, .123, .041) * (light * .57 + light * light);
    float sunrise = haze(p, v, vec3(-495., 106., -689.), 205.);
    // Look through a layer of airborne lint in front of the far window.
    float t = (-266. - p.z) / max(.13, v.z);
    vec2 dust = (p + v * t).xy;
    float ray = dust.x + dust.y * 1.42 + 152.;
    float path = smoothstep(-36., 54., t) * smoothstep(.19, .63, v.z)
      * (1. - smoothstep(0., 227., abs(dust.x + 244.)));
    float shaft = exp2(-sq(ray / 94.)) * (.23 + .68 * smoothstep(-.63, .74, cos(ray * .077)));
    vec3 glow = honeyFog + sunrise * vec3(.11, .063, .019)
      + path * shaft * vec3(.164, .097, .038);
    return color + (1. - color * .68) * glow;
  }
  vec3 printLight(vec3 color) {
    vec3 x = max(vec3(0.), color * .71);
    vec3 shoulder = (x * (2.28 * x + .091)) / (x * (2.22 * x + .55) + .182);
    return sqrt(clamp(shoulder, .0012, 1.));
  }
  float beam(vec3 r, vec3 light, float sharp) {
    return exp2((dot(r, light) - 1.) * sharp);
  }

  // Reflection of the high sash, the narrow light card and the north window.
  // A rectangular highlight reads quite differently on a glass bead and brass.
  float pane(vec3 r, vec3 light, vec2 halfSize, float soft) {
    vec3 h = normalize(vec3(-light.z, 0., light.x));
    vec2 uv = abs(vec2(dot(r, h), dot(r, cross(h, light))));
    vec2 edge = smoothstep(halfSize - soft, halfSize + soft, uv);
    return (1. - edge.x) * (1. - edge.y) * smoothstep(.5, .7, dot(r, light));
  }
  vec3 glints(vec3 r, float blur) {
    float high = pane(r, windowLight, vec2(.34, .2), blur);
    float card = pane(r, vec3(.347, .146, .926), vec2(.062, .133), blur);
    float cool = pane(r, northLight, vec2(.247, .36), blur);
    float west = pane(r, backLight, vec2(.24, .28), blur);
    return (vec3(1., .92, .76) * (4.2 * high + 2.4 * card) +
      2.4 * cool * sky + 5. * west * honey);
  }
  vec3 brass(vec3 paint, vec3 r, float rough, float edge, float shadow) {
    float up = smoothstep(-.3, .32, r.y);
    vec3 reflected = mix(honey * .39, vec3(.24, .36, .47), up);
    reflected *= .34 + .66 * smoothstep(.0, .36, abs(r.y));
    reflected += beam(r, windowLight, 8.) * vec3(1.2, 1.1, .86);
    reflected += beam(r, backLight, 10.) * honey * 2.6;
    reflected += beam(r, northLight, 7.) * sky * 2.3;
    reflected += glints(r, .016 + rough * .44) * 1.65;
    return (paint + (1. - paint) * .71 * edge) * reflected * shadow;
  }
`

export function createLens(renderer) {
  const scene = new Scene()
  const buffer = new WebGLRenderTarget(1, 1, {
    samples: 4,
    minFilter: LinearMipmapLinearFilter,
    generateMipmaps: true
  })
  const uniforms = {
    plane: { value: new Vector4() },
    frameSize: { value: new Vector2() },
    lens: { value: 1 },
    fast: { value: false }
  }
  const material = new ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: { ...uniforms, plate: { value: buffer.texture } },
    vertexShader: /* glsl */ `
      varying vec2 st;
      void main() {
        st = uv;
        gl_Position = vec4(position.xy, 0., 1.);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D plate;
      uniform vec2 frameSize;
      uniform bool fast;
      varying vec2 st;

      // A glint can cross a whole stitch in a fraction of a pixel. Share only
      // the most isolated highlights with neighbours, keeping wool texture.
      vec3 fineDetail(vec3 center) {
        vec2 offset = .5 / frameSize;
        vec3 average = .25 * (
          textureLod(plate, st + offset, 0.).rgb +
          textureLod(plate, st - offset, 0.).rgb +
          textureLod(plate, st + vec2(offset.x, -offset.y), 0.).rgb +
          textureLod(plate, st + vec2(-offset.x, offset.y), 0.).rgb
        );
        float spike = smoothstep(.044, .29, length(center - average));
        float amount = fast ? (.17 + .52 * spike) : (.057 + .39 * spike);
        return mix(center, average, amount);
      }

      vec3 quickBlur(float radius) {
        float mip = max(0., log2(radius * .86));
        vec2 p = vec2(.569, .193) * radius / frameSize;
        vec2 q = vec2(-.193, .569) * radius / frameSize;
        vec4 a = textureLod(plate, st + p, mip);
        vec4 b = textureLod(plate, st - p, mip);
        vec4 c = textureLod(plate, st + q, mip);
        vec4 d = textureLod(plate, st - q, mip);
        return (a.rgb * a.a + b.rgb * b.a + c.rgb * c.a + d.rgb * d.a)
          / max(.01, a.a + b.a + c.a + d.a);
      }

      // The alpha of the plate holds blur diameter. Keep a whisker or a boot
      // from leaking far out into a soft background. Bright glints keep weight.
      vec3 soften(vec4 middle, float radius) {
        if (radius < .57) return middle.rgb;
        float mip = max(0., log2(radius * .54));
        vec3 sum = middle.rgb * middle.rgb * .18;
        float weights = .18;
        vec2 stepUV = radius / frameSize;
        float arc = 6.283 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)) * 52.982);
        vec2 spoke = vec2(cos(arc), sin(arc));
        const mat2 spiral = mat2(-.737369, .67549, -.67549, -.737369);
        for (int i = 0; i < 17; i++) {
          vec2 p = st + stepUV * spoke * sqrt((float(i) + .65) / 17.);
          vec4 sampleColor = textureLod(plate, p, mip);
          float highlight = dot(sampleColor.rgb, vec3(.26, .56, .18));
          float w = smoothstep(middle.a * .41, middle.a * .97, sampleColor.a)
            * (1. + highlight * highlight * highlight * 2.6);
          sum += w * sampleColor.rgb * sampleColor.rgb;
          weights += w;
          spoke = spiral * spoke;
        }
        return mix(middle.rgb, sqrt(sum / weights), smoothstep(.57, 1.71, radius));
      }
      void main() {
        vec4 middle = textureLod(plate, st, 0.);
        float radius = middle.a * frameSize.y * .018;
        if (radius < 1.72) middle.rgb = fineDetail(middle.rgb);
        vec3 result;
        if (radius < .63) {
          result = middle.rgb;
        } else if (fast) {
          result = mix(middle.rgb, quickBlur(radius), smoothstep(.63, 1.57, radius));
        } else {
          result = soften(middle, radius);
        }
        if (!fast) {
          vec3 mist = textureLod(plate, st, max(1., log2(frameSize.y) - 4.1)).rgb;
          float glow = smoothstep(.47, .91, dot(mist, vec3(.37, .48, .15)));
          result += glow * vec3(.102, .077, .051);
        }
        vec2 delta = st - vec2(.5, .55);
        float lift = smoothstep(.018, .52, dot(delta, delta));
        result *= 1. - vec3(.185, .146, .114) * lift;
        result += vec3(.006, .018, .032) * (1. - result) * (1. - result);
        result *= vec3(1.026, 1.005, .993);
        result = mix(result, vec3(dot(result, vec3(.3,.52,.18))), .038);
        float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
        gl_FragColor = vec4(result + .007 * (grain - .5), 1.);
      }
    `
  })
  const screen = new Mesh(new PlaneGeometry(2, 2), material)
  screen.frustumCulled = false
  scene.add(screen)

  // Ask the driver to prepare the passes together while the caller still has
  // its loading view. Intermediate passes use the linear render target.
  async function prepare(camera, passes) {
    if (!renderer.extensions.has('KHR_parallel_shader_compile')) return
    renderer.setRenderTarget(buffer)
    const programs = passes.map(pass => renderer.compileAsync(pass, camera))
    renderer.setRenderTarget(null)
    programs.push(renderer.compileAsync(scene, camera))
    await Promise.all(programs)
  }

  function expose(stage, camera, center, direction, width, height, zoom, fast) {
    const samples = fast ? 0 : 4
    if (samples !== buffer.samples) {
      buffer.samples = samples
      buffer.dispose()
    }
    if (renderer.domElement.width !== width || renderer.domElement.height !== height) {
      renderer.setSize(width, height, false)
    }
    buffer.setSize(width, height)
    uniforms.frameSize.value.set(width, height)
    uniforms.plane.value.set(direction.x, direction.y, direction.z, center.dot(direction))
    uniforms.fast.value = fast
    uniforms.lens.value = Math.min(1.66, Math.max(.78, Math.sqrt(zoom)))
    renderer.setRenderTarget(buffer)
    renderer.render(stage, camera)
    renderer.setRenderTarget(null)
    renderer.render(scene, camera)
  }
  function dispose() {
    buffer.dispose()
    material.dispose()
    screen.geometry.dispose()
  }
  return { prepare, expose, uniforms, dispose }
}
