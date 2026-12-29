import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// Real depth behind the counter for the lower views. All pieces share one draw.
export function interior(stage, uniforms) {
  const pieces = []
  const base = 0x57352a,
    dark = 0x2c1e18,
    gold = 0xb17842
  function put(geo, tone, brightness = 1) {
    const color = new T.Color(tone).multiplyScalar(brightness)
    const array = new Float32Array(geo.attributes.position.count * 3)
    for (let j = 0; j < array.length; j += 3) color.toArray(array, j)
    geo.setAttribute('color', new T.BufferAttribute(array, 3))
    pieces.push(geo)
  }
  function beam(x, y, z, l, w, h, tint, energy = 1) {
    const g = new T.BoxGeometry(l, w, h).translate(x, y, z)
    put(g, tint, energy)
  }
  function pot(x, y, z, r, h, tint, shape) {
    const pts = [
      [
        [0, 0],
        [0.71, 0],
        [1, 0.19],
        [0.96, 0.58],
        [0.66, 0.79],
        [0.45, 0.81],
        [0.42, 1],
        [0, 1],
      ],
      [
        [0, 0],
        [0.9, 0],
        [1, 0.1],
        [1, 0.8],
        [0.95, 0.93],
        [0.78, 0.97],
        [0.46, 0.986],
        [0.46, 1],
        [0, 1],
      ],
      [
        [0, 0],
        [0.42, 0.02],
        [0.73, 0.18],
        [1, 0.54],
        [0.86, 0.71],
        [0.25, 0.84],
        [0.33, 0.96],
        [0.37, 1],
        [0, 1],
      ],
    ][shape]
    const vessel = new T.LatheGeometry(
      pts.map(([a, b]) => new T.Vector2(a * r, b * h)),
      24,
    )
    vessel.translate(x, y, z)
    put(vessel, tint, 0.81)
    if (shape === 1) {
      put(
        new T.TorusGeometry(r * 1.018, 2.98, 6, 24).rotateX(Math.PI / 2).translate(x, y + h * 0.71, z),
        gold,
        1.2,
      )
    }
  }
  put(new T.BoxGeometry(1199, 78, 1199).translate(0, -39.28, 0).rotateY(-0.17), base)
  beam(0, -12, -998, 3380, 1600, 44, 0x1a1d17)
  beam(-826, 132, -968, 821, 1274, 24, 0xd9ae7e, 0.517)
  for (let i = 0; i < 12; i++) {
    beam(-1220 + i * 71, 48, -925, 13, 1134, 29, base)
  }
  for (let j = -4; j <= 5; j++) {
    beam(-817, 64 + 76 * j, -931, 811, 13, 29, base)
  }
  beam(-423, 60, -890, 63, 1461, 86, dark)
  beam(-321, -240, -700, 172, 73, 540, base)
  beam(0, -431, -674, 2130, 68, 921, dark)
  for (let x = -248; x <= 980; x += 348) {
    beam(x, -115, -858, 33, 1360, 227, base, 0.638)
    beam(x - 18, -69, -722, 3, 982, 7, gold, 0.39)
  }
  for (const y of [-304, -75, 139, 381]) {
    beam(367, y - 15, -823, 1442, 32, 206, base, 0.503)
    beam(367, y - 13, -716, 1442, 6, 9, dark)
  }
  const colors = [0x436961, 0x996238, 0x305153, 0xb19872, 0x2b2220]
  for (let i = 0; i < 15; i++) {
    const x = -168 + 114 * i
    pot(x, -74, -785, 38 + 8 * Math.sin(i), [132, 156, 88, 192, 96][i % 5], colors[i % 5], i % 3)
    pot(x - 29, 139, -776, 47, 108 + 34 * Math.cos(i), colors[(i + 1) % 5], 1)
    pot(x + 16, -304, -817, 42, 128, colors[(i + 2) % 5], (i + 1) % 3)
  }
  // A post and the end of a second screen wrap behind the near edge at oblique angles.
  beam(-676, 120, -490, 132, 1185, 118, base, 0.563)
  beam(-895, -121, -20, 41, 1335, 1925, 0x663b23, 0.62)
  beam(994, -72, 204, 38, 1480, 2340, 0x42342b, 0.64)
  const g = mergeGeometries(pieces)
  for (const mesh of pieces) mesh.dispose()
  const material = new T.ShaderMaterial({
    uniforms,
    vertexColors: true,
    toneMapped: false,
    vertexShader: `varying vec3 albedo,n,p;
      void main(){albedo=color;n=normal;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `varying vec3 albedo,n,p;
      uniform float exposure;
      void main(){
        vec3 norm=normalize(n),l=normalize(vec3(-.96,.375,.241));
        vec3 r=reflect(normalize(p-cameraPosition),norm);
        vec3 side=vec3(.174,.181,.20)+vec3(.611,.451,.282)*max(0.,dot(norm,l));
        float shine=.172*pow(max(0.,dot(r,l)),13.);
        float darken=.29+.69*smoothstep(-291.,85.,p.y);
        vec3 c=(albedo*side+shine*vec3(1.,.732,.416))*darken;
        gl_FragColor=vec4((c*.397+vec3(.0037,.003,.0023))*exposure,1.);
      }`,
  })
  const screen = new T.Mesh(g, material)
  stage.add(screen)
  return () => {
    g.dispose()
    material.dispose()
  }
}
