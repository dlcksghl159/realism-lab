import {
  BufferGeometry, Float32BufferAttribute, Group, Mesh, ShaderMaterial, Vector3
} from 'three'
import { oak } from './oak.mjs'
import { studio } from './light.mjs'
import { workshop } from './workshop.mjs'
import { castLight } from './softbox.mjs'

// A raised cutting board, with a low shelf on either side. Its front edge is
// still visible at the exact height of the soles in an orthographic side view.
function board() {
  const positions = []
  const normals = []
  const ids = []
  const half = [
    [-28, 520, 1, 0], [-28, 68, 1, 0],
    [-28, 68, 0, 1], [-16, 68, 0, 1], [-15.4, 67.7, 0, 1],
    [-14, 67.5, 0, 1], [-13.4, 68, 0, 1], [-12.8, 68, 0, 1],
    [-12.3, 67.85, 0, 1], [-11.9, 68, 0, 1], [-1, 68, 0, 1],
    [-.62, 67.92, .38, .92], [-.29, 67.71, .71, .71],
    [-.076, 67.38, .92, .38], [0, 67, 1, 0]
  ]
  const profile = [...half.map(([y,z,v,w]) => [y,-z,v,-w]), ...half.reverse()]
  for (const [y, z, ny, nz] of profile) {
    const i = positions.length / 3
    positions.push(-810, y, z, 810, y, z)
    normals.push(0, ny, nz, 0, ny, nz)
    if (i) ids.push(i - 2, i, i - 1, i - 1, i, i + 1)
  }
  const geometry = new BufferGeometry()
  geometry.setIndex(ids)
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  return geometry
}

const topVertex = /* glsl */ `
  varying vec3 p, at, face, n;
  void main() {
    p = position;
    at = (modelMatrix * vec4(position, 1.)).xyz;
    face = normal;
    n = mat3(modelMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.);
  }
`

const topFragment = /* glsl */ `
  varying vec3 p, at, face, n;
  uniform vec3 sole[2], forward[2];
  uniform vec4 occluder[4];
  uniform vec3 floorUp;
  uniform sampler2D timber;
  uniform sampler2D contact;
  uniform sampler2D shelfShade;
  uniform sampler2D mirror;

  float stain(vec3 delta, float radius) {
    return exp2(-dot(delta, delta) / (radius * radius));
  }
  vec3 castOnBoard(vec3 color, vec3 ray) {
    vec3 along = windowLight / max(.2, dot(windowLight, floorUp));
    float shade = 0.;
    for (int i = 0; i < 4; i++) {
      vec3 c = occluder[i].xyz;
      float r = occluder[i].w;
      float h = dot(c, floorUp);
      shade += stain(at - (c - along * h), r + h * .23) * .33;
      shade += stain(at - (c - floorUp * h), r + h * .17) * .22;
    }
    float visibility = penumbra(at, floorUp, 1.);
    vec3 key = color * exp2(-shade) * mix(vec3(.70,.75,.84), vec3(1.), visibility);
    for (int i = 0; i < 2; i++) {
      // Measure against each actual sole ellipse, including the forefoot's
      // small flare and the different shadow widths under the lifted heel.
      vec3 center = sole[i];
      vec3 axis = forward[i];
      vec3 right = normalize(cross(axis, floorUp));
      vec3 front = cross(floorUp, right);
      vec3 d = at - center;
      float x = dot(front, d) / max(.18, dot(front, axis));
      float z = dot(right, d) / (1. + .142 * clamp(x / 8.19, -1., 1.));
      float lift = dot(floorUp, center);
      float h = max(0., lift + dot(axis, floorUp) * clamp(x, -8.19, 8.19));
      float gap = max(0., length(vec2(x * (.597), z)) - 4.89);
      float contact = exp2(-gap / (1.12 + .23 * h) - .26 * h);
      float penumbra = exp2(-gap / (3.7 + .19 * h) - .07 * h);
      float castShadow = stain(d + along * (lift + 4.) - 4. * floorUp, 7.6 + .29 * h);
      float projection = (lift + 5.) / max(.08, dot(ray, floorUp));
      vec3 reflected = d - (ray - floorUp * dot(ray, floorUp)) * projection;
      float varnish = stain(reflected + floorUp * lift, 9.8 + h * .38)
        * smoothstep(.06, .15, dot(ray, floorUp));
      key *= mix(vec3(1.), vec3(.44, .39, .37), varnish * (fast ? .72 : .27));
      key *= exp2(-(.58 * penumbra + 2.7 * contact + .62 * castShadow));
    }
    return key;
  }

  float repeatDistance(float x, float period) {
    return abs(mod(x + period * .5, period) - period * .5);
  }
  float stroke(float distanceToLine, float width, float pixel) {
    return 1. - smoothstep(width - .48 * pixel, width + .48 * pixel, distanceToLine);
  }
  // One 54 mm stride between lozenges. Tiny scribed lines divide the length
  // into eighteen, with a polished half-stride nail between them.
  vec2 measure(vec2 q) {
    vec2 aa = clamp(fwidth(q), vec2(.03), vec2(2.));
    float ix = floor(q.x / 3. + .5);
    float major = 1. - step(.5, mod(ix, 3.));
    float middle = 1. - step(.5, mod(ix, 9.));
    float dx = repeatDistance(q.x, 3.);
    float height = 1.85 + major * 1.45 + middle * 1.17;
    float cut = stroke(dx, .102 + major * .064, aa.x) *
      stroke(abs(q.y - 1.35 - height * .5), height * .5, aa.y);
    vec2 relative = vec2(repeatDistance(q.x, 54.), q.y - 7.32);
    float diamond = relative.x * .69 + abs(relative.y);
    float trim = stroke(abs(diamond - 1.31), .142, .5 * (aa.x + aa.y));
    trim += stroke(diamond, .69, .5 * (aa.x + aa.y));
    float nail = length(vec2(repeatDistance(q.x + 27., 54.), q.y - 7.32));
    float line = max(stroke(abs(q.y - .76), .18, aa.y),
      stroke(abs(q.y - 9.97), .146, aa.y));
    float rim = max(line, trim);
    rim = max(rim, stroke(nail, .61, .5 * (aa.x + aa.y)));
    return vec2(rim, cut);
  }

  void main() {
    float z = abs(p.z);
    bool upper = p.y > -1.01 && face.y > .1;
    bool shelf = p.y < -26. && face.y > .1;
    vec2 uv = vec2(p.x, upper || shelf ? p.z : 1.54 * p.y + 19.);
    vec4 wood = texture2D(timber, uv / vec2(266., 118.)) - .5;
    vec4 grain = texture2D(timber, (uv + vec2(27., 16.)) / vec2(113., 57.)) - .5;
    vec3 ray = viewer(at);
    vec3 scratch = vec3(wood.b * .036, 0., wood.a * .112);
    vec3 grainNormal = normalize(n + scratch + vec3(.06 * grain.b, 0., .086 * grain.a));
    vec3 r = reflect(-ray, grainNormal);
    float edge = sq(1. - sat(dot(n, ray)));
    float glint = beam(r, vec3(-.491, .317, -.811), 14.);
    vec3 pearl = vec3(.315, .126, .048);
    vec3 base = pearl;
    if (shelf) base = vec3(.124, .045, .028);
    else if (!upper) base = vec3(.208, .067, .027);
    float plank = repeatDistance(uv.y + 2.47, 38.);
    base *= .945 + .05 * floor((uv.y + 2.47) / 38.);
    float joint = stroke(plank, .105, min(1., fwidth(plank)));
    base *= 1. + 1.53 * wood.r + .93 * grain.r + .41 * wood.g;
    base *= 1. - .53 * joint;
    float diagonal = at.x + .62 * at.z;
    float sun = smoothstep(.18, 1., sin(diagonal * .027 + 1.86));
    float sash = smoothstep(.24, .92, cos(diagonal * .066 - .61));
    float light = .45 + .51 * sun + .26 * sash;
    vec3 varnish = mix(vec3(.105, .123, .141), vec3(.72, .415, .232), glint);
    vec3 brassInlay = brass(vec3(.74,.382,.1), r, .39, edge, .86)
      + vec3(.31, .15, .04);
    vec2 ruled = measure(vec2(p.x, upper ? z - 15.4 : -p.y));
    if (!shelf) {
      base = mix(base, brassInlay * 1.18, .91 * ruled.x);
      base = mix(base, upper ? vec3(.053, .017, .011) : brassInlay * 1.29, .97 * ruled.y);
    }
    if (upper) {
      float channel = stroke(abs(z - 27.2), .35, min(2., fwidth(z)));
      base *= 1. - .45 * channel;
      base *= .82 + .18 * (1. - smoothstep(25., 59., z));
    }
    if (!upper && !shelf) {
      float bead = stroke(abs(p.y + 12.46), .29, min(1., fwidth(p.y)));
      float groove = smoothstep(12., 14., -p.y);
      base = mix(base, brassInlay, .71 * bead);
      base *= 1. - groove * .47;
    }
    vec3 color = base * light + varnish * (.038 + .28 * edge);
    if (upper) {
      // A broken reflection of the rear window, seen along the grain.
      float shadowWall = (-770. - at.z) / min(-.07, r.z);
      float reflection = at.x + r.x * shadowWall;
      float pane = 1. - smoothstep(74., 271., repeatDistance(reflection + 552., 1089.));
      pane *= smoothstep(.23, .83, -r.z) * (1. - smoothstep(.34,.67,r.y));
      color += vec3(.39,.24,.11) * pane * (.18 + .61 * edge)
        * (1. + .66 * grain.g + .71 * wood.r);
      color = castOnBoard(color, ray);
      float shade = texture2D(contact, (p.xz + vec2(256., 68.)) / vec2(512., 40.)).r;
      color *= 1. - shade * .93;
    }
    if (shelf) {
      color *= .79 * smoothstep(68., 107., z) * vec3(.54,.81,1.12);
      vec3 d = at - (p.z < 0. ? lampA : lampB);
      color += .48 * vec3(1., .41, .14) * exp2(-dot(d.xz, d.xz) / 8800.);
      float tools = texture2D(shelfShade, p.xz / vec2(1620., 1044.) + .5).r;
      color *= 1. - tools * .94;
    }
    vec3 result = printLight(color);
    if (upper && !fast && !isOrthographic) {
      float mip = log2(max(1.3, frameSize.y * .0042));
      vec4 polish = textureLod(mirror, gl_FragCoord.xy / frameSize, mip);
      float coat = (.081 + .35 * edge) * smoothstep(.045, .16, dot(ray, floorUp));
      result = result * (1. - polish.a * coat) + polish.rgb * vec3(.94,.72,.54) * coat;
    }
    gl_FragColor = vec4(result, defocus(at));
  }
`

export function workbench(puppet, stage, common, occluder) {
  const support = new Group()
  stage.add(support)
  const sole = [new Vector3(), new Vector3()]
  const forward = [new Vector3(), new Vector3()]
  const timber = oak()
  const uniforms = {
    ...common, timber: { value: timber },
    lampA: { value: new Vector3() }, lampB: { value: new Vector3() },
    occluder: { value: occluder.slice(0, 4) }, sole: { value: sole }, forward: { value: forward }
  }
  const material = new ShaderMaterial({
    uniforms, vertexShader: topVertex, fragmentShader: studio + castLight + topFragment,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
  })
  const surface = new Mesh(board(), material)
  surface.renderOrder = 3
  support.add(surface)
  const room = workshop(stage, support, uniforms)
  material.uniforms.contact = { value: room.shade }
  material.uniforms.shelfShade = { value: room.shelf }

  function update(options) {
    const { slope, table } = options
    support.rotation.z = slope
    support.position.set(table * Math.cos(slope), table * Math.sin(slope), 0)
    support.updateMatrix()
    uniforms.lampA.value.set(40, 134, -386).applyMatrix4(support.matrix)
    uniforms.lampB.value.set(-344, 134, 398).applyMatrix4(support.matrix)
    for (let i = 0; i < 2; i++) {
      const name = i ? 'Boot Far' : 'Boot Near'
      sole[i].copy(puppet.point(name, 3.12))
      forward[i].copy(puppet.point(name, 4.12)).sub(sole[i]).normalize()
    }
    room.update(options)
  }
  function dispose() {
    timber.dispose()
    surface.geometry.dispose()
    material.dispose()
    room.dispose()
  }
  return { update, dispose }
}
