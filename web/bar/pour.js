import * as T from 'three'
import { fluid, dyeCode } from './dye.js'
import { flowAt, startY, radius, slope, surface } from './shot.js'

const { PI, cos, sin, exp, hypot } = Math
function extend(material, key, uniforms, head, body) {
  const before = material.onBeforeCompile
  material.onBeforeCompile = (shader) => {
    before(shader)
    Object.assign(shader.uniforms, uniforms)
    shader.fragmentShader =
      head + shader.fragmentShader.replace('#include <map_fragment>', '$&\n' + body)
  }
  material.defines = { ...material.defines, [key]: 1 }
  material.needsUpdate = true
}

// The jet advects two channels of a periodic field. It is in pump time,
// independent of the stationary Blender coordinates used for painted parts.
function jetTexture() {
  const n = 64
  const data = new Uint8Array(n * n * n * 2)
  let state = 41825
  for (let i = 0; i < data.length * 2; i++) {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    if ((i & 3) < 2) data[(i >> 2) * 2 + (i & 1)] = state >>> 24
  }
  const t = new T.Data3DTexture(data, n, n, n)
  t.format = T.RGFormat
  t.type = T.UnsignedByteType
  t.wrapS = t.wrapT = t.wrapR = T.RepeatWrapping
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.needsUpdate = true
  return t
}

function ribbon(app) {
  const n = app.quality ? 22 : 12
  const height = app.quality ? 104 : 55
  const vertices = (height + 1) * n
  const geom = new T.BufferGeometry()
  const xyz = new T.BufferAttribute(new Float32Array(vertices * 3), 3).setUsage(T.DynamicDrawUsage)
  const depth = new T.BufferAttribute(new Float32Array(vertices), 1).setUsage(T.DynamicDrawUsage)
  const light = new T.BufferAttribute(new Float32Array(vertices * 4), 4)
  const tri = []
  for (let j = 0; j <= height; j++)
    for (let k = 0; k < n; k++) {
      const v = j * n + k
      const next = j * n + ((k + 1) % n)
      if (j < height) tri.push(v, v + n, next + n, v, next + n, next)
      light.setXYZW(v, 0.312, 0.249, 0.19, 0.92)
    }
  for (let k = 1; k < n - 1; k++) {
    const last = n * height
    tri.push(0, k, k + 1, last, last + k + 1, last + k)
  }
  geom.setIndex(tri)
  geom.setAttribute('position', xyz)
  geom.setAttribute('streamTime', depth)
  geom.setAttribute('_fill', light)
  const mat = new T.MeshPhysicalMaterial({
    roughness: 0.138,
    metalness: 0,
    clearcoat: 0.46,
    clearcoatRoughness: 0.076,
    ior: 1.34,
  })
  app.coat(mat)
  const before = mat.onBeforeCompile
  mat.onBeforeCompile = (shader) => {
    before(shader)
    shader.vertexShader =
      'attribute float streamTime;\nvarying float atNozzle;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '$&\natNozzle=streamTime;')
  }
  extend(
    mat,
    'FALLING_JET',
    { jetDye: { value: jetTexture() } },
    `
  precision highp sampler3D;
  varying float atNozzle;
  uniform sampler3D jetDye;
 `,
    `
  vec3 q=vec3(vStage.x*20.,vStage.z*20.,atNozzle*.92);
  float tint=clamp((texture(jetDye,q).r*.68+texture(jetDye,q*2.32).g*.32-.21)*1.82,0.,1.);
  vec3 dark=vec3(.046,.0022,.00037),mid=vec3(.24,.046,.0052),warm=vec3(.625,.178,.024);
  diffuseColor.rgb=tint<.5?mix(dark,mid,2.*tint):mix(mid,warm,2.*tint-1.);
 `,
  )
  const mesh = new T.Mesh(geom, mat)
  mesh.name = 'Extraction'
  mesh.position.set(0, 0.1429, 0.099)
  mesh.frustumCulled = false
  mesh.visible = false
  app.scene.add(mesh)
  function set(s) {
    mesh.visible = s.jet
    if (!mesh.visible) return
    for (let j = 0; j <= height; j++) {
      const d = s.z0 + (s.z1 - s.z0) * (j / height) ** 1.46
      const p = flowAt(d, s.t)
      const time = s.t - p.age
      const phase = 8.11 * time + 1.55 * sin(31.2 * s.t - 0.151 * d)
      const head = Math.sqrt(Math.min(1, 0.04 + Math.max(0, s.z1 - d) * 1.6))
      const tail = s.z0 > 0 ? Math.sqrt(Math.min(1, 0.012 + Math.max(0, d - s.z0) * 1.35)) : 1
      const weight = (p.r + 1.46 * exp(-1.16 * d)) * head * tail
      for (let k = 0; k < n; k++) {
        const angle = (2 * PI * k) / n
        const r = weight * (1 + 0.021 * sin(4 * angle + phase) + 0.043 * sin(2 * angle - 2.06 * phase))
        const i = j * n + k
        xyz.setXYZ(i, (p.x + r * cos(angle)) * 0.001, -d * 0.001, -(p.y + r * sin(angle)) * 0.001)
        depth.setX(i, time)
      }
    }
    xyz.needsUpdate = true
    depth.needsUpdate = true
    geom.computeVertexNormals()
  }
  return { mesh, set }
}

function liquidNode(node) {
  const pieces = []
  node.traverse((o) => {
    if (!o.isMesh) return
    const geom = o.geometry
    const src = geom.attributes.position,
      normal = geom.attributes.normal
    const points = new Float32Array(src.count * 3),
      ns = new Float32Array(points.length)
    for (let j = 0; j < src.count; j++) {
      points[j * 3] = src.getX(j)
      points[j * 3 + 1] = src.getY(j)
      points[j * 3 + 2] = src.getZ(j)
      ns[j * 3] = normal.getX(j)
      ns[j * 3 + 1] = normal.getY(j)
      ns[j * 3 + 2] = normal.getZ(j)
    }
    const pos = new T.BufferAttribute(points.slice(), 3).setUsage(T.DynamicDrawUsage)
    const norm = new T.BufferAttribute(ns.slice(), 3).setUsage(T.DynamicDrawUsage)
    geom.setAttribute('position', pos)
    geom.setAttribute('normal', norm)
    pieces.push({ points, ns, pos, norm, material: o.material })
  })
  return { node, pieces }
}

function ripple(part, s, tilt) {
  const h = s.h
  const scale = 1 + (h * slope) / radius
  part.node.position.y = (startY + h) * 0.001
  part.node.scale.set(scale, 1, scale)
  const hit = flowAt(s.level, s.t)
  for (const { points, ns, pos, norm } of part.pieces) {
    if (s.response <= 0) {
      pos.array.set(points)
      norm.array.set(ns)
    } else {
      for (let j = 0; j < points.length; j += 3) {
        const x = points[j] * 1000 * scale - hit.x
        const z = points[j + 2] * 1000 * scale + hit.y
        const r = hypot(x, z)
        const y = surface(r, s.t)
        pos.array[j + 1] = points[j + 1] + y * s.response * 0.001
        if (tilt) {
          const g = (s.response * (surface(r + 0.038, s.t) - y)) / (0.038 * Math.max(0.001, r))
          const a = ns[j] - g * x,
            b = ns[j + 1],
            c = ns[j + 2] - g * z
          const inv = 1 / Math.max(1e-8, Math.sqrt(a * a + b * b + c * c))
          norm.array[j] = a * inv
          norm.array[j + 1] = b * inv
          norm.array[j + 2] = c * inv
        }
      }
    }
    pos.needsUpdate = true
    norm.needsUpdate = true
  }
}

export async function equipment(app) {
  const jet = ribbon(app)
  const field = await fluid(app.renderer, app.software)
  const pool = liquidNode(app.nodes.pool)
  const dots = liquidNode(app.nodes.bubbles)
  const moving = { value: 0 }
  for (const { material } of pool.pieces) {
    extend(
      material,
      'MILK_LAYER',
      { moving, staticLayer: { value: field.staticData }, concentration: { value: field.dyeMap } },
      dyeCode,
      'if(moving>0.)diffuseColor.rgb=mix(diffuseColor.rgb,coffee(vec2(vMapUv.x,1.-vMapUv.y)),moving);',
    )
  }
  const pilot = []
  app.nodes.pilot.traverse((o) => {
    if (o.isMesh) pilot.push([o.material, o.material.emissiveIntensity])
  })
  let revision = ''
  function show(state) {
    const key = state.phase + ':' + state.time + ':' + state.end
    if (revision === key) return
    revision = key
    app.status.liquidRevision = key
    app.nodes.needle.rotation.z = ((131 - (262 * state.bar) / 12) * PI) / 180
    app.nodes.switch.rotation.x = state.flowing ? -1.065 : 0
    for (const [m, intensity] of pilot) m.emissiveIntensity = intensity * (state.flowing ? 1.8 : 1)
    jet.set(state)
    ripple(pool, state, true)
    ripple(dots, state, false)
    const frame = field.show(state)
    moving.value = Math.min(1, frame / 3)
  }
  return { show, jet, field, pool, dots }
}
