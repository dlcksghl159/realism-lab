/** Small material studies under the window, the warm side strip and two lantern bulbs. */
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping } from 'three'
import { stream } from './turnery.mjs'

// Repeatable, tileable clouds in red, fine marbling in green, short fibers and tooth in B/A.
export function grain() {
  const rnd = stream(284), size = 256
  const bytes = new Uint8ClampedArray(size * size * 4)
  const table = Float32Array.from({ length: size * size }, () => rnd(-1, 1))
  function value(x, y, cells) {
    const a = Math.floor(x), b = Math.floor(y), k = cells - 1
    const s = x - a, t = y - b
    const u = s * s * (3 - 2 * s), v = t * t * (3 - 2 * t)
    const i = a & k, j = (a + 1) & k, m = (b & k) * size, n = ((b + 1) & k) * size
    return (1 - v) * ((1 - u) * table[i + m] + u * table[j + m]) +
      v * ((1 - u) * table[i + n] + u * table[j + n])
  }
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = i / size, y = j / size
      const a = value(x * 8, y * 8, 8), b = value(x * 16, y * 16, 16)
      const c = value(x * 32, y * 32, 32), d = value(x * 64, y * 64, 64)
      const e = value(x * 128, y * 128, 128)
      const cloud = a + 0.56 * b + 0.36 * c + 0.26 * d + 0.18 * e
      const k = (j * size + i) * 4
      bytes[k] = 130 + 71 * cloud
      bytes[k + 1] = 129 + 31 * cloud + 54 * Math.sin(11 * cloud + 32 * Math.PI * y) + 48 * e
      bytes[k + 2] = 126 + 98 * value(x * 16 + c * 0.4, y * 128, 128) + rnd(-28, 28)
      bytes[k + 3] = rnd(0, 255)
    }
  }
  const texture = new DataTexture(new Uint8Array(bytes.buffer), size, size)
  texture.magFilter = LinearFilter
  texture.minFilter = LinearMipmapLinearFilter
  texture.wrapT = texture.wrapS = RepeatWrapping
  texture.generateMipmaps = true
  texture.needsUpdate = true
  return texture
}

const optics = `
  varying vec3 at;
  varying vec3 outward;
  varying float depth;
  uniform vec3 optics;
  uniform vec2 lift;
  uniform float lamp;
  uniform sampler2D tooth;

  // Store a circle of confusion in the unused alpha of the opaque film plate.
  vec4 exposed(vec3 color) {
    float radius = abs(1.0 - optics.x / depth) * optics.y / optics.z;
    return vec4(clamp(color, 0.0, 1.0), min(1.0, radius));
  }
  float sat(float a) { return clamp(a, 0.0, 1.0); }
  float square(float a) { return a * a; }
  float highlight(vec3 n, vec3 h, float exponent) {
    return pow(sat(dot(n, normalize(h))), exponent);
  }
`

export const furnitureVertex = `
  attribute vec3 pigment;
  attribute vec4 finish;
  uniform vec2 profile[29];
  uniform vec4 wings;
  varying vec3 color;
  flat varying vec3 style;
  varying vec3 local;
  flat varying float surfaceGroup;
  varying vec3 at;
  varying vec3 outward;
  varying float depth;
  void main() {
    vec3 p = position;
    float seat = finish.w;
    // Withdraw a piece of scenery when the inspection camera moves behind it.
    if (((seat == -2.0 || seat < -3.0) && wings.x < 0.0) || (seat == -3.0 && wings.y < 0.0) ||
        (seat == -4.0 && wings.z < 0.0) || (seat == -5.0 && wings.w < 0.0)) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }
    if (seat >= 30.0) {
      int k = int(seat - 30.0);
      p.xy += normalize(p.xy) * (profile[k].x - 100.0);
      p.z += profile[k].y + float(k);
    } else if (seat >= 0.0) {
      p.z += profile[int(seat)].y;
    }
    color = pigment;
    style = finish.xyz;
    local = position;
    surfaceGroup = seat;
    at = (modelMatrix * vec4(p, 1.0)).xyz;
    outward = mat3(modelMatrix) * normal;
    vec4 viewed = modelViewMatrix * vec4(p, 1.0);
    depth = -viewed.z;
    gl_Position = projectionMatrix * viewed;
  }
`

export const furnitureFragment = `
  ${optics}
  uniform vec4 wings;
  varying vec3 color;
  flat varying vec3 style;
  varying vec3 local;
  flat varying float surfaceGroup;

  float contact(vec2 p, vec2 center, vec2 radii) {
    vec2 d = (p - center) / radii;
    return exp(-dot(d, d) * 1.42);
  }
  float penumbra(vec2 p, vec2 axis, float radius) {
    float along = sat(dot(p, axis) / dot(axis, axis));
    float spread = radius * (0.28 + 0.8 * along);
    float d = length(p - along * axis);
    return (1.0 - smoothstep(radius - spread, radius + spread, d)) * (1.0 - 0.56 * along);
  }
  vec3 deskShade(vec2 p) {
    // Approximate footprints, soft window shadows and a shorter warm shadow.
    vec2 vase = p - vec2(-303.0, 63.0), cup = p - vec2(302.0, 103.0);
    vec2 roll = p - vec2(-223.0, -117.0);
    float left = step(0.0, wings.z), right = step(0.0, wings.w);
    float occlusion = left * contact(vase, vec2(0.0), vec2(70.0, 66.0)) * 0.96;
    occlusion += right * (contact(cup, vec2(0.0), vec2(61.0, 66.0)) * 0.99 +
      contact(p, vec2(159.0, -19.0), vec2(53.0, 51.0)) +
      contact(p, vec2(358.0, -81.0), vec2(59.0, 60.0)) +
      contact(p, vec2(223.0, 8.0), vec2(27.0, 27.0)) * 0.96 +
      contact(p, vec2(251.0, 266.0), vec2(151.0, 111.0)) * 1.2);
    occlusion += contact(roll, vec2(0.0, -0.3 * roll.x), vec2(182.0, 64.0)) * 1.55;
    float moon = left * penumbra(vase, vec2(103.0, -73.0), 59.0);
    moon += right * penumbra(cup, vec2(167.0, -40.0), 42.0);
    float warm = left * penumbra(vase, vec2(-141.0, 31.0), 65.0);
    warm += right * penumbra(cup, vec2(132.0, 47.0), 43.0);
    return (1.0 - min(0.93, occlusion)) *
      (1.0 - vec3(0.23, 0.41, 0.58) * min(moon, 1.0)) *
      (1.0 - vec3(0.58, 0.35, 0.19) * min(warm * lamp, 1.0));
  }
  void main() {
    vec3 eye = normalize(cameraPosition - at);
    vec3 n = normalize(outward);
    float grain = style.z;
    if (grain > 8.5) {
      gl_FragColor = exposed(color * 1.43);
      return;
    }
    if (grain > 6.5) {
      vec2 window = vec2(at.x + at.y, at.z);
      vec4 cloud = texture2D(tooth, window * 0.0014);
      float mottling = smoothstep(0.05, 0.95, cloud.r + 0.25 * (cloud.g - 0.5));
      float gain = grain < 7.5 ? (0.29 + 0.53 * mottling) : (0.39 + 0.15 * mottling);
      float edge = 0.64 + 0.36 * smoothstep(-300.0, 330.0, at.z);
      gl_FragColor = exposed(color * gain * edge * vec3(0.54, 0.93, 0.98));
      return;
    }

    vec3 paint = color;
    float gloss = style.x, exponent = style.y;
    vec2 field = (local.xy + vec2(0.64, 0.47) * local.z) * 0.0028;
    if (grain == 1.0) field = vec2(local.x * 0.0009, (local.z + local.y) * 0.0083);
    if (grain == 2.0) field = vec2(local.z * 0.00084, (local.x + local.y) * 0.009);
    if (grain == 3.0) field = vec2(local.x + 0.31 * local.y, local.z * 2.36) * 0.0032;
    if (grain == 6.0) field *= 3.6;
    vec4 noise = texture2D(tooth, field);
    if (grain == 1.0 || grain == 2.0) {
      paint *= 0.65 + 0.36 * noise.r + 0.24 * noise.g + 0.14 * noise.b;
    } else if (grain == 3.0) {
      // Thin warm pools of glaze over a cooler clay body.
      float mottling = (noise.r + noise.g * 0.35) - 0.67;
      paint *= 0.96 + mottling * vec3(1.52, 0.8, 0.55);
      paint += vec3(0.093, 0.038, 0.004) * smoothstep(0.06, 0.37, mottling);
    } else if (grain == 4.0) {
      paint *= 0.73 + 0.38 * noise.g + 0.16 * noise.r;
    } else {
      paint *= 0.84 + 0.22 * noise.r + 0.10 * noise.a;
    }
    n = normalize(n + (noise.grb - 0.5) * (grain == 3.0 ? 0.033 : 0.016));

    vec3 sky = normalize(vec3(-625.0, 280.0, 426.0) - at);
    vec3 strip = normalize(vec3(291.0, -38.0, 210.0) - at);
    vec3 fill = normalize(vec3(-267.0, -385.0, 278.0) - at);
    vec3 seam = normalize(vec3(350.0, 370.0, 322.0) - at);
    vec3 l = vec3(0.0, 0.0, lift.x) - at;
    float falloff = 1.0 / (1.0 + dot(l, l) * 0.000013);
    vec3 bulb = normalize(l);
    float nearDesk = smoothstep(-259.0, -211.0, at.z);
    float toLeft = 1.0 - smoothstep(-412.0, 330.0, at.x);
    float setLight = (1.0 - smoothstep(190.0, 875.0, at.y)) * 0.8 + 0.2;
    float tip = smoothstep(-39.0, 222.0, at.z);
    float moon = sat(dot(n, sky)) * (0.18 + 0.87 * toLeft);
    float key = sat(dot(n, strip)) * (0.37 + tip * 0.15);
    float front = sat(dot(n, fill));
    float gold = 0.29 * sat(dot(n, normalize(vec3(534.0, -249.0, 123.0) - at)));
    float core = lamp * falloff * (0.33 + 0.92 * sat(dot(n, bulb)));
    float twilight = sat(dot(n, seam)) * 0.19;
    vec3 dusky = vec3(0.21, 0.21, 0.24) + vec3(0.09, 0.085, 0.06) * n.z;
    vec3 glow = vec3(1.0, 0.47, 0.21);
    vec3 lit = dusky + (moon + twilight) * vec3(0.44, 0.73, 1.0) +
      (key + gold) * vec3(1.0, 0.69, 0.46) + front * vec3(0.22, 0.18, 0.16) + core * glow;
    vec3 contactShadow = vec3(0.48 + 0.52 * nearDesk);
    if (at.z < -255.7 && at.z > -258.0) {
      float reflection = contact(at.xy, vec2(0.0, -172.0), vec2(185.0, 293.0));
      lit += lamp * reflection * vec3(0.51, 0.19, 0.06);
      contactShadow = 0.86 * deskShade(at.xy);
    }
    if (at.y > 368.0) {
      float shelf = contact(at.xz, vec2(390.0, 106.0), vec2(285.0, 208.0));
      lit += shelf * vec3(0.56, 0.29, 0.12);
    }
    vec3 grade = vec3(0.69, 0.66, 0.60);
    if (surfaceGroup == -1.0) grade = vec3(0.30, 0.41, 0.56);
    if (surfaceGroup == -2.0) grade = grain == 5.0 ? vec3(0.86, 0.97, 1.06) : vec3(0.54, 0.65, 0.8);
    if (surfaceGroup == -3.0) grade = vec3(0.43, 0.37, 0.31);
    if (surfaceGroup == -4.0) grade = vec3(0.68, 0.64, 0.70);
    if (surfaceGroup == -5.0) grade = vec3(0.66, 0.50, 0.30);
    if (surfaceGroup == -5.0 && grain == 5.0) {
      grade *= mix(vec3(0.76, 0.76, 0.43), vec3(1.22, 1.32, 1.5), smoothstep(-180.0, -88.0, at.z));
    }
    vec3 base = paint * lit * setLight * contactShadow * grade;
    // Pale, broad window reflections and narrow streaks in the polished brass.
    float spot = highlight(n, sky + eye, exponent * 0.41);
    float hot = highlight(n, strip + eye, exponent * 0.62);
    float star = highlight(n, seam + eye, exponent);
    float gaze = highlight(n, fill + eye, exponent * 0.7);
    float brass = grain == 4.0 ? 1.0 : 0.0;
    float contour = pow(1.0 - sat(dot(n, eye)), 3.0);
    vec3 reflection = vec3(0.56, 0.89, 1.13) * (spot + star) +
      vec3(1.26, 0.86, 0.51) * hot + vec3(0.52, 0.45, 0.39) * gaze;
    reflection += (0.22 * vec3(0.54, 0.81, 1.09) * moon + 0.24 * key * glow) * contour;
    reflection += highlight(n, bulb + eye, exponent * 0.36) * lamp * falloff * glow;
    if (surfaceGroup == -4.0 && grain == 3.0) {
      // The vertical window catches the blue seam on either shoulder of the vase.
      vec3 window = vec3(0.62, 0.91, 1.0);
      reflection = window * (1.4 * spot + 1.52 * star) + 0.18 * hot * glow + 0.42 * gaze;
      reflection += window * highlight(n, sky + eye, 10.0) * 0.54;
      reflection += vec3(0.8, 0.57, 0.29) * contour * 0.071;
    }
    if (surfaceGroup >= 0.0 && gloss > 0.35) {
      // Long reflections of the two vertical lights in the lacquer.
      float rim = exp(-6.0 * n.z * n.z);
      vec2 radial = normalize(n.xy + vec2(0.0001));
      float silver = pow(sat(dot(radial, normalize(sky.xy + eye.xy))), 62.0);
      float flame = pow(sat(dot(radial, normalize(strip.xy + eye.xy))), 54.0);
      float lower = 1.0 - 0.67 * step(28.0, surfaceGroup);
      reflection += rim * (vec3(0.41, 0.68, 0.91) * silver * lower + vec3(1.12, 0.71, 0.38) * flame);
    }
    reflection *= mix(vec3(1.0), 0.35 + paint, brass);
    float glint = surfaceGroup == -4.0 ? 0.74 : surfaceGroup == -3.0 ? 0.59 : 1.0;
    gl_FragColor = exposed(base + reflection * gloss * setLight * glint - 0.022);
  }
`

export const shadeVertex = `
  attribute vec4 drape;
  attribute vec2 slope;
  uniform vec2 profile[29];
  varying vec3 at;
  varying vec3 outward;
  varying float depth;
  varying vec2 printed;
  void main() {
    float row = position.z;
    int i = min(27, int(floor(row + 0.001)));
    vec2 a = profile[i], b = profile[i + 1];
    vec2 delta = b - a;
    float t = row - float(i);
    vec2 q = mix(a, b, t) + drape.xy;
    // Average across the edge of each half-panel, keeping the silhouette intact.
    if (t < 0.01 && i > 0) delta = 0.5 * (b - profile[i - 1]);
    delta += slope;
    vec3 p = vec3(position.xy * q.x, q.y);
    vec3 vertical = vec3(position.xy * delta.x, delta.y);
    vec3 around = vec3(vec2(-position.y, position.x) * q.x + drape.z * position.xy, drape.w);
    outward = mat3(modelMatrix) * normalize(cross(vertical, around));
    at = (modelMatrix * vec4(p, 1.0)).xyz;
    printed = uv;
    vec4 viewed = modelViewMatrix * vec4(p, 1.0);
    depth = -viewed.z;
    gl_Position = projectionMatrix * viewed;
  }
`

export const shadeFragment = `
  ${optics}
  uniform sampler2D painted;
  uniform vec4 scrim;
  uniform vec3 panel;
  varying vec2 printed;
  void main() {
    vec4 pulp = texture2D(tooth, printed * vec2(6.0, 3.0));
    vec3 ink = texture2D(painted, printed).rgb;
    vec3 n = normalize(outward + 0.113 * (pulp.gba - 0.5));
    vec3 eye = normalize(cameraPosition - at);
    float grazing = 1.0 - abs(dot(n, eye));
    float course = 14.0 * printed.y;
    float ring = abs(fract(course + 0.5) - 0.5);
    float edge = min(course, 14.0 - course);
    float paper = 0.99 + 0.049 * (pulp.r - 0.5) + 0.053 * (pulp.a - 0.5);
    float rib = 1.0 - 0.54 * exp(-square(ring / 0.057));
    float lip = 0.64 + 0.36 * smoothstep(0.08, 0.78, edge);

    vec3 top = vec3(0.0, 0.0, lift.x + 0.04 * lift.y);
    vec3 bottom = vec3(0.0, 0.0, lift.x - 0.09 * lift.y);
    vec3 a = at - top, b = at - bottom;
    float transmissive = (0.34 + 0.66 * sat(dot(n, normalize(a)))) / (0.32 + dot(a, a) * 0.000070);
    float warm = (0.32 + 0.68 * sat(dot(n, normalize(b)))) / (0.32 + dot(b, b) * 0.000070);
    vec3 bulbs = vec3(1.46, 0.69, 0.27) * transmissive + vec3(1.24, 0.47, 0.12) * warm;
    vec3 bounce = vec3(0.88, 0.37, 0.15) * (0.64 + 0.36 * (1.0 - ring * 2.0));
    float sky = sat(dot(n, normalize(vec3(-625.0, 280.0, 426.0) - at)));
    float moon = sat(dot(n, normalize(vec3(-420.0, -123.0, 600.0) - at)));
    float rim = sat(dot(n, normalize(vec3(291.0, -38.0, 210.0) - at)));
    float fill = sat(dot(n, normalize(vec3(-267.0, -385.0, 278.0) - at)));
    float reflected = sat(dot(n, normalize(vec3(-47.0, -138.0, -172.0) - at)));
    vec3 light = vec3(0.105, 0.082, 0.067) +
      (0.28 * moon + 0.67 * sky) * vec3(0.54, 0.78, 1.0) +
      0.36 * fill * vec3(1.0, 0.87, 0.75) +
      0.67 * rim * vec3(1.0, 0.61, 0.28) +
      0.19 * reflected * vec3(1.0, 0.45, 0.13) +
      lamp * (bulbs + bounce);
    if (scrim.w > 0.0) {
      // Preview the finite aperture. The study evaluates occlusion independently.
      float z = panel.z + scrim.y - scrim.x * (1.0 - square(2.0 * at.x / panel.x));
      float h = at.z + (z + at.y) * scrim.z;
      float coverage = 1.0 - smoothstep(0.5 * panel.y - 0.35, 0.5 * panel.y + 0.35, abs(h));
      float beam = max(0.0, -n.y + n.z * scrim.z);
      light += vec3(0.54, 0.62, 0.65) * coverage * beam;
    }
    float sheen = 0.032 * square(grazing) * (0.48 + sky + rim);
    vec3 linear = pow(ink, vec3(2.25)) * light * rib * lip;
    vec3 print = sqrt(1.0 - exp(-linear)) * paper + sheen;
    float vermilion = smoothstep(0.22, 0.61, ink.r - ink.g);
    print = print * vec3(1.08, 0.97, 1.10) - vec3(0.124, 0.106, 0.098);
    print += vermilion * vec3(0.086, 0.10, 0.156);
    print.gb *= 0.93 + 0.07 * smoothstep(0.51, 5.3, course);
    if (!gl_FrontFacing) print *= vec3(1.05, 0.84, 0.65);
    gl_FragColor = exposed(print);
  }
`
