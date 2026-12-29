/** Build the portable tea service. glTF 2.0 core, metres, Y up, embedded PNGs. */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import * as T from 'three'
import * as mikk from 'three/addons/libs/mikktspace.module.js'
import assert from 'node:assert/strict'
import { Asset } from '../court/binary.mjs'
import { arm } from '../../web/tea/poses.js'
import { beat, length, ritual } from '../../web/tea/ritual.mjs'
import { compressed as stable, raw, knots, frames, base, faces } from './blend-shapes.mjs'

const source = new URL('../../.local/tea/play/', import.meta.url)
const dest = new URL('../../dist/', import.meta.url)
await mkdir(dest, { recursive: true })
const compare = process.argv.includes('--before')
const compressed = compare ? raw : stable
const clear = !process.argv.includes('--opaque')
const filename = compare ? 'yuja-before.glb' : clear ? 'yuja-house.glb' : 'yuja-opaque.glb'
const kit = new Asset('Yuja')
const { json } = kit
if (clear)
  json.extensionsUsed = ['KHR_materials_ior', 'KHR_materials_transmission', 'KHR_materials_volume']
function liquid(amount, volume = null) {
  const extensions = {
    KHR_materials_ior: { ior: 1.334 },
    KHR_materials_transmission: { transmissionFactor: amount },
  }
  if (volume) extensions.KHR_materials_volume = volume
  return extensions
}
json.asset.generator = 'Realism Lab • Yuja House'
const info = JSON.parse(await readFile(new URL('service.json', source)))
const bin = await readFile(new URL('glaze.bin', source))
const keys = new Map()
let cursor = 0
const take = (n) => {
  const a = bin.subarray(cursor, cursor + n)
  cursor += n
  return Uint8Array.from(a)
}
const map = (name) => kit.image(name, new URL('images/' + name + '.png', source))
const name = (x) => x[0].toUpperCase() + x.slice(1)
async function paint(tag) {
  if (keys.has(tag)) return keys.get(tag)
  const def = info.materials[tag]
  const pbr = {
    baseColorFactor: [...def.tint.map((x) => Math.min(1, x)), 1],
    metallicFactor: def.metal,
    roughnessFactor: def.rough,
  }
  const item = { name: name(tag), doubleSided: true, pbrMetallicRoughness: pbr }
  async function texture(base, normal, scale, mr, color = [1, 1, 1]) {
    pbr.baseColorFactor = [...color, 1]
    if (base) pbr.baseColorTexture = { index: await map(base) }
    if (normal) item.normalTexture = { index: await map(normal + '-normal'), scale }
    if (mr) {
      pbr.roughnessFactor = 1
      pbr.metallicFactor = tag === 'bloom' ? 1 : 0
      pbr.metallicRoughnessTexture = { index: await map(mr + '-mr') }
    }
  }
  if (tag === 'table') await texture('oak', 'oak', 0.58, 'oak', [0.537, 0.558, 0.465])
  if (tag === 'wood') {
    await texture('walnut', null, 0, 'walnut', [0.571, 0.442, 0.342])
    pbr.roughnessFactor = 0.82
  }
  if (tag === 'plain' || tag === 'bloom')
    await texture(tag === 'plain' ? 'celadon' : 'plum', 'plum', 0.72, 'plum')
  if (tag === 'Flesh') await texture('peel', 'peel', 0.65, 'peel')
  if (tag === 'silk') await texture(null, 'cloth', 0.93, null, def.tint)
  if (tag === 'mint' || tag === 'garden')
    await texture('mint', 'mint', 0.69, 'mint', tag === 'garden' ? [1, 0.91, 0.78] : [1, 1, 1])
  if (tag === 'tea') {
    pbr.baseColorFactor = [0.164, 0.052, 0.009, 1]
    pbr.metallicFactor = 0.06
    pbr.roughnessFactor = 0.105
    if (clear) {
      pbr.baseColorFactor = [0.837, 0.512, 0.277, 1]
      pbr.metallicFactor = 0
      item.doubleSided = false
      item.extensions = liquid(0.887, {
        thicknessFactor: 0.029,
        attenuationDistance: 0.029,
        attenuationColor: [0.918, 0.46, 0.207],
      })
    }
  }
  if (tag === 'foam') pbr.baseColorFactor = [0.247, 0.119, 0.041, 1]
  if (tag === 'droplet') pbr.baseColorFactor = [0.129, 0.281, 0.074, 1]
  const id = kit.push('materials', item)
  keys.set(tag, id)
  return id
}

// glTF's image origin is at the top left. Preserve tangent discontinuities when
// indexing the triangle-corner result. Add a neutral tangent at a degenerate UV.
await mikk.ready
function tangentStream(p, n, uv, ids) {
  const expand = (a, width) => {
    const v = new Float32Array(ids.length * width)
    for (let i = 0; i < ids.length; i++)
      for (let j = 0; j < width; j++) v[i * width + j] = a[ids[i] * width + j]
    return v
  }
  const corners = mikk.generateTangents(expand(p, 3), expand(n, 3), expand(uv, 2))
  const tangent = [],
    original = [],
    lookup = new Map()
  const index = new Uint32Array(ids.length)
  const v = new T.Vector3(),
    normal = new T.Vector3()
  for (let i = 0; i < ids.length; i++) {
    normal.fromArray(n, ids[i] * 3)
    v.fromArray(corners, 4 * i)
    v.addScaledVector(normal, -v.dot(normal))
    if (!(v.lengthSq() > 1e-10)) {
      if (Math.abs(normal.y) < 0.83) v.set(0, 1, 0)
      else v.set(1, 0, 0)
      v.cross(normal)
    }
    v.normalize()
    const w = corners[4 * i + 3] > 0 ? -1 : 1
    const id = [ids[i], ...v.toArray().map((x) => Math.round(x * 1e5)), w].join(',')
    if (!lookup.has(id)) {
      lookup.set(id, original.length)
      original.push(ids[i])
      tangent.push(v.x, v.y, v.z, w)
    }
    index[i] = lookup.get(id)
  }
  return { tangent: Float32Array.from(tangent), original, index }
}

function geometry(row, mat) {
  const size = row.vertices
  const atoms = new Float32Array(take(size * 32).buffer)
  const ids = new Uint32Array(take(row.triangles * 12).buffer)
  const shade = take(size)
  const p = new Float32Array(size * 3),
    n = p.slice(),
    uv = new Float32Array(size * 2)
  const color = new Uint8Array(size * 4)
  for (let i = 0; i < size; i++) {
    for (let k = 0; k < 3; k++) {
      p[i * 3 + k] = atoms[i * 8 + k] * 0.001
      n[i * 3 + k] = atoms[i * 8 + 3 + k]
      color[i * 4 + k] = Math.round(255 * 0.46 + 0.54 * shade[i])
    }
    color[i * 4 + 3] = 255
    uv.set([atoms[i * 8 + 6], 1 - atoms[i * 8 + 7]], i * 2)
  }
  const attributes = {}
  let index = ids,
    original = null
  const material = json.materials[mat]
  if (material.normalTexture) {
    const groups = tangentStream(p, n, uv, ids)
    attributes.TANGENT = [groups.tangent, 'VEC4']
    index = groups.index
    original = groups.original
  }
  function copy(a, width) {
    if (!original) return a
    const result = new a.constructor(original.length * width)
    for (const [i, k] of original.entries())
      for (let j = 0; j < width; j++) result[width * i + j] = a[width * k + j]
    return result
  }
  attributes.POSITION = [copy(p, 3), 'VEC3']
  attributes.NORMAL = [copy(n, 3), 'VEC3']
  if (material.normalTexture || material.pbrMetallicRoughness.baseColorTexture)
    attributes.TEXCOORD_0 = [copy(uv, 2), 'VEC2']
  if (shade.some((v) => v !== 255)) attributes.COLOR_0 = [copy(color, 4), 'VEC4', true]
  const compact = attributes.POSITION[0].length < 3 * 65535 ? Uint16Array.from(index) : index
  return { ...kit.add(attributes, compact), material: mat }
}

const labels = {
  table: 'Tea table',
  wrap: 'Bojagi',
  tray: 'Walnut tray',
  pot: 'Kettle',
  cup: 'Cloud cup',
  stand: 'Twelve folds',
  spoon: 'Brass spoon',
  dish: 'Fruit boat',
  caddy: 'Tea caddy',
  leaves: 'Loose leaves',
  tea: 'Amber tea',
  foam: 'Edge bubbles',
  pearl: 'Peel bubbles',
  mint: 'Peppermint',
  yuja: 'Yuja slice',
  bloom: 'Chrysanthemum',
  jet: 'Jet',
}
const batches = {}
for (const row of info.parts) {
  const out = (batches[row.kind] ??= [])
  out.push(geometry(row, await paint(row.material)))
}
assert.equal(cursor, bin.length)
const ids = {}
function part(kind, mesh) {
  const name = labels[kind]
  ids[kind] = kit.push('nodes', { name, mesh: kit.push('meshes', { name, ...mesh }) })
}
for (const [kind, primitives] of Object.entries(batches)) part(kind, { primitives })

const fluid = kit.push('materials', {
  name: 'Pour',
  doubleSided: true,
  pbrMetallicRoughness: {
    baseColorFactor: [0.449, 0.196, 0.045, 0.72],
    roughnessFactor: 0.095,
    metallicFactor: 0.18,
  },
  alphaMode: 'BLEND',
})
if (clear) {
  const fluidMaterial = json.materials[fluid]
  fluidMaterial.extensions = liquid(0.694)
  fluidMaterial.alphaMode = 'OPAQUE'
  fluidMaterial.pbrMetallicRoughness.baseColorFactor = [0.849, 0.533, 0.296, 1]
  fluidMaterial.pbrMetallicRoughness.metallicFactor = 0
}
const metres = (a) => Float32Array.from(a, (v) => v * 0.001)
const primitive = kit.add(
  { POSITION: [metres(compressed.base), 'VEC3'], NORMAL: [frames[base].n, 'VEC3'] },
  faces,
)
primitive.material = fluid
primitive.targets = compressed.targets.map((delta) => ({
  POSITION: kit.accessor(metres(delta), 'VEC3', { target: 34962, range: true }),
}))
part('jet', {
  primitives: [primitive],
  weights: [...compressed.weights.at(-1)],
  extras: { targetNames: primitive.targets.map((_, i) => 'Flow ' + (i + 1)) },
})

const trims = ['yuja', 'bloom', 'mint']
json.scenes = [{ name: 'Yuja House', nodes: Object.values(ids) }]
// Godot decomposes the bind transform. Use a nonzero size below the tray.
const folded = 0.001
for (const key of ['mint', 'bloom']) json.nodes[ids[key]].scale = [folded, folded, folded]
json.extras = {
  project: 'https://github.com/dlcksghl159/realism-lab/tree/main/studies/tea',
  lengthUnit: 'metre',
  lip: info.lip.map((v) => v * 0.001),
  service: 'Yuja House',
  lightReference: info.lights.map((l) =>
    Object.fromEntries(
      Object.entries(l).map(([k, v]) => [
        k,
        ['center', 'width', 'height'].includes(k) ? v.map((n) => n * 0.001) : v,
      ]),
    ),
  ),
  maps: 'Poly Haven CC0 • Wood Table Worn, American Walnut Veneer, Waffle Pique Cotton',
}

const motion = { name: 'Pour', channels: [], samplers: [] }
const input = (a) => kit.accessor(Float32Array.from(a), 'SCALAR', { range: true })
function track(kind, path, times, data) {
  const type = path === 'rotation' ? 'VEC4' : path === 'weights' ? 'SCALAR' : 'VEC3'
  const output = kit.accessor(Float32Array.from(data.flat()), type)
  const sampler = motion.samplers.push({ input: times, output, interpolation: 'LINEAR' }) - 1
  motion.channels.push({ sampler, target: { node: ids[kind], path } })
}
const ts = [
  ...new Set([
    0,
    ...Array.from({ length: 180 }, (_, i) => (i + 1) / 60),
    ritual.lead,
    ritual.lead + ritual.run,
    length,
  ]),
].sort((a, b) => a - b)
const regular = input(ts)
const position = arm(info)
const matrix = new T.Matrix4(),
  p = new T.Vector3(),
  rot = new T.Quaternion(),
  scale = new T.Vector3()
const transforms = ts.map((t) => {
  position(t, matrix)
  matrix.decompose(p, rot, scale)
  const frame = beat(t)
  return { frame, p: p.clone().multiplyScalar(0.001).toArray(), q: rot.toArray() }
})
track(
  'pot',
  'translation',
  regular,
  transforms.map((k) => k.p),
)
track(
  'pot',
  'rotation',
  regular,
  transforms.map((k) => k.q),
)
for (const group of [...trims, 'pearl']) {
  track(
    group,
    'translation',
    regular,
    transforms.map(({ frame: f }) =>
      [f.drift[0], f.height - info.liquid + (group === 'pearl' ? 0 : f.bob), f.drift[1]].map(
        (x) => x * 0.001,
      ),
    ),
  )
}
for (const group of ['tea', 'foam']) {
  const bottom = 49.5
  const vertical = (f) => (group === 'foam' ? 1 : (f.height - bottom) / (info.liquid - bottom))
  track(
    group,
    'translation',
    regular,
    transforms.map(({ frame: f }) => [
      0,
      (group === 'foam' ? f.height - info.liquid : bottom * (1 - vertical(f))) * 0.001,
      0,
    ]),
  )
  track(
    group,
    'scale',
    regular,
    transforms.map(({ frame: f }) => [f.radius / 40.956, vertical(f), f.radius / 40.956]),
  )
}
const samples = compressed.weights.map((w) => [...w])
track('jet', 'weights', input([0, ...knots, length]), [samples[0], ...samples, samples.at(-1)])
// One shared scene. Loading a single glTF scene must not orphan any animation track.
const ends = input([0, length])
const switches = [folded, 1].map((on) => kit.accessor(new Float32Array(6).fill(on), 'VEC3'))
json.animations = trims.map((choice) => {
  const clip = structuredClone(motion)
  clip.name = 'Pour ' + name(choice)
  for (const k of [...trims, 'pearl']) {
    const on = (k === 'pearl' ? 'yuja' : k) === choice
    const sampler = clip.samplers.push({ input: ends, output: switches[+on], interpolation: 'STEP' }) - 1
    clip.channels.push({ sampler, target: { node: ids[k], path: 'scale' } })
  }
  return clip
})
const result = await kit.save(filename, dest)
console.log(result)
assert.equal(result.validator.warnings, 0)
await writeFile(new URL(filename + '.sha256', dest), result.sha256 + '  ' + filename + '\n')
if (clear && !compare)
  await writeFile(
    new URL('service.json', import.meta.url),
    JSON.stringify(
      {
        ...result,
        materials: json.materials.length,
        images: json.images.length,
        scenes: json.scenes.map((s) => s.name),
        animations: json.animations.map((a) => [a.name, a.channels.length]),
      },
      null,
      2,
    ) + '\n',
  )
