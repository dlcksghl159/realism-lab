import * as T from 'three'
import { decode } from '../court/mesh.js'
import { sprigMips } from './sprig.mjs'
import roomShader from './room.glsl'
import vertexShader from './finish.vert.glsl'
import fragmentShader from './finish.frag.glsl'

// One repeatable tile shared by every object. Four frequencies in a single read.
// Mip levels belong to the texture so the grain settles when the camera pulls back.
function fibre() {
  let seed = 134618
  const word = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const table = Array.from({ length: 65536 }, word)
  const at = (x, y, n) => table[(x & (n - 1)) + ((y & (n - 1)) << 8)]
  function noise(x, y, n) {
    x *= n
    y *= n
    const i = Math.floor(x),
      j = Math.floor(y)
    let a = x - i,
      b = y - j
    a = a * a * (3 - 2 * a)
    b = b * b * (3 - 2 * b)
    return (
      (at(i, j, n) * (1 - a) + at(i + 1, j, n) * a) * (1 - b) +
      (at(i, j + 1, n) * (1 - a) + at(i + 1, j + 1, n) * a) * b
    )
  }
  const n = 256,
    data = new Uint8ClampedArray(n * n * 4)
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const i = (y * n + x) * 4,
        u = x / n,
        v = y / n
      const slow = noise(u, v, 8)
      const mid = noise(u, v, 32)
      const dust = noise(u, v, 128)
      data[i] = (slow * 0.634 + mid * 0.253 + dust * 0.113) * 255
      data[i + 1] = (mid * 0.512 + dust * 0.316 + word() * 0.172) * 255
      data[i + 2] = (dust * 0.547 + word() * 0.453) * 255
      data[i + 3] = (noise(u, v, 16) * 0.352 + noise(u, v, 64) * 0.49 + word() * 0.158) * 255
    }
  const tile = new T.DataTexture(new Uint8Array(data.buffer), n, n)
  tile.wrapS = tile.wrapT = T.RepeatWrapping
  tile.magFilter = T.LinearFilter
  tile.minFilter = T.LinearMipmapLinearFilter
  tile.generateMipmaps = true
  tile.needsUpdate = true
  return tile
}

function leafMap() {
  const mipmaps = sprigMips()
  const { data, width, height } = mipmaps[0]
  const tile = new T.DataTexture(data, width, height)
  tile.mipmaps = mipmaps
  tile.magFilter = T.LinearFilter
  tile.minFilter = T.LinearMipmapLinearFilter
  tile.needsUpdate = true
  return tile
}

export function paint(fine = true, multisample = false, room = false) {
  const common = {
    fibre: { value: fibre() },
    seconds: { value: 0 },
    swayShift: { value: new T.Vector3() },
    streamShift: { value: new T.Vector4() },
    crestShift: { value: new T.Vector2() },
    studio: { value: null },
    finiteRoom: { value: 1 },
    probeWeight: { value: 1 },
    softness: { value: 0.95 },
    backgroundGain: { value: 0.287 },
    mirror: { value: 0 },
    riverMap: { value: null },
    riverMatrix: { value: new T.Matrix4() },
    riverRect: { value: new T.Vector4() },
    riverWindow: { value: new T.Vector4() },
    riverMode: { value: fine ? 1 : 0 },
    riverScale: { value: 0.59 },
    wind: { value: 1 },
    sprig: { value: null },
    trimMask: { value: multisample ? 0 : 1 },
    sampleMask: { value: multisample ? 3 : 0 },
    leafMode: { value: 3 },
    sun: { value: new T.Vector3(-0.92, 1.36, -0.51).normalize() },
    dome: { value: new T.Vector3(0.352, 0.409, 0.473) },
    bounce: { value: new T.Vector3(0.157, 0.103, 0.069) },
    direct: { value: new T.Vector3(3.54, 2.94, 2.26) },
    wear: { value: 1 },
    shadow: { value: 1 },
    occlusion: { value: 1 },
    jointVisibility: { value: 1 },
    shade: { value: null },
    inverseGain: { value: 1 },
    lightMatrix: { value: new T.Matrix4() },
    pixel: { value: new T.Vector3() },
  }
  const data = new Map(),
    materials = new Set()
  common.contact = { value: null }
  common.contactStrength = { value: 1 }
  common.contactCount = { value: 0 }
  common.stock = { value: Array.from({ length: 9 }, () => new T.Vector4()) }
  async function footprint(base = './gear/') {
    const response = await fetch(new URL('contact.bin', new URL(base, location.href)))
    if (!response.ok) throw Error('Missing contact field')
    const texels = new Uint8Array(await response.arrayBuffer())
    if (texels.length !== 256 * 160 * 4) throw Error('Contact dimensions')
    const tile = new T.DataTexture(texels, 256, 160)
    tile.minFilter = tile.magFilter = T.LinearFilter
    tile.needsUpdate = true
    common.contact.value = tile
  }
  function ground({ motor, cars }) {
    let i = 0
    for (const a of [motor, ...Object.values(cars)]) {
      common.stock.value[i++].set(a.x, a.z, Math.cos(a.angle), Math.sin(a.angle))
    }
    common.contactCount.value = i
  }
  async function receive(key, base = './gear/') {
    const url = new URL(key + '.bin', new URL(base, location.href))
    const request = fetch(url).then(async (r) => {
      if (!r.ok) throw Error('Missing model ' + key)
      const raw = await decode(await r.arrayBuffer())
      const { geometry, spec } = raw
      if (spec.joints.length > 16) throw Error('Rigid part count')
      geometry.computeBoundingSphere()
      geometry.boundingSphere.center.multiplyScalar(1 / spec.pitch)
      geometry.boundingSphere.radius =
        geometry.boundingSphere.radius / spec.pitch + (spec.joints.length ? 12 : 0)
      return raw
    })
    data.set(key, request)
    return request
  }
  async function load(key, base) {
    return data.get(key) ?? receive(key, base)
  }
  function figure(asset, instances = 0, receives = false, water = false) {
    const { spec, geometry, bones } = asset
    const skin = spec.rests.map(() => new T.Matrix4())
    const defs = {}
    if (room) defs.ROOM = 1
    if (water) defs.BROOK = 1
    if (spec.assembled) defs.ASSEMBLY = 1
    if (fine) defs.FINE = 1
    if (receives) defs.GROUND = 1
    const uniforms = {
      ...common,
      units: { value: 1 / spec.pitch },
      accent: { value: new T.Vector3() },
    }
    if (spec.crown) {
      defs.CROWN = 1
      common.sprig.value ??= leafMap()
      uniforms.crown = { value: spec.crown }
    }
    if (skin.length) {
      defs.RIG = skin.length
      uniforms.bones = { value: skin }
    }
    const coat = new T.ShaderMaterial({
      vertexShader,
      fragmentShader: room ? roomShader + '\n' + fragmentShader : fragmentShader,
      alphaToCoverage: Boolean(spec.crown && multisample),
      side: T.DoubleSide,
      uniforms,
      defines: defs,
    })
    const depth = new T.ShaderMaterial({
      vertexShader,
      fragmentShader: spec.crown
        ? `
        uniform sampler2D sprig;
        uniform float trimMask;
        varying vec3 branch;
        void main(){
          vec2 mask=texture2D(sprig,branch.xy).rg;
          if(branch.z>.5&&mix(mask.r,mask.g,trimMask)<128./255.)discard;
          gl_FragColor=vec4(0.);
        }`
        : 'void main(){gl_FragColor=vec4(0.);}',
      colorWrite: false,
      side: T.DoubleSide,
      uniforms,
      defines: { ...defs, DEPTH_PASS: 1 },
    })
    materials.add(coat)
    materials.add(depth)
    const mesh = instances ? new T.InstancedMesh(geometry, coat, instances) : new T.Mesh(geometry, coat)
    mesh.userData = { skin, bones, rests: spec.rests, coat, depth, accent: uniforms.accent.value }
    return mesh
  }
  function dispose() {
    for (const key of data.keys())
      data.get(key).then(
        (a) => a.geometry.dispose(),
        () => {},
      )
    for (const m of materials) m.dispose()
    common.fibre.value.dispose()
    common.sprig.value?.dispose()
    common.contact.value?.dispose()
    materials.clear()
    data.clear()
  }
  return { common, load, figure, dispose, footprint, ground }
}
