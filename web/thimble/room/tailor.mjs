// One batched pass over the original GLB triangles, plus curved wool ribbons.
import { Mesh, ShaderMaterial, Vector4 } from 'three'
import { studio } from './light.mjs'
import { nap, strands } from './wool.mjs'
import { castLight } from './softbox.mjs'
import { fineBlend, whiskers } from './filaments.mjs'

// Broad, soft occlusion across parts which can move. Occlusion inside the
// stationary groups already travelled in the GLB's 16-bit vertex colours.
const volumes = [
  ['Head', 0, 0, 0, 16.5], ['Head', 17, -5, 0, 7],
  ['Chest', 0, 4, 0, 13], ['Chest', 0, 18, 0, 12.4],
  ['Crown', 0, 5, 0, 8.9], ['Pack', 0, 1, 0, 8],
  ['Elbow Near', 0, -2, 0, 5.3], ['Elbow Far', 0, -2, 0, 5.3],
  ['Hip Near', 0, -4, 0, 5], ['Hip Far', 0, -4, 0, 5],
  ['Boot Near', 3.1, 4, 0, 5.7], ['Boot Far', 3.1, 4, 0, 5.7],
  ['Ear Near', 0, 0, 0, 7.8], ['Ear Far', 0, 0, 0, 7.8]
]

const shadows = /* glsl */ `
  uniform vec4 occluder[${volumes.length}];
  uniform vec3 floorUp;
  vec3 visibleLight(vec3 p, vec3 n) {
    vec3 amount = vec3(0.);
    for (int i = 0; i < ${volumes.length}; i++) {
      vec3 d = occluder[i].xyz - p;
      float inv = inversesqrt(dot(d,d) + .01);
      d *= inv;
      float rad = min(1., occluder[i].w * inv);
      float side = dot(n, d);
      float shade = rad * rad * max(0., .18 + .81 * side);
      vec2 aligned = vec2(dot(d, windowLight), dot(d, backLight));
      float extent = 1. - rad * rad;
      float soft = .067 + .37 * rad;
      vec2 castShade = smoothstep(vec2(-soft), vec2(soft),
        aligned * max(vec2(0.), aligned) - extent);
      castShade *= smoothstep(-.43, .38, side) * smoothstep(.09, .36, rad);
      amount += vec3(shade, castShade);
    }
    float ground = max(0., dot(p, floorUp));
    return exp2(-amount * vec3(1.04, 2.07, 2.45))
      * mix(.34, 1., smoothstep(.04, 2.6, ground));
  }
`

const cloth = /* glsl */ `
  vec3 diffuse(vec3 n, vec3 v, vec3 ao, float fuzz) {
    float key = sat(.82 * dot(n, windowLight) + .18);
    float rim = sat(.86 * dot(n, backLight) + .14);
    float north = sat(.85 * dot(n, northLight) + .15);
    float bounce = sat(dot(n, vec3(.913, .152, -.38)));
    float edge = sq(1. - sat(dot(n,v)));
    vec3 skyFill = mix(vec3(.31, .164, .09), vec3(.29, .377, .46), .5 + .5 * n.y);
    vec3 light = skyFill * .76 + .57 * north * sky + .53 * bounce * vec3(1.,.82,.66);
    light += 1.58 * vec3(1., .878, .741) * (key * ao.y);
    light += 2.62 * honey * rim * ao.z;
    light += fuzz * (vec3(.12, .14, .168) + rim * honey * 2.6 * ao.z) * edge;
    return light * (.18 + .82 * ao.x);
  }
`

const skinVertex = /* glsl */ `
  attribute vec4 paint;
  attribute vec4 surface;
  varying vec3 at, tone, localNormal, where, ao;
  varying mat3 basis;
  varying vec3 finish;
  varying float earCup;
  uniform vec2 ears;
  void main() {
    mat4 part = joints[int(surface.x)];
    basis = mat3(part);
    at = (part * vec4(position, 1.)).xyz;
    finish = surface.yzw;
    earCup = (surface.x == ears.x || surface.x == ears.y) ? 1. : 0.;
    tone = paint.rgb;
    where = position;
    localNormal = normal;
    ao = visibleLight(at, basis * normal);
    gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.);
    // Single-sample output draws the filtered whisker ribbons alone.
    if (fast && surface.w < -3.5) gl_Position = vec4(0., 0., -2., 1.);
  }
`

const skinFragment = /* glsl */ `
  varying vec3 at, tone, localNormal, where, ao;
  varying mat3 basis;
  varying vec3 finish;
  uniform sampler2D batting;
  varying float earCup;

  vec2 threads(vec3 p, vec3 n, out vec3 slope) {
    vec3 weight = n * n;
    weight *= weight;
    weight /= dot(weight, vec3(1.));
    vec4 x = texture2D(batting, p.zy);
    vec4 y = texture2D(batting, p.xz);
    vec4 z = texture2D(batting, p.xy);
    slope = weight.x * vec3(0., x.a - .5, x.b - .5)
          + weight.y * vec3(y.b - .5, 0., y.a - .5)
          + weight.z * vec3(z.b - .5, z.a - .5, 0.);
    return x.rg * weight.x + y.rg * weight.y + z.rg * weight.z - .5;
  }
  void main() {
    vec3 view = viewer(at);
    float rough = finish.x;
    float metal = finish.y;
    float kind = finish.z;
    bool bead = kind < -.9 && kind > -1.1;
    bool nose = kind < -1.9 && kind > -2.1;
    float fleece = kind > .01 ? 1. : 0.;
    float leather = (1. - metal) * (1. - smoothstep(.55, .7, rough));
    vec3 p = where / 16.;
    if (kind < -2.9) p *= vec3(.48, 2.21, .48);
    vec3 slope;
    vec3 unbent = normalize(localNormal);
    vec2 weave = threads(p, unbent, slope);
    float bump = bead ? 0. : (nose ? .087 : .12 - metal * .086 + .54 * fleece);
    vec3 n = normalize(basis * (unbent + bump * slope));
    float edge = 1. - sat(dot(view, n));
    vec3 reflected = reflect(-view, n);
    vec3 color = tone;
    if (kind < -3.5) {
      color = tone * 1.34;
    } else if (bead) {
      color *= (vec3(.48, .41, .34) + .41 * honey * sat(-reflected.y));
      color += sky * (.014 + .15 * edge * edge) * sat(reflected.y + .46);
      color += vec3(.18, .112, .069) * pow(edge, 4.);
      float filterWidth = clamp(.63 * length(fwidth(reflected)), .071, .231);
      color += glints(reflected, filterWidth) * 1.07;
      color += smoothstep(.22, .98, -reflected.y) * vec3(.021, .009, .002);
      color += beam(reflected, windowLight, 32.) * vec3(.088, .048, .03);
    } else {
      color *= max(.38, 1. + weave.x * (.72 + .42 * fleece) + weave.y * (.32 + .6 * fleece));
      if (fleece > .5) {
        // A trace of undyed wool catches in the darker green cloth.
        color += vec3(.081, .089, .064) * max(0., weave.x + weave.y * .71);
      }
      float key = penumbra(at, normalize(basis * unbent), 0.);
      if (fast) key = .27 + .73 * ao.y;
      vec3 shade = ao * vec3(.74 + .26 * key, .14 + .86 * key, 1.);
      vec3 light = diffuse(n, view, shade, fleece);
      vec3 napLight = sqrt(color) * (.033 + .31 * edge * edge) * fleece;
      color = color * light + napLight * light;
      if (earCup > .5) {
        float inside = smoothstep(.01, .93, unbent.y) * (1. - smoothstep(6., 11., length(where.xz)));
        color += vec3(.137, .038, .021) * inside;
      }
      float sharp = 7. + 96. * sq(1. - rough);
      vec3 spec = beam(reflected, windowLight, sharp) * vec3(1.,.87,.74) * ao.y
        + beam(reflected, backLight, sharp) * honey * 1.72 * ao.z
        + beam(reflected, northLight, sharp * .63) * sky * .68;
      color += spec * (.027 + leather * .132 + edge * edge * .092) * ao.x;
      color += (nose ? .054 : .021 * leather) * glints(reflected, .15) * ao.x;
      if (metal > 0.) {
        vec3 sheen = brass(tone * (1. + .52 * weave.x), reflected, rough,
          pow(edge, 4.), .23 + .77 * ao.x);
        color = mix(color, sheen, metal);
      }
    }
    vec3 plate = printLight(color * (1. - .19 * fleece));
    if (rough > .805) plate *= vec3(1., .954, 1.);
    plate = mix(plate, vec3(dot(plate, vec3(.31,.41,.28))), .105 * fleece);
    gl_FragColor = vec4(plate, defocus(at));
  }
`

const pileVertex = /* glsl */ `
  attribute vec4 anchor;
  attribute vec4 outward;
  attribute vec4 sweep;
  attribute vec4 dye;
  varying vec3 thread;
  varying float coverage;

  void main() {
    mat4 part = joints[int(anchor.w)];
    vec3 root = (part * vec4(anchor.xyz, 1.)).xyz;
    vec3 normalAtRoot = mat3(part) * outward.xyz;
    vec3 along = mat3(part) * sweep.xyz;
    vec3 bent = cross(normalAtRoot, along) * abs(dye.a);
    vec3 eye = viewer(root);
    vec3 screenAcross = cross(eye, along);
    screenAcross *= inversesqrt(.0001 + dot(screenAcross, screenAcross));
    bool free = dye.a < 0.;
    float i = position.y;
    vec4 shape;
    // Each row records distance along, height, sideways drift and radius.
    if (i < .5)      shape = vec4(-.42, -.12, 0., .71);
    else if (i < 1.5) shape = vec4(-.16, .81, .11, 1.);
    else if (i < 2.5) shape = vec4(.19, .96, -.41, .97);
    else if (i < 3.5) shape = vec4(.46, free ? 1.3 : .4, .13, .62);
    else             shape = vec4(.55, free ? 1.48 : -.09, .4, .07);
    vec3 p = root + shape.x * along + shape.y * outward.w * normalAtRoot + shape.z * bent;
    float w = isOrthographic ? 1. : dot(cameraPosition - root, plane.xyz);
    float mm = 2. * w / (projectionMatrix[1][1] * frameSize.y);
    float radius = shape.w * sweep.w;
    float width = max(radius, mm * (fast ? .55 : .39));
    p += position.x * width * screenAcross;
    coverage = min(radius / width, 1.);
    vec3 n = normalize(normalAtRoot + .49 * shape.z * bent);
    vec3 ao = visibleLight(root, normalAtRoot);
    vec3 light = diffuse(n, eye, ao, 1.);
    float edge = 1. - abs(dot(n, eye));
    thread = (dye.rgb + sqrt(dye.rgb) * (.06 + .42 * edge * edge)) * light;
    thread *= .75 + .13 * shape.y;
    gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
  }
`

export function tailor(puppet, stage, common) {
  const clothMap = nap()
  const occluder = volumes.map(() => new Vector4())
  const uniforms = {
    ...common,
    ears: { value: [puppet.index['Ear Near'], puppet.index['Ear Far']] },
    batting: { value: clothMap },
    occluder: { value: occluder },
    joints: { value: puppet.joints }
  }
  function add(geometry, vertexShader, fragmentShader, ribbons = false) {
    const material = new ShaderMaterial({
      uniforms,
      vertexShader: `uniform mat4 joints[${puppet.joints.length}];\n` +
        studio + shadows + cloth + vertexShader,
      fragmentShader: studio + cloth + (ribbons ? '' : castLight) + fragmentShader,
      ...(ribbons ? fineBlend : {})
    })
    const mesh = new Mesh(geometry, material)
    mesh.frustumCulled = false
    mesh.renderOrder = ribbons ? 2 : 1
    stage.add(mesh)
    return mesh
  }
  const body = add(puppet.geometry, skinVertex, skinFragment)
  const pile = strands(puppet)
  const fibers = add(pile, pileVertex, /* glsl */ `
    varying vec3 thread;
    varying float coverage;
    void main() {
      gl_FragColor = vec4(printLight(thread), coverage);
    }
  `, true)
  const hairlines = whiskers(puppet, stage, common)
  const count = pile.instanceCount
  function update(fast) {
    pile.instanceCount = fast ? Math.floor(count * .095) : count
    volumes.forEach(([name, x, y, z, radius], i) => {
      const p = puppet.point(name, x, y, z)
      occluder[i].set(p.x, p.y, p.z, radius)
    })
  }
  function dispose() {
    body.material.dispose()
    fibers.material.dispose()
    hairlines.dispose()
    clothMap.dispose()
    pile.dispose()
  }
  return { update, dispose, occluder }
}
