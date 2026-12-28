/** Preserve the poseable vertices across material seams. Each glTF primitive owns its vertex range. */
import * as Mikk from 'three/addons/libs/mikktspace.module.js'
import { Vector3, Color } from 'three'
import assert from 'node:assert/strict'
import { kit } from './skin-source.mjs'
const names = [
  'Coat',
  'Brass',
  'Bronze',
  'Filigree',
  'Linen',
  'Dark strap',
  'Leather',
  'Cord',
  'Blued steel',
  'Stone inlay',
  'Lacquer',
  'Lining',
  'Sash',
  'Sleeve',
  'Iron',
  'Dark steel',
  'Sole',
  'Steel',
  'Blade',
  'Recess',
  'Eyes',
  'Bead',
  'Thread',
]
const pigments = [
  [0x14536a, 0xa7b9bc, 0xf0ac47, 0xe2e6dc],
  [0xb52b22, 0x3a383d, 0xebe1c0, 0xc52619],
].map((row) => row.map((v) => new Color(v).convertLinearToSRGB()))
const channel = [-1, 0, 1, 2, 0, 3, -1, -1, -1, -1]
const sat = (v) => Math.max(0, Math.min(v, 1))
function dye(kind, tone) {
  return pigments[tone][channel[kind]] || new Color(1, 1, 1)
}
function finish(kind) {
  return [1, 2, 3, 5, 9].includes(kind) ? 'silk' : kind === 6 ? 'leather' : 'iron'
}
// Mikktspace may split a single vertex into corners with distinct tangents.
// Reindex using the source ID and tangent. Never weld across joint weights.
export async function tangentSplit(p, n, uv, tri) {
  await Mikk.ready
  const expand = (src, k) => {
    const v = new Float32Array(tri.length * k)
    for (let i = 0; i < tri.length; i++) for (let j = 0; j < k; j++) v[i * k + j] = src[tri[i] * k + j]
    return v
  }
  const all = Mikk.generateTangents(expand(p, 3), expand(n, 3), expand(uv, 2))
  const ids = [],
    indexes = [],
    tangents = [],
    table = new Map()
  for (let j = 0; j < tri.length; j++) {
    const i = tri[j],
      k = j * 4
    const key = i + ' ' + all[k] + ' ' + all[k + 1] + ' ' + all[k + 2] + ' ' + all[k + 3]
    if (!table.has(key)) {
      table.set(key, ids.length)
      ids.push(i)
      const tangent = new Vector3().fromArray(all, k)
      const normal = new Vector3().fromArray(n, i * 3)
      tangent.addScaledVector(normal, -tangent.dot(normal))
      if (tangent.lengthSq() < 1e-10)
        tangent.crossVectors(
          normal,
          Math.abs(normal.y) > 0.8 ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0),
        )
      tangent.normalize()
      assert(Number.isFinite(tangent.x) && Math.abs(all[k + 3]) === 1)
      tangents.push(...tangent.toArray(), -all[k + 3])
    }
    indexes.push(table.get(key))
  }
  const attr = (src, k, Type = Float32Array) => {
    const a = new Type(ids.length * k)
    for (let i = 0; i < ids.length; i++) for (let j = 0; j < k; j++) a[k * i + j] = src[ids[i] * k + j]
    return a
  }
  const Index = ids.length >= 65535 ? Uint32Array : Uint16Array
  return {
    ids,
    indices: Index.from(indexes),
    attr,
    values: {
      POSITION: [attr(p, 3), 'VEC3'],
      NORMAL: [attr(n, 3), 'VEC3'],
      TANGENT: [Float32Array.from(tangents), 'VEC4'],
      TEXCOORD_0: [attr(uv, 2), 'VEC2'],
    },
  }
}
export async function character(m) {
  const { position: p, normal: n, uv: u, paint: d, surface: props, links: j } = m.geometry.attributes
  const groups = new Map(),
    tri = m.geometry.index.array
  const bytes = (a, i, k) => Math.round(a.getComponent(i, k) * 255)
  const material = (i) => [bytes(d, i, 3), bytes(props, i, 0), bytes(props, i, 2)].join('-')
  for (let k = 0; k < tri.length; k += 3) {
    const a = tri[k],
      b = tri[k + 1],
      c = tri[k + 2]
    const key = material(a)
    assert(key === material(b) && key === material(c))
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(a, b, c)
  }
  assert(groups.size === names.length)
  const pieces = []
  for (const [key, faces] of groups) {
    const [kind, rough, metal] = key.split('-').map(Number)
    const category = finish(kind)
    const scale = category === 'silk' ? 4.3 : category === 'leather' ? 3.6 : kind === 7 ? 2 : 3.1
    const positions = [],
      normals = [],
      uv = [],
      joints = [],
      weights = [],
      paint = [],
      ids = []
    const top = new Color(0, 0, 0)
    const index = new Map()
    for (const i of faces) {
      if (index.has(i)) continue
      index.set(i, ids.length)
      ids.push(i)
      positions.push(p.getX(i) * m.scale, p.getY(i) * m.scale, p.getZ(i) * m.scale)
      normals.push(...new Vector3().fromBufferAttribute(n, i).normalize().toArray())
      uv.push(u.getX(i) * 0.00025 * scale, u.getY(i) * 0.00025 * scale)
      const b = j.getZ(i)
      const pair = [
        [j.getX(i), 255 - b],
        [j.getY(i), b],
      ].sort((a, b) => b[1] - a[1])
      joints.push(pair[0][0], pair[1][1] ? pair[1][0] : 0, 0, 0)
      weights.push(pair[0][1], pair[1][1], 0, 0)
      const raw = new Color(d.getX(i), d.getY(i), d.getZ(i))
      top.r = Math.max(top.r, raw.r)
      top.g = Math.max(top.g, raw.g)
      top.b = Math.max(top.b, raw.b)
      const t = sat((props.getY(i) - 0.055) / 0.896)
      paint.push({ raw, occ: 0.094 + 0.906 * t * t * (3 - 2 * t) })
    }
    const split = await tangentSplit(
      positions,
      normals,
      uv,
      faces.map((i) => index.get(i)),
    )
    const colors = []
    const ref = top.clone().convertSRGBToLinear().toArray()
    for (const { raw, occ } of paint) {
      const strength = (0.38 + 0.62 * occ) * (kind === 5 ? 0.73 : 1)
      const c = raw.convertSRGBToLinear().toArray()
      colors.push(
        ...c.map((x, k) => Math.round(65535 * sat((strength * x) / Math.max(1e-8, ref[k])))),
        65535,
      )
    }
    const source = split.ids.map((i) => ids[i])
    for (let k = 0; k < faces.length; k++) assert.equal(source[split.indices[k]], faces[k])
    const attributes = {
      ...split.values,
      COLOR_0: [split.attr(colors, 4, Uint16Array), 'VEC4', true],
      JOINTS_0: [split.attr(joints, 4, Uint8Array), 'VEC4'],
      WEIGHTS_0: [split.attr(weights, 4, Uint8Array), 'VEC4', true],
    }
    pieces.push({
      source,
      attributes,
      indices: split.indices,
      name: names[pieces.length],
      kind,
      category,
      top,
      rough,
      metal,
    })
  }
  return pieces
}
export async function addGuards(asset, pieces) {
  const surfaces = []
  for (const item of pieces) {
    const { attributes, indices, category } = item
    const normal = await asset.image(category + ' slopes', new URL(category + '-normal.png', kit))
    const finish = await asset.image(category + ' roughness', new URL(category + '-finish.png', kit))
    surfaces.push({ ...asset.add(attributes, indices), normal, finish })
  }
  const library = new Map()
  return function mesh(tag, tone) {
    const primitives = pieces.map(({ name, kind, top, rough, metal }, i) => {
      const { normal, finish, ...data } = surfaces[i]
      const tinted = channel[kind] >= 0
      const title = (tinted ? tag + ' ' : '') + name
      if (!library.has(title)) {
        const c = top.clone().multiply(dye(kind, tone)).convertSRGBToLinear().toArray()
        const material = {
          name: title,
          doubleSided: true,
          pbrMetallicRoughness: {
            baseColorFactor: [...c.map(sat), 1],
            metallicFactor: metal / 255,
            roughnessFactor: sat((rough / 255 + (metal > 190 && kind !== 7 ? 0.039 : 0)) / 0.75),
            metallicRoughnessTexture: { index: finish },
          },
          normalTexture: { index: normal, scale: kind === 7 ? 0.5 : 1 },
        }
        if (kind === 8) material.emissiveFactor = c
        library.set(title, asset.push('materials', material))
      }
      return { ...data, material: library.get(title) }
    })
    return asset.push('meshes', { name: tag + ' suit', primitives })
  }
}
