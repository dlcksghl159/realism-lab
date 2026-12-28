/** Does any light sleeve triangle cross the metal of this arm? */
import assert from 'node:assert/strict'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { Box3, Vector3, BufferGeometry, Float32BufferAttribute } from 'three'
import { MeshBVH } from 'three-mesh-bvh'
import { decode } from '../../web/court/mesh.js'
import { Tailor, handInFrame } from '../../web/court/rig.js'
import { fitGlove, padSleeve } from '../../web/court/grip.js'
import { Bout } from '../../web/court/bout.js'
import { poses } from '../../web/court/poses.js'
import { demonstrate } from '../../web/court/demo.js'

const pub = new URL('../../docs/court/gear/guards.bin', import.meta.url)
const source = new URL('../../.local/court/site/gear/guards.bin', import.meta.url)
const path = !existsSync(pub) || process.argv.includes('--local') ? source : pub
const bytes = readFileSync(path)

function surfaces(model, rig, side) {
  const { geometry, spec, scale } = model
  const { position, links, paint } = geometry.attributes
  const ids = geometry.index.array
  function select(joint, materials) {
    const faces = [],
      map = new Map()
    for (let k = 0; k < ids.length; k += 3) {
      const a = ids[k]
      if (
        spec.joints[links.getX(a)] !== joint + side ||
        !materials.includes(Math.round(paint.getW(a) * 255))
      )
        continue
      for (let q = k; q < k + 3; q++) {
        const i = ids[q]
        if (!map.has(i)) map.set(i, map.size)
        faces.push(map.get(i))
      }
    }
    const shape = new BufferGeometry()
    const vertices = new Float32BufferAttribute(new Float32Array(map.size * 3), 3)
    const parts = []
    for (const [i, j] of map) {
      const v = new Vector3().fromBufferAttribute(position, i).multiplyScalar(scale)
      vertices.setXYZ(j, v.x, v.y, v.z)
      parts.push({ v, j, other: links.getY(i), mix: links.getZ(i) / 255 })
    }
    shape.setIndex(faces)
    shape.setAttribute('position', vertices)
    shape.boundsTree = new MeshBVH(shape)
    const bone = rig.bones[model.bones[joint + side]]
    return { bone, shape, vertices, parts, triangles: faces.length / 3 }
  }
  const sleeve = select('upper', [2]),
    cap = select('armour', [0, 4]),
    brace = select('lower', [0, 4])
  const counts = [sleeve, cap, brace].map((s) => s.triangles)
  function test() {
    const a = new Vector3(),
      b = new Vector3()
    for (const { v, j, other, mix } of sleeve.parts) {
      a.copy(v).applyMatrix4(sleeve.bone)
      if (mix > 0) a.lerp(b.copy(v).applyMatrix4(rig.bones[other]), mix)
      sleeve.vertices.setXYZ(j, a.x, a.y, a.z)
    }
    const tree = sleeve.shape.boundsTree
    tree.refit()
    sleeve.shape.boundingBox = tree.getBoundingBox(new Box3())
    return [cap, brace].flatMap((other) => {
      const all = new Set()
      const high = new Set()
      const indices = other.shape.index.array
      const height = (i) => other.vertices.getY(indices[i])
      const joint = rig.rest[model.bones[(other === cap ? 'armour' : 'lower') + side]]
      tree.bvhcast(other.shape.boundsTree, other.bone, {
        intersectsTriangles(cloth, metal, _, j) {
          if (all.has(j) || !cloth.intersectsTriangle(metal)) return false
          all.add(j)
          const y = (height(j * 3) + height(j * 3 + 1) + height(j * 3 + 2)) / 3 - joint.y
          if (other === cap ? y > -0.14 : y < -0.07) high.add(j)
          return false
        },
      })
      return [+tree.intersectsGeometry(other.shape, other.bone), all.size, high.size]
    })
  }
  return { counts, test }
}
const frames = Object.entries(poses).map(([key, pose]) => ({ route: 'key', key, pose }))
for (const route of ['win', 'loss']) {
  const g = new Bout({ grasp: true, target: 'rim', resist: 'firm' })
  while (g.resultAge < 120) {
    g.step(route === 'win' ? demonstrate(g) : {})
    if (g.clock.wall % 6 === 0)
      for (const [i, f] of g.frames().entries())
        frames.push({ route, key: g.clock.wall + '-' + i, pose: f.pose, fixed: handInFrame(f) })
  }
}
async function inspect(which) {
  const model = fitGlove(await decode(Uint8Array.from(bytes).buffer))
  if (which === 'wrap') padSleeve(model)
  const rig = new Tailor({ spec: model.spec, bones: model.skin, indices: model.bones })
  const both = ['R', 'L'].map((side) => surfaces(model, rig, side))
  console.log(
    which,
    both.map((s) => s.counts),
  )
  const data = []
  for (const { route, key, pose, fixed } of frames) {
    rig.fit(pose, undefined, 0, fixed)
    for (const [i, s] of both.entries()) {
      const [cap, capCross, upper, brace, braceCross, lower] = s.test()
      data.push({
        which,
        route,
        key,
        side: i ? 'L' : 'R',
        cap,
        brace,
        capCross,
        braceCross,
        upper,
        lower,
      })
    }
  }
  for (const choice of [true, false]) {
    const subset = data.filter((s) => (s.route === 'key') === choice)
    console.log(
      which,
      choice ? 'poses' : 'live',
      subset.length,
      subset.reduce((n, s) => n + s.cap, 0),
      subset.reduce((n, s) => n + s.brace, 0),
      ...['capCross', 'braceCross', 'upper', 'lower'].map((k) => [
        subset.reduce((n, s) => n + s[k], 0),
        subset.filter((s) => s[k] > 0).length,
      ]),
    )
  }
  return data
}
const rows = [...(await inspect('loose')), ...(await inspect('wrap'))]
const cols = Object.keys(rows[0])
const csv = cols.join(',') + '\n' + rows.map((r) => cols.map((k) => r[k]).join(',')).join('\n') + '\n'
const file = new URL('cuff-check.csv', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, csv)
else assert.equal(readFileSync(file, 'utf8').replaceAll('\r', ''), csv)
