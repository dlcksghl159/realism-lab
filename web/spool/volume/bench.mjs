import { Mesh, PlaneGeometry, ShaderMaterial } from 'three'
import { light } from './light.mjs'

const top = /* glsl */ `
  varying vec3 world;
  const vec3 enamel = vec3(.0319, .1301, .1248);
  const vec3 gold = vec3(.5395, .2502, .0561);

  float ink(float d) {
    float w = max(.002, fwidth(d) * .54);
    return 1. - smoothstep(-w, w, d);
  }

  // The two leaf sprays occupy the same band as in the overhead drawing.
  // A diamond ends each sprig, a circular stud closes each side.
  vec2 gilding(vec2 local, float r) {
    vec2 p = abs(local);
    float arc = atan(p.x, max(.001, p.y)) * 14.74;
    float y = r - 14.74;
    float stem = line(y, .058) * (1. - smoothstep(18., 19., arc));
    float u = mod(arc - .74, 2.46) - 1.23;
    vec2 leaf = vec2(u, abs(y) - .55);
    leaf = mat2(.882, -.471, .471, .882) * leaf;
    float blade = abs(leaf.y) + .29 * sq(leaf.x) - .31;
    float veins = 1. - .69 * line(leaf.y, .054);
    float sprigs = ink(blade) * veins * smoothstep(.65, .93, arc)
      * (1. - smoothstep(19.38, 19.76, arc));
    vec2 stud = p - vec2(14.74, 0.);
    float circle = length(stud);
    float accent = line(circle - 1.05, .104) + ink(circle - .41);
    float diamond = ink(1.45 * p.x + abs(p.y - 14.74) - 1.63);
    diamond *= 1. - ink(length(p - vec2(0.,14.74)) - .347);
    float dots = ink(length(stud - vec2(-.21,2.41)) - .19)
      + ink(length(stud - vec2(-.6,4.32)) - .32);
    float trace = line(r - 12.4, .112) + .73 * line(r - 17.38, .097);
    return vec2(sat(sprigs + stem + dots), sat(trace + accent + diamond));
  }

  vec3 plate(vec2 p, vec3 eye, vec4 fiber, float exposure) {
    float r = length(p);
    float a = atan(p.y,p.x);
    vec3 radial = vec3(p.x,0.,p.y) / max(.01,r);
    vec3 up = vec3(0.,1.,0.);
    float tooling = sin(20.83 * r + fiber.r * .4);
    float glint = .54 + .46 * cos(a * 2. - 1.23);
    float flare = pow(abs(cos(a - .68)), 17.) + .36 * pow(abs(cos(a + 1.18)), 46.);
    float bullseye = ink(r - 3.) - ink(r - 2.3);
    float bevel = bell((r - 20.79) / .153) - .74 * bell((r - 18.54) / .176);
    bevel += .66 * bell((r - 2.91) / .071) - .59 * bell((r - 2.39) / .086);
    vec3 n = normalize(up + radial * bevel * .86);
    vec3 brass = metal(gold, n, eye, .214) * .49
      + gold * (glint * .95 + .105 + 1.32 * flare) + warm * .171 * flare;
    float rolled = line(r - 20.45,.084) + line(r - 18.93,.071);
    float teeth = length(vec2((fract(a * 120. / tau + .5) - .5) * .99, r - 19.69));
    brass *= .93 + .22 * fiber.r + .22 * fiber.g + tooling * .081;
    brass *= 1. - .31 * bell((r - 18.92) / .39);
    brass *= 1. - .55 * rolled - .39 * ink(teeth - .107);
    brass += warm * (.25 * line(r - 20.84, .096) + .192 * line(r - 18.59, .086));

    // Four flush slotted heads. The bevel is entirely optical. A ray that
    // strikes a plate at y = 0 still lands at y = 0 inside every engraving.
    vec2 screw = abs(p.x) > abs(p.y)
      ? vec2(p.x - 19.6 * sign(p.x), p.y)
      : vec2(p.x, p.y - 19.6 * sign(p.y));
    float d = length(screw);
    vec3 head = normalize(vec3(screw.x, .96, screw.y));
    float slot = dot(screw, abs(p.x) > abs(p.y) ? vec2(.42,.91) : vec2(.96,-.28));
    vec3 nail = .54 * metal(gold, head, eye, .21) + gold * .61;
    nail *= 1. - .89 * line(slot, .107);
    brass = mix(brass, nail, ink(d - .75));
    brass *= 1. - .79 * line(d - .816, .083);

    vec3 lacquer = enamel * (.57 + .33 * sat(1. - r / 14.) + .43 * fiber.r
      + .23 * fiber.g + .062 * tooling);
    float reflected = .5 + .5 * cos(a - 1.3);
    lacquer += vec3(.015,.024,.031) * reflected;
    lacquer += vec3(.024,.037,.045) * bell((p.x - .386 * p.y + 8.1) / 4.9);
    lacquer *= 1. - .37 * line(r - 12.02,.136) - .39 * line(r - 17.98,.171);
    lacquer *= 1. - .46 * line(r - 3.07,.084);
    vec2 marks = gilding(p,r);
    lacquer = mix(lacquer, gold * (.65 + .38 * glint), marks.x * .93);
    lacquer = mix(lacquer, gold * (1.08 + .32 * glint), marks.y);
    lacquer = mix(lacquer, enamel * .43, ink(r - 2.34));
    lacquer = mix(lacquer, brass + .21 * gold, sat(bullseye));
    vec3 finish = mix(lacquer, brass, ink(18.35 - r));
    finish *= 1. - .41 * line(r - 18.31,.105);
    return finish * exposure;
  }

  float hairline(vec2 p, vec2 direction) {
    vec2 q = mat2(direction.x, direction.y, -direction.y,direction.x) * p / vec2(14.,7.);
    float code = hash(floor(q));
    vec2 center = fract(q) - .5;
    float fade = (1. - smoothstep(.072, .37, abs(center.x))) * (code - .59);
    float distance = 7. * (center.y + code * .58 - .29) + code * .41 * center.x;
    return fade * line(distance,.046);
  }
  vec3 boards(vec2 p, vec3 eye, vec4 wood, float exposure) {
    float panel = floor((p.y + 31.) / 62.);
    float cut = mod(p.y + 31.,62.);
    vec2 grainUV = (p + vec2(17.21 * panel, 3.17 * panel)) / vec2(217., 81.);
    vec4 figure = texture2D(grain,grainUV) - .5;
    vec4 sand = texture2D(grain,grainUV * vec2(1.37,4.1)) - .5;
    float bands = figure.a * .98 + .36 * sand.a + .64 * figure.r + .24 * wood.r;
    float pores = .28 * figure.g + .24 * wood.g;
    vec3 timber = vec3(.414,.127,.045) * max(.11,1. + 1.41 * bands + pores + .156 * sand.g);
    timber *= 1. + .063 * sin(panel * 3.19 + 2.38);
    // A raking window reflection broken by the open pores of the wood.
    float sweep = p.x - p.y * .47;
    float sash = bell((sweep + 42. + 5. * sand.r) / 43.);
    float beam = 1. - .33 * bell((sweep + 57.) / 5.) - .31 * bell((sweep + 16.) / 6.);
    vec3 reflection = vec3(.161,.115,.073) * sash * beam * (.69 + .37 * wood.a);
    reflection += vec3(.021,.032,.051) * smoothstep(28.,110.,p.x);
    float scuffs = hairline(p,vec2(.915,.402)) + hairline(p,vec2(.765,-.644));
    timber *= 1. + scuffs * .49;
    float joint = min(cut, 62.-cut);
    timber *= 1. - .81 * line(joint, .204) - .18 * bell(joint / .6);
    timber += vec3(.241,.127,.047) * line(cut - .42, .103);
    reflection *= 1. - .73 * line(joint,.31);
    return (timber + reflection) * exposure;
  }

  void main() {
    vec2 p = world.xz;
    vec3 eye = normalize(cameraPosition - world);
    vec2 cover = ambientAt(world,vec3(0.,1.,0.));
    float edge = smoothstep(39., 147., length(p * vec2(.78,1.)));
    float exposure = pool(p) * (1. - .33 * edge) * cover.x;
    vec4 wood = texture2D(grain,p / vec2(64.,24.)) - .5;
    vec3 base = boards(p, eye, wood, exposure);
    vec2 q = vec2(p.x - (p.x < 0. ? -42. : 42.),p.y);
    float r = length(q);
    if (r < 22.7) {
      vec4 speckle = texture2D(grain,p / 14.5) - .5;
      vec3 inlay = plate(q, eye, speckle, .79 + exposure * .289);
      base = mix(base, inlay, ink(r - 21.));
      base *= 1. - .74 * line(r - 20.99,.153) - .14 * bell((r - 21.) / .487);
    }
    base *= mix(vec3(.31,.412,.618), vec3(1.), cover.y);
    gl_FragColor = vec4(film(base),1.);
  }
`

export function bench(uniforms, occlusion) {
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 world;
      void main() {
        world = position;
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
      }
    `,
    fragmentShader: light + occlusion + top
  })
  const geometry = new PlaneGeometry(2000, 2600)
  geometry.rotateX(-Math.PI / 2)
  return new Mesh(geometry, material)
}
