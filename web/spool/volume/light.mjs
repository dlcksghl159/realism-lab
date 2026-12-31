import { DoubleSide, ShaderMaterial } from 'three'
import { finish } from './form.mjs'

export const light = /* glsl */ `
  uniform sampler2D grain;
  uniform vec2 size;
  uniform float pixels;
  const float tau = 6.283185307;
  const vec3 sun = vec3(-.561, .779, -.280);
  const vec3 card = vec3(-.522, .465, .715);
  const vec3 sky = vec3(.801, .464, .378);
  const vec3 warm = vec3(1., .829, .65);
  const vec3 cool = vec3(.54, .719, 1.);
  float sat(float v) { return clamp(v, 0., 1.); }
  float sq(float v) { return v * v; }
  float bell(float t) { return exp2(-t * t); }
  float hash(vec2 p) {
    vec3 q = fract(p.xyx * vec3(.1091, .1183, .0937));
    q += dot(q, q.yzx + 23.881);
    return fract((q.x + q.z) * q.y);
  }
  float line(float distanceToLine, float radius) {
    float f = max(.001, .58 * fwidth(distanceToLine));
    return (1. - smoothstep(radius - f, radius + f, abs(distanceToLine))) * min(1., radius / f);
  }
  vec3 film(vec3 radiance) {
    vec3 c = max(vec3(0.), radiance);
    vec3 shoulder = max(c - .623, vec3(0.));
    c = min(c, vec3(.623)) + .377 * (1. - exp(-2.65 * shoulder));
    vec3 ink = pow(c + .001, vec3(.466));
    return min(vec3(1.), ink + vec3(.007, .016, .026) * (1. - ink) * (1. - ink));
  }
  vec3 skylight(vec3 n, float ao, float visibility) {
    float spot = sat(dot(n, sun) * .89 + .11);
    float soft = sat(dot(n, card) * .81 + .19);
    float rim = sat(dot(n, sky) * .81 + .19);
    vec3 bounce = mix(vec3(.204,.084,.034), vec3(.138,.162,.216), .5 + .5 * n.y);
    return ao * (bounce + soft * vec3(.537,.471,.399) + rim * .548 * cool
      + spot * 1.38 * warm * visibility);
  }
  // A broad oval of task light, crossed by the shadow of a narrow mullion.
  float pool(vec2 p) {
    vec2 distance = (p + vec2(17.,10.)) / vec2(98.,67.);
    float spot = exp2(-dot(distance, distance) * 1.14);
    float sash = p.x - p.y * .52;
    float light = smoothstep(-92.,-71.,sash) * (1. - smoothstep(18.,55.,sash));
    float beam = .97 - .26 * bell((sash + 37.) / 6.) - .16 * bell((sash - 2.) / 5.);
    return .284 + .411 * spot + .31 * light * beam + .183 * bell((sash - 49.) / 26.);
  }
  float lobe(vec3 h, vec3 r, float focus) {
    return exp2((dot(h,r) - 1.) * focus);
  }
  float pane(vec3 reflected, vec3 direction, vec2 spread, float softness) {
    vec3 across = normalize(vec3(direction.z, 0., -direction.x));
    vec3 vertical = cross(direction, across);
    vec2 uv = abs(vec2(dot(reflected, across), dot(reflected, vertical)));
    vec2 mask = smoothstep(spread - softness, spread + softness, uv);
    return (1. - mask.x) * (1. - mask.y) * smoothstep(.57, .82, dot(reflected, direction));
  }
  vec3 windows(vec3 r, float blur) {
    return warm * 4.6 * pane(r, sun, vec2(.39,.209), blur)
      + vec3(1.,.92,.87) * 2.8 * pane(r, card, vec2(.119,.237), blur)
      + cool * 3.3 * pane(r, sky, vec2(.138,.373), blur);
  }
  vec3 metal(vec3 pigment, vec3 n, vec3 eye, float blur) {
    vec3 r = reflect(-eye, n);
    float edge = pow(1. - sat(dot(eye,n)), 3.);
    vec3 room = mix(vec3(.29,.143,.061), vec3(.157,.262,.453), smoothstep(.09,.39,r.y));
    room *= .45 + .55 * smoothstep(.08,.54,abs(r.y));
    room += warm * 1.16 * lobe(sun, r, 7.) + cool * .81 * lobe(sky, r, 9.);
    room += vec3(.93,.81,.72) * lobe(card, r, 12.);
    room += windows(r, blur) * 1.8;
    room += warm * 2.34 * pane(r, normalize(vec3(.036,.619,-.781)), vec2(.127,.24), blur);
    return mix(pigment, vec3(.91,.87,.81), .83 * edge) * room;
  }
`

const vertex = /* glsl */ `
  attribute vec4 detail;
  attribute vec4 swatch;
  varying vec3 world, n;
  varying vec4 fiber, paint;
  void main() {
    world = (modelMatrix * vec4(position,1.)).xyz;
    n = mat3(modelMatrix) * normal;
    paint = swatch;
    fiber = detail;
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
  }
`

const fragment = /* glsl */ `
  uniform vec3 center;
  varying vec3 world, n;
  varying vec4 fiber, paint;

  // Silk gives a broad highlight across several wraps and much finer glints
  // across the round sections. As a wrap gets smaller than a pixel the second
  // component yields to its mean so the moving spool keeps a continuous edge.
  vec3 wound(vec3 base, vec3 normalAtPoint, vec3 eye, int kind) {
    vec3 axis = world - center;
    vec2 rim = normalize(axis.xz);
    vec3 tangent = vec3(-rim.y, 0., rim.x);
    bool top = kind == ${finish.top};
    bool stray = kind == ${finish.silk};
    vec3 normal = top ? vec3(0., 1., 0.) : vec3(rim.x, 0., rim.y);
    float footprint = fwidth(fiber.w);
    float detail = stray ? .76 : 1. - smoothstep(.21, .82, footprint);
    vec3 across = normalize(mix(normal, normalAtPoint, .72 * detail));
    float h = top ? length(axis.xz) : axis.y;
    float a = atan(fiber.z, fiber.x) / tau;
    vec4 flecks = texture2D(grain, vec2(a * 2., h / 8.7)) - .5;
    float tuft = sin(fiber.w * tau - .72) * detail;
    float ridge = (1. - smoothstep(.91,2.26,footprint)) *
      (.21 * sin(fiber.w * 1.74 + .22 * sin(tau * a)) + .079 * sin(fiber.w * 2.81));
    float groove = pow(1. - sin(fract(fiber.w) * 3.141593), 1.16);
    float shade = stray ? .92 : (1. + ridge) * (1. - detail * .61 * groove);
    float root = smoothstep(2.17, 3.28, axis.y);
    float cheek = top ? smoothstep(8.46, 9.53, h) : 1.;
    float overhang = top ? smoothstep(7.81, 9.21,
      length(axis.xz - vec2(.72,.36) * (26. - axis.y))) : 1.;
    vec3 color = base * (1. + .38 * flecks.r + .231 * flecks.a + .218 * tuft);
    vec3 edge = normalize(vec3(-.93, .16, -.325));
    float front = sat(dot(normal, eye));
    float rimLight = sat(dot(normal, edge));
    float scatter = sq(1. - front);
    vec3 light = skylight(across, .646, overhang);
    light += .44 * warm * rimLight;
    vec3 key = normalize(eye + card);
    vec3 fill = normalize(eye + sky);
    float left = exp2(-72. * sq(dot(tangent, key))) * sat(dot(across, key));
    float right = exp2(-41. * sq(dot(tangent, fill))) * sat(dot(across, fill));
    float sheen = left + .41 * right + .28 * scatter + .49 * rimLight * scatter;
    float glint = .83 + 1.17 * flecks.b + .61 * tuft;
    float peak = exp2(-255. * sq(dot(tangent, key))) * sat(dot(across, key));
    color = color * light + vec3(.172,.456,.364) * sheen * .47 * glint;
    color += vec3(.463,.787,.66) * peak * .149 * max(.03,glint);
    color += vec3(.119,.286,.259) * .096 * scatter;
    color *= shade;
    color *= (.46 + .54 * root) * (.49 + .51 * cheek) * (.72 + .28 * overhang);
    return color;
  }

  void main() {
    vec3 face = normalize(n);
    vec3 eye = normalize(cameraPosition - world);
    vec3 r = reflect(-eye, face);
    int kind = int(paint.a + .5);
    vec3 pigment = paint.rgb;
    float edge = sq(1. - sat(dot(eye, face)));
    vec2 uv = vec2(fiber.x + fiber.z * .293, fiber.y + fiber.z * .691);
    vec4 dye = texture2D(grain, uv / 13.6) - .5;
    float metalPart = 0.;
    float rough = .48;
    float gloss = .18;
    vec3 fluff = vec3(0.);
    vec2 contact = vec2(1.);
    #ifndef MOVING
      contact = ambientAt(world, face);
      contact.x *= (.58 + .42 * pool(world.xz)) * (.78 + .22 * contact.y);
    #else
      if (kind == ${finish.side} || kind == ${finish.top} || kind == ${finish.silk}) {
        gl_FragColor = vec4(film(wound(pigment, face, eye, kind)), 1.);
        return;
      }
    #endif
    if (kind == ${finish.wood}) {
      float endGrain = length(fiber.xz) + .153 * dye.r;
      float streak = sin(7.91 * endGrain + .81 * fiber.y);
      float lineWork = sin(35.27 * fiber.y + 1.62 * dye.r);
      pigment *= .67 * (1. + .58 * dye.r + .241 * dye.a + .088 * streak + .064 * lineWork);
      gloss = .61;
      rough = .41;
    } else if (kind == ${finish.paper}) {
      pigment *= vec3(.715,.671,.629) * (1. + .129 * dye.r + .16 * dye.g + .064 * dye.b);
      #ifdef MOVING
        float radius = length(fiber.xz);
        vec3 letterpress = vec3(.23455,.03955,.02122);
        pigment = mix(pigment, letterpress, line(radius - 6.3, .115));
        pigment *= .91 + .09 * smoothstep(2.26, 2.71, radius);
      #endif
      gloss = .026;
    } else if (kind == ${finish.ribbon} || kind == ${finish.cloth} || kind == ${finish.felt}) {
      vec2 weave = (kind == ${finish.felt} ? uv : fiber.xz) * vec2(2.161,2.553);
      vec2 scale = fwidth(weave);
      float resolved = 1. - smoothstep(.27,.77,max(scale.x,scale.y));
      float twill = sin(tau * weave.x) * sin(tau * weave.y)
        + .61 * sin(tau * (.51 * weave.x - weave.y));
      pigment *= 1. + .77 * dye.r + 1.08 * dye.g + .183 * dye.b + .151 * twill * resolved;
      fluff = sqrt(pigment) * (.028 + .215 * edge);
      rough = .73;
      gloss = kind == ${finish.ribbon} ? .31 : .094;
    } else if (kind == ${finish.brass} || kind == ${finish.steel}) {
      rough = kind == ${finish.brass} ? .233 : .18;
      metalPart = .83;
      pigment *= 1. + .41 * dye.r + .22 * dye.g;
      if (kind == ${finish.steel}) {
        vec2 brush = fiber.xz / vec2(61., 2.19);
        pigment *= .97 + .26 * (texture2D(grain, brush).r - .5);
      }
    } else if (kind == ${finish.enamel} || kind == ${finish.pearl}) {
      gloss = 1.16;
      rough = .24;
      pigment *= 1. + .31 * dye.r;
      if (kind == ${finish.pearl}) {
        pigment += vec3(.006, .016, .034) * sin(fiber.x * .86 + fiber.z + dye.r * 5.2);
        pigment += edge * vec3(.086, .123, .17);
      }
    } else if (kind == ${finish.cord}) {
      pigment *= .93 + .48 * dye.r + .39 * dye.g;
      fluff = sqrt(pigment) * (.021 + .119 * edge);
      gloss = .126;
    } else {
      gloss = .105;
    }
    vec3 light = skylight(face, contact.x, contact.y);
    vec3 shine = windows(r, .074 + .46 * rough);
    vec3 glossLight = shine * .094 + lobe(r, sun, 14.) * .12 * warm
      + lobe(r, sky, 15.) * .16 * cool + lobe(r, card, 17.) * vec3(.15);
    vec3 result = light * (pigment + fluff)
      + glossLight * gloss * (.83 + .87 * edge) * contact.x;
    if (kind == ${finish.felt}) {
      result += vec3(.52,.21,.084) * edge * sat(dot(face,sun) + .24) * contact.y;
    }
    if (kind == ${finish.enamel} || kind == ${finish.pearl}) {
      result += windows(r,.09) * contact.x * .316;
    }
    if (metalPart > 0.) {
      result = mix(result, metal(pigment, face, eye, rough) * contact.x, metalPart);
      if (kind == ${finish.steel}) {
        float streaks = bell((world.x + .42 * world.z - 27.) / 4.6)
          + .54 * bell((world.x + .42 * world.z - 39.) / 3.1);
        result *= .78 + .66 * streaks;
      }
    }
    #ifdef MOVING
      gl_FragColor = vec4(film(result), 1.);
    #else
      gl_FragColor = vec4(film(result), 0.);
    #endif
  }
`

export function surface(uniforms, shade = '') {
  return new ShaderMaterial({
    uniforms,
    defines: shade ? {} : { MOVING: 1 },
    side: DoubleSide,
    vertexShader: vertex,
    fragmentShader: light + shade + fragment
  })
}
