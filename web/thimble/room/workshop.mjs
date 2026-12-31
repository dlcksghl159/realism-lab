import { BackSide, BoxGeometry, Mesh, ShaderMaterial } from 'three'
import { fixtures } from './fixtures.mjs'
import { studio } from './light.mjs'
import { sunbeams } from './sunbeams.mjs'

const toolsVertex = /* glsl */ `
  attribute vec4 pigment;
  attribute vec3 stock;
  varying vec3 at, n, p, face, wool;
  varying vec4 paint;
  void main() {
    paint = pigment;
    wool = stock;
    p = position;
    face = normal;
    n = mat3(modelMatrix) * normal;
    at = (modelMatrix * vec4(position, 1.)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.);
  }
`

const toolsFragment = /* glsl */ `
  varying vec3 at, n, p, face, wool;
  varying vec4 paint;
  uniform sampler2D timber;
  void main() {
    vec3 eye = viewer(at);
    vec3 norm = normalize(n);
    float edge = sq(1. - sat(dot(eye, norm)));
    vec3 r = reflect(-eye, norm);
    float kind = paint.a;
    vec3 pigment = paint.rgb;
    float degrees = atan(wool.z, wool.x);
    vec2 uv = vec2(wool.x + .83 * wool.z, wool.y + .33 * wool.z);
    vec4 grain = texture2D(timber, uv / vec2(123., 65.)) - .5;
    if (kind < .5) pigment *= 1. + 1.27 * grain.x + .54 * grain.y;
    if (kind > 1.5 && kind < 2.5) {
      float spin = wool.y * 9.4 + 1.83 * sin(2. * degrees + wool.y * .2);
      pigment *= (.94 + .153 * sin(spin) + grain.r * 1.53);
    }
    if (kind > 2.5 && kind < 3.5) {
      vec2 weave = abs(mod(wool.xz + 15., 30.) - 15.);
      vec2 check = smoothstep(vec2(1.6), vec2(3.8), weave);
      pigment *= .63 + .41 * check.x * check.y
        + grain.x + .035 * cos(wool.x * 5.) * sin(wool.z * 4.);
    }
    vec3 light = .233 * sky + .29 * sky * sat(dot(norm, northLight))
      + 1.07 * vec3(1., .794, .63) * sat(dot(norm, windowLight))
      + 1.12 * honey * sat(dot(norm, backLight));
    vec3 lamp = (p.z < 0. ? lampA : lampB) - at;
    float halo = exp2(-dot(lamp, lamp) * .000124);
    light += 4.32 * vec3(1., .49, .134) * halo * sat(dot(norm, normalize(lamp)));
    float density = smoothstep(82., 334., abs(dot(at, plane.xyz) - plane.w));
    vec3 color = pigment * light;
    color += beam(r, northLight, 18.) * sky * .061;
    if (kind > 3.5 && kind < 5.5) {
      color += .17 * glints(r, .11) + sky * .09 * edge;
    }
    if (kind > 6.5 || (kind > .5 && kind < 1.5)) {
      color = .29 * color + brass(pigment, r, .268, edge, 1.);
    }
    color *= .78 - density * .25;
    if (kind > 5.5 && kind < 6.5) {
      color = pigment * 3.95;
    }
    vec3 result = printLight(color);
    result *= mix(vec3(1.), vec3(.93, 1., 1.086), density);
    result = mix(result, vec3(.116, .224, .23), density * .17);
    result += halo * vec3(.14, .071, .026);
    gl_FragColor = vec4(air(result, at), defocus(at));
  }
`

const wallsVertex = /* glsl */ `
  varying vec3 at, face;
  void main() {
    face = normal;
    at = (modelMatrix * vec4(position, 1.)).xyz;
    gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.);
  }
`

const wallsFragment = /* glsl */ `
  varying vec3 at, face;
  float slot(float x, float period) {
    return abs(mod(x + period * .5, period) - period * .5);
  }
  void main() {
    float x = face.z * -at.x + face.x * at.z;
    float y = at.y;
    float row = x + face.x * 219. + (face.z > 0. ? 236. : 0.);
    vec3 wall = mix(vec3(.122, .167, .159), vec3(.036,.149,.194),
      smoothstep(-109., 134., y));
    float beam = .5 + .5 * sin(row * .0066 + y * .0024);
    wall *= .79 + .29 * beam;
    float paneX = slot(row + 552., 1089.);
    float frame = max(length(vec2(paneX, max(0., y - 138.))) - 152., -115. - y);
    float glow = 1. - smoothstep(0., 475., max(0., frame));
    float daylight = smoothstep(-127., 264., y);
    vec3 window = mix(vec3(1., .697, .339), vec3(.72, .92, .992), daylight);
    float mullion = min(slot(row + 552., 77.), slot(y - 42., 125.));
    window *= .45 + .55 * smoothstep(3., 11., mullion);
    window *= .81 + .154 * sin(row * .026 + y * .009);
    float screen = smoothstep(-26., -7., frame) - smoothstep(9., 21., frame);
    wall = mix(wall, vec3(.093, .137, .131), screen * .82);
    wall = mix(wall, window, 1. - smoothstep(-14., -3., frame));
    float rib = 1. - smoothstep(9., 17., slot(row - 26., 241.));
    float strip = smoothstep(-29., 31., frame);
    wall *= 1. - .42 * rib * strip;
    // A run of pigeonholes. Each cubby has a different resting height.
    vec2 tile = vec2(133., 112.);
    vec2 address = (vec2(row, y) + vec2(16., 121.)) / tile;
    vec2 coordinate = fract(address);
    float label = noiseAt(floor(address));
    float shelf = (1. - smoothstep(.035, .101, coordinate.y))
      + (1. - smoothstep(.036, .075, coordinate.x));
    float opening = strip * (1. - smoothstep(48., 216., y));
    float pile = (1. - smoothstep(.28 + .34 * label, .32 + .34 * label, coordinate.y))
      * smoothstep(.1, .17, coordinate.x) * (1. - smoothstep(.78, .91, coordinate.x));
    vec3 parcel = mix(vec3(.051,.14,.149), vec3(.276,.146,.103), label);
    wall = mix(wall, parcel * .84, pile * opening * .78);
    wall = mix(wall, vec3(.067,.081,.08), min(1., shelf) * .77 * opening);
    wall += vec3(.155,.102,.043) * glow;
    wall += vec3(.054,.091,.104) * beam * .55;
    if (abs(face.y) > .5) wall = vec3(.086, .104, .127);
    gl_FragColor = vec4(air(wall, at), 1.);
  }
`

export function workshop(stage, support, uniforms) {
  const walls = new Mesh(new BoxGeometry(1680, 920, 1540), new ShaderMaterial({
    uniforms, vertexShader: wallsVertex, fragmentShader: studio + wallsFragment, side: BackSide
  }))
  walls.position.y = 76
  walls.renderOrder = 9
  stage.add(walls)
  const { groups, shade, shelf } = fixtures()
  const material = new ShaderMaterial({
    uniforms, vertexShader: toolsVertex, fragmentShader: studio + toolsFragment
  })
  for (const geometry of groups) {
    const tools = new Mesh(geometry, material)
    tools.renderOrder = 5
    support.add(tools)
  }
  const air = sunbeams(stage, uniforms)
  return {
    shade,
    shelf,
    update: air.update,
    dispose() {
      air.dispose()
      shade.dispose()
      shelf.dispose()
      for (const geometry of groups) geometry.dispose()
      material.dispose()
      walls.geometry.dispose()
      walls.material.dispose()
    }
  }
}
